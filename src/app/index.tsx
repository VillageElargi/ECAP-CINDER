import HomeScreen from "@/components/home-screen";
import Swiper from "@/components/swiper.tsx";
import i18n, { initialLanguage } from "@/i18n";
import { connectProp } from "@/lib/reset-listener";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  GestureResponderEvent,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

// Le coin haut droit reste libre pour le bouton de langue.
type Corner = "topLeft" | "bottomLeft" | "bottomRight";

const CORNERS_TO_VALIDATE = 3;
const DOUBLE_TAP_DELAY = 350;
const RESET_SEQUENCE_DELAY = 4000;
const CORNER_SIZE = 70;
const GAME_SERVER_URL =
  process.env.EXPO_PUBLIC_GAME_SERVER_URL ?? "http://ecap-server.local:3001";

export default function App() {
  const [isOnMainPage, setIsOnMainPage] = useState(false);
  const windowSize = useWindowDimensions();

  const sizeRef = useRef({ width: 0, height: 0 });
  const lastTapRef = useRef<Record<Corner, number>>({
    topLeft: 0,
    bottomLeft: 0,
    bottomRight: 0,
  });
  const validatedCornersRef = useRef<Set<Corner>>(new Set());
  const sequenceStartRef = useRef(0);

  // Démonter le jeu efface toute la partie : on repart comme à l'ouverture.
  const handleExit = useCallback(() => {
    i18n.changeLanguage(initialLanguage);
    setIsOnMainPage(false);
  }, []);

  const propRef = useRef<ReturnType<typeof connectProp> | null>(null);

  // Le reset du Game Master s'ajoute au reset manuel par les coins.
  useEffect(() => {
    const prop = connectProp({
      url: GAME_SERVER_URL,
      app: "cinder",
      onReset: handleExit,
    });

    propRef.current = prop;
    return () => {
      propRef.current = null;
      prop.stop();
    };
  }, [handleExit]);

  // Transmis au serveur, même plus tard si la tablette est hors ligne : ObjectsFinder se déverrouille.
  const handleAllMatchesFound = useCallback(() => {
    propRef.current?.reportCinderSolved();
  }, []);

  const handleCornerTap = (corner: Corner) => {
    const now = Date.now();

    if (
      sequenceStartRef.current !== 0 &&
      now - sequenceStartRef.current > RESET_SEQUENCE_DELAY
    ) {
      validatedCornersRef.current.clear();
      sequenceStartRef.current = 0;
    }

    if (sequenceStartRef.current === 0) {
      sequenceStartRef.current = now;
    }

    const lastTap = lastTapRef.current[corner];

    if (now - lastTap <= DOUBLE_TAP_DELAY && lastTap !== 0) {
      validatedCornersRef.current.add(corner);
      lastTapRef.current[corner] = 0;

      if (validatedCornersRef.current.size === CORNERS_TO_VALIDATE) {
        validatedCornersRef.current.clear();
        sequenceStartRef.current = 0;
        handleExit();
      }
    } else {
      lastTapRef.current[corner] = now;
    }
  };

  // Ne prend jamais la main (false) : les boutons sous les coins restent actifs.
  const handleTouchCapture = (event: GestureResponderEvent) => {
    const { pageX, pageY } = event.nativeEvent;
    // Tant que onLayout n'a rien livré, une taille à 0 ferait de tout l'écran un coin.
    const { width, height } = sizeRef.current.width
      ? sizeRef.current
      : windowSize;
    const isLeft = pageX <= CORNER_SIZE;
    const isRight = pageX >= width - CORNER_SIZE;
    const isTop = pageY <= CORNER_SIZE;
    const isBottom = pageY >= height - CORNER_SIZE;

    if (isTop && isLeft) handleCornerTap("topLeft");
    else if (isBottom && isLeft) handleCornerTap("bottomLeft");
    else if (isBottom && isRight) handleCornerTap("bottomRight");

    return false;
  };

  return (
    <View
      style={styles.container}
      onLayout={(event) => {
        sizeRef.current = event.nativeEvent.layout;
      }}
      onStartShouldSetResponderCapture={handleTouchCapture}
    >
      {isOnMainPage ? (
        <Swiper
          onExit={handleExit}
          onAllMatchesFound={handleAllMatchesFound}
        />
      ) : (
        <HomeScreen setIsOnMainPage={setIsOnMainPage} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
