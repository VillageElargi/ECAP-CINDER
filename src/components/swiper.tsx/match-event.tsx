import { WindowRect } from "@/constants/swiper-config";
import { ProfileType } from "@/data/profiles";
import * as Haptics from "expo-haptics";
import { Image, ImageSource } from "expo-image";
import { ComponentRef, RefObject, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  BackHandler,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { FireWall, WaterCurtain } from "./match-effects";
import ProfileInfos from "./profile-infos";

type Phase = "fire" | "profile" | "leaving";

const STAR_SIZE_FALLBACK = 60;
const STAR_LABEL_HEIGHT = 34;

interface MatchEventProps {
  profile: ProfileType;
  getImageSource: (key: string) => ImageSource | number;
  starRect: RefObject<WindowRect | null>;
  matchesBefore: number;
  matchsTotal: number;
  onDone: () => void;
}

const MatchEvent = ({
  profile,
  getImageSource,
  starRect,
  matchesBefore,
  matchsTotal,
  onDone,
}: MatchEventProps) => {
  const { t } = useTranslation();
  const { width, height } = useWindowDimensions();

  const [phase, setPhase] = useState<Phase>("fire");
  const [landed, setLanded] = useState(false);
  const [star, setStar] = useState<WindowRect>({
    x: width / 2 - STAR_SIZE_FALLBACK / 2,
    y: height - STAR_SIZE_FALLBACK - 40,
    width: STAR_SIZE_FALLBACK,
    height: STAR_SIZE_FALLBACK,
  });

  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const cardSlotRef = useRef<ComponentRef<typeof View>>(null);

  const rise = useSharedValue(0);
  const intro = useSharedValue(0);
  const reveal = useSharedValue(0);
  const compress = useSharedValue(0);
  const starPop = useSharedValue(1);
  const water = useSharedValue(0);
  const offsetX = useSharedValue(0);
  const offsetY = useSharedValue(0);
  const endScale = useSharedValue(0.1);

  const curtainHeight = height * 0.5;
  const waveReach = width / 2;
  const frontStart = -waveReach;
  const frontEnd = height + curtainHeight + waveReach;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    rise.set(
      withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }),
    );
    intro.set(withDelay(200, withTiming(1, { duration: 300 })));
  }, [rise, intro]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true,
    );
    return () => subscription.remove();
  }, []);

  const handleRootLayout = () => {
    rootRef.current?.measureInWindow((rootX, rootY) => {
      const rect = starRect.current;
      if (rect) {
        setStar({ ...rect, x: rect.x - rootX, y: rect.y - rootY });
      }
    });
  };

  const handleDiscover = () => {
    setPhase("profile");
    intro.set(withTiming(0, { duration: 150 }));
    reveal.set(withSpring(1, { damping: 16, stiffness: 150 }));
  };

  const handleLanded = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLanded(true);
    starPop.set(
      withSequence(
        withTiming(1.45, { duration: 140 }),
        withTiming(1, { duration: 180 }),
      ),
    );
    water.set(
      withDelay(
        250,
        withTiming(
          1,
          { duration: 1500, easing: Easing.inOut(Easing.quad) },
          (finished) => {
            if (finished) runOnJS(onDone)();
          },
        ),
      ),
    );
  };

  const handleContinue = () => {
    setPhase("leaving");
    rootRef.current?.measureInWindow((rootX, rootY) => {
      cardSlotRef.current?.measureInWindow((x, y, cardWidth, cardHeight) => {
        offsetX.set(star.x + star.width / 2 - (x - rootX + cardWidth / 2));
        offsetY.set(star.y + star.height / 2 - (y - rootY + cardHeight / 2));
        endScale.set((star.width * 0.5) / cardWidth);
        compress.set(
          withTiming(
            1,
            { duration: 550, easing: Easing.in(Easing.cubic) },
            (finished) => {
              if (finished) runOnJS(handleLanded)();
            },
          ),
        );
      });
    });
  };

  const fireStyle = useAnimatedStyle(() => {
    const front = interpolate(water.get(), [0, 1], [frontStart, frontEnd]);
    return {
      transform: [
        {
          translateY:
            water.get() > 0
              ? Math.max(0, front)
              : interpolate(rise.get(), [0, 1], [height * 1.35, 0]),
        },
      ],
    };
  });

  const curtainStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY:
          interpolate(water.get(), [0, 1], [frontStart, frontEnd]) -
          curtainHeight,
      },
    ],
  }));

  const introStyle = useAnimatedStyle(() => ({
    opacity: intro.get(),
    transform: [{ scale: interpolate(intro.get(), [0, 1], [0.8, 1]) }],
  }));

  const headerStyle = useAnimatedStyle(() => ({
    opacity: Math.min(reveal.get(), 1) * (1 - Math.min(compress.get() * 4, 1)),
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      compress.get(),
      [0.85, 1],
      [1, 0],
      Extrapolation.CLAMP,
    ),
    transform: [
      { translateX: offsetX.get() * compress.get() },
      { translateY: offsetY.get() * compress.get() },
      {
        scale:
          interpolate(reveal.get(), [0, 1], [0.6, 1]) *
          interpolate(compress.get(), [0, 1], [1, endScale.get()]),
      },
    ],
  }));

  const starTop = star.y - STAR_LABEL_HEIGHT;
  const starBottom = star.y + star.height;

  const starStyle = useAnimatedStyle(() => ({
    opacity:
      Math.min(reveal.get(), 1) *
      interpolate(
        interpolate(water.get(), [0, 1], [frontStart, frontEnd]),
        [starTop, starBottom],
        [1, 0],
        Extrapolation.CLAMP,
      ),
  }));

  const starIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: starPop.get() }],
  }));

  const firstImage = profile.images[0];

  return (
    <View
      ref={rootRef}
      collapsable={false}
      style={styles.root}
      onLayout={handleRootLayout}
    >
      <FireWall width={width} height={height} style={fireStyle} />

      <Animated.View
        pointerEvents={phase === "fire" ? "auto" : "none"}
        style={[styles.intro, introStyle]}
      >
        <Text style={styles.introTitle}>{t("match_event.title")}</Text>
        <TouchableOpacity style={styles.primaryButton} onPress={handleDiscover}>
          <Text style={styles.primaryButtonText}>
            {t("match_event.discover")}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {phase !== "fire" && (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.star,
              {
                left: star.x - 60,
                top: starTop,
                width: star.width + 120,
              },
              starStyle,
            ]}
          >
            <Text style={styles.starLabel}>
              {t("my_matches")} ({matchesBefore + (landed ? 1 : 0)}/
              {matchsTotal})
            </Text>
            <Animated.View
              style={[
                styles.starIcon,
                { width: star.width, height: star.height },
                starIconStyle,
              ]}
            >
              <Text style={styles.starEmoji}>⭐</Text>
            </Animated.View>
          </Animated.View>

          <View
            pointerEvents="box-none"
            style={[
              styles.reveal,
              { height: starTop, paddingTop: height * 0.06 },
            ]}
          >
            <Animated.Text style={[styles.revealTitle, headerStyle]}>
              {t("thats_match")}
            </Animated.Text>
            <View ref={cardSlotRef} collapsable={false} style={styles.cardSlot}>
              <Animated.View style={[styles.card, cardStyle]}>
                {firstImage && (
                  <Image
                    source={getImageSource(firstImage)}
                    style={styles.image}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                )}
                <ProfileInfos profile={profile} />
              </Animated.View>
            </View>
            <Animated.View style={[styles.continue, headerStyle]}>
              <TouchableOpacity
                style={styles.primaryButton}
                disabled={phase !== "profile"}
                onPress={handleContinue}
              >
                <Text style={styles.primaryButtonText}>{t("continue")}</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </>
      )}

      <WaterCurtain width={width} height={curtainHeight} style={curtainStyle} />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    elevation: 100,
    overflow: "hidden",
  },
  intro: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 36,
  },
  introTitle: {
    fontFamily: "Nunito",
    fontSize: 44,
    lineHeight: 52,
    fontWeight: "900",
    color: "#FFF",
    textAlign: "center",
    textShadowColor: "rgba(90, 15, 0, 0.8)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  primaryButton: {
    minWidth: 220,
    backgroundColor: "#FFF",
    paddingVertical: 16,
    paddingHorizontal: 36,
    borderRadius: 999,
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  primaryButtonText: {
    fontFamily: "Nunito",
    fontSize: 20,
    fontWeight: "800",
    color: "#D93A00",
  },
  reveal: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingBottom: 12,
    gap: 12,
  },
  revealTitle: {
    fontFamily: "Nunito",
    fontSize: 30,
    fontWeight: "900",
    color: "#FFF",
    textShadowColor: "rgba(90, 15, 0, 0.8)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  cardSlot: {
    flex: 1,
    width: "88%",
  },
  card: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 20,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  continue: {
    alignItems: "center",
  },
  star: {
    position: "absolute",
    alignItems: "center",
  },
  starLabel: {
    height: STAR_LABEL_HEIGHT,
    fontFamily: "Nunito",
    fontSize: 15,
    fontWeight: "800",
    color: "#FFF",
  },
  starIcon: {
    backgroundColor: "#FFF",
    borderRadius: 999,
    borderWidth: 3,
    borderColor: "rgb(255, 165, 2)",
    alignItems: "center",
    justifyContent: "center",
  },
  starEmoji: {
    fontSize: 24,
  },
});

export default MatchEvent;
