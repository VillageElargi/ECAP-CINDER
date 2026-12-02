import { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { profiles } from "@/data/profiles";

import { PROFILE_IMAGES } from "@/constants/profile-images";
import { IMAGES_TO_PRELOAD, WindowRect } from "@/constants/swiper-config";
import { usePreloadedImages } from "@/hooks/use-preloaded-images";
import { useSwipeGesture } from "@/hooks/use-swipe-gesture";
import { useSwiperGame } from "@/hooks/use-swiper-game";
import Buttons from "./bouttons";
import CrashScreen from "./crash-screen";
import FinishPage from "./finish-page";
import TopBar from "./header";
import MatchEvent from "./match-event";
import MatchPage from "./match-page";
import Profile from "./profile";
import WarningModal from "./warning-modal";

interface SwiperProps {
  onExit: () => void;
  // Appelé quand tous les matchs sont trouvés : ObjectsFinder se déverrouille.
  onAllMatchesFound: () => void;
}

const Swiper = ({ onExit, onAllMatchesFound }: SwiperProps) => {
  const game = useSwiperGame();

  const {
    queue,
    currentIndex,
    currentProfile,
    isFinished,
    isMatchViewer,
    setIsMatchViewer,
    activeMatch,
    unlockedMatches,
    nextProfile,
    closeMatch,
    matchQueue,
    pendingMatches,
    matchsTotal,
    warning,
    isFinalWarning,
    isCrashing,
    setWarning,
  } = game;

  const allMatchesFound =
    matchsTotal > 0 && unlockedMatches.length >= matchsTotal;

  useEffect(() => {
    if (allMatchesFound) onAllMatchesFound();
  }, [allMatchesFound, onAllMatchesFound]);

  const [isCardPressed, setIsCardPressed] = useState(false);
  const starRect = useRef<WindowRect | null>(null);

  const { gesture, animatedCardStyle, animatedTintStyle, resetPosition } =
    useSwipeGesture(
      nextProfile,
      currentIndex < queue.length ? queue[currentIndex] : undefined,
      setIsCardPressed,
      !activeMatch && !isCrashing,
    );

  const crashShake = useSharedValue(0);

  useEffect(() => {
    if (!isCrashing) return;

    crashShake.set(
      withRepeat(
        withSequence(
          withTiming(-9, { duration: 40 }),
          withTiming(12, { duration: 40 }),
          withTiming(-5, { duration: 40 }),
        ),
        -1,
      ),
    );
    return () => cancelAnimation(crashShake);
  }, [isCrashing, crashShake]);

  const crashShakeStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: crashShake.get() },
      { translateY: -crashShake.get() / 2 },
    ],
  }));

  // Le match à venir est préchargé pour que son écran s'affiche sans attente.
  const upcomingMatchIds = [
    ...matchQueue,
    ...pendingMatches.map((item) => item.id),
  ];
  const getImageSource = usePreloadedImages([
    ...queue
      .slice(currentIndex, currentIndex + IMAGES_TO_PRELOAD)
      .flatMap((index) => profiles[index].images),
    ...profiles
      .filter((profile) => upcomingMatchIds.includes(profile.id))
      .flatMap((profile) => profile.images.slice(0, 1)),
  ]);

  const handleNextProfile = useCallback(
    (direction: "left" | "right") => {
      nextProfile(direction);
    },
    [nextProfile],
  );

  return (
    <GestureHandlerRootView style={styles.container}>
      <WarningModal
        key={isFinalWarning ? "final" : "first"}
        visible={warning}
        isFinal={isFinalWarning}
        onClose={() => setWarning(false)}
      />

      <Animated.View style={[styles.content, crashShakeStyle]}>
        <TopBar />

        <View style={styles.cardContainer}>
          {isMatchViewer ? (
            <MatchPage
              matches={unlockedMatches}
              profiles={profiles}
              PROFILE_IMAGES={PROFILE_IMAGES}
              onClose={() => setIsMatchViewer(false)}
            />
          ) : !isFinished && currentProfile ? (
            <GestureDetector gesture={gesture}>
              <View style={styles.profileWrapper}>
                <Profile
                  key={currentIndex}
                  animatedCardStyle={animatedCardStyle}
                  animatedTintStyle={animatedTintStyle}
                  profile={currentProfile}
                  getImageSource={getImageSource}
                  paused={isCardPressed || warning || !!activeMatch}
                />
              </View>
            </GestureDetector>
          ) : (
            <FinishPage onClose={() => setIsMatchViewer(true)} />
          )}
        </View>

        {!isFinished && !isMatchViewer && (
          <Buttons
            nextProfile={handleNextProfile}
            setIsMatchViewer={setIsMatchViewer}
            activeMatch={activeMatch}
            matchsTotal={matchsTotal}
            unlockedMatches={unlockedMatches.length}
            starRect={starRect}
          />
        )}
      </Animated.View>

      {activeMatch && (
        <MatchEvent
          key={activeMatch.id}
          profile={activeMatch}
          getImageSource={getImageSource}
          starRect={starRect}
          matchesBefore={unlockedMatches.length - matchQueue.length}
          matchsTotal={matchsTotal}
          onDone={closeMatch}
        />
      )}

      {isCrashing && <CrashScreen onDone={onExit} />}
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  cardContainer: {
    flex: 1,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  profileWrapper: {
    flex: 1,
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
  },
});

export default Swiper;
