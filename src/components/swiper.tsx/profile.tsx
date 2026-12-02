import { ProfileType } from "@/data/profiles";
import { SLIDESHOW_INTERVAL_MS } from "@/constants/swiper-config";
import { Image, ImageSource } from "expo-image";
import { useEffect, useState } from "react";
import { Dimensions, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS } from "react-native-reanimated";
import ImageProgress from "./image-progress";
import ProfileInfos from "./profile-infos";

interface ProfileProps {
  animatedCardStyle?: any;
  animatedTintStyle?: any;
  profile: ProfileType;
  getImageSource: (key: string) => ImageSource | number;
  paused: boolean;
}
const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = SCREEN_WIDTH * 0.95;

const Profile = ({
  animatedCardStyle,
  animatedTintStyle,
  profile,
  getImageSource,
  paused,
}: ProfileProps) => {
  const [tick, setTick] = useState(0);
  const length = profile.images.length;
  const imgIndex = ((tick % length) + length) % length;

  // Relancé à chaque image : un appui manuel redonne un intervalle complet.
  useEffect(() => {
    if (paused || length <= 1) return;

    const timer = setTimeout(
      () => setTick((prev) => prev + 1),
      SLIDESHOW_INTERVAL_MS,
    );
    return () => clearTimeout(timer);
  }, [paused, length, tick]);

  const stepImage = (step: number) => setTick((prev) => prev + step);

  // Moitié gauche : image précédente, moitié droite : image suivante.
  const tapGesture = Gesture.Tap()
    .enabled(length > 1)
    .maxDistance(10)
    .onEnd((event, success) => {
      if (success) runOnJS(stepImage)(event.x < CARD_WIDTH / 2 ? -1 : 1);
    });

  return (
    <Animated.View style={[styles.card, animatedCardStyle]}>
      <GestureDetector gesture={tapGesture}>
        <View style={styles.image}>
          <Image
            source={getImageSource(profile.images[imgIndex])}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory-disk"
            transition={tick === 0 ? 0 : 300}
          />
        </View>
      </GestureDetector>
      <ImageProgress imgIndex={imgIndex} length={length} />
      <Animated.View
        pointerEvents="none"
        style={[styles.swipeTint, animatedTintStyle]}
      />
      <ProfileInfos profile={profile} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    alignItems: "center",
    justifyContent: "center",
  },

  cardContainer: {
    flex: 1,
    height: "100%",
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: CARD_WIDTH,
    height: "100%",
    backgroundColor: "#FFF",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  swipeTint: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "100%",
  },
  profileInfo: {
    width: "100%",
    position: "absolute",
    bottom: 0,
    padding: 20,
  },
  nameText: {
    fontSize: 40,
    fontWeight: "bold",
    color: "#fff",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  bioText: {
    fontSize: 14,
    color: "#fff",
    marginTop: 5,
  },
  hashtagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  hashtag: {
    backgroundColor: " rgba(43, 203, 186, 0.85)",
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    overflow: "hidden",
  },
  noMoreCards: {
    alignItems: "center",
  },
  noMoreText: {
    fontSize: 18,
    color: "#555",
    marginBottom: 20,
  },
  resetButton: {
    backgroundColor: "#333",
    padding: 10,
    borderRadius: 8,
  },
  resetButtonText: {
    color: "#FFF",
  },
  actionButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "80%",
    marginBottom: 20,
  },
  actionButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  actionButtonText: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "bold",
  },
});

export default Profile;
