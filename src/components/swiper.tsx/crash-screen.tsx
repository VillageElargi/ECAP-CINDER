import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  BackHandler,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";

type Phase = "glitch" | "error" | "black";

const GLITCH_MS = 1400;
const ERROR_MS = 2400;
const BLACK_MS = 400;
const GLITCH_FRAME_MS = 200;
const LINE_MS = 350;

const GLITCH_COLORS = ["#FF00C8", "#00FFF0", "#39FF14", "#000", "#FFF"];
const TITLE_LINE = "title";
const ERROR_LINES = [
  "*** FATAL EXCEPTION ***",
  "process: com.cinder.app",
  "signal 11 (SIGSEGV), fault addr 0x0000dead",
  "err: too_many_bad_matches",
  TITLE_LINE,
  "rebooting...",
];

type GlitchBar = {
  top: string;
  height: string;
  left: number;
  color: string;
  opacity: number;
};

const createBars = (): GlitchBar[] =>
  Array.from({ length: 14 }, () => ({
    top: `${Math.random() * 100}%`,
    height: `${1 + Math.random() * 9}%`,
    left: (Math.random() - 0.5) * 60,
    color: GLITCH_COLORS[Math.floor(Math.random() * GLITCH_COLORS.length)],
    opacity: 0.45 + Math.random() * 0.55,
  }));

interface CrashScreenProps {
  onDone: () => void;
}

// Faux plantage : parasites à l'écran, écran d'erreur, puis noir.
const CrashScreen = ({ onDone }: CrashScreenProps) => {
  const { t } = useTranslation();
  const [phase, setPhase] = useState<Phase>("glitch");
  const [bars, setBars] = useState(createBars);
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => true,
    );
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (phase === "glitch") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const frames = setInterval(() => {
        setBars(createBars());
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }, GLITCH_FRAME_MS);
      const next = setTimeout(() => setPhase("error"), GLITCH_MS);
      return () => {
        clearInterval(frames);
        clearTimeout(next);
      };
    }

    if (phase === "error") {
      const lines = setInterval(
        () => setVisibleLines((prev) => prev + 1),
        LINE_MS,
      );
      const next = setTimeout(() => setPhase("black"), ERROR_MS);
      return () => {
        clearInterval(lines);
        clearTimeout(next);
      };
    }

    const done = setTimeout(onDone, BLACK_MS);
    return () => clearTimeout(done);
  }, [phase, onDone]);

  return (
    <View style={[styles.root, phase !== "glitch" && styles.rootBlack]}>
      {phase === "glitch" &&
        bars.map((bar, index) => (
          <View
            key={index}
            style={[
              styles.bar,
              {
                top: bar.top as `${number}%`,
                height: bar.height as `${number}%`,
                left: bar.left,
                right: -bar.left,
                backgroundColor: bar.color,
                opacity: bar.opacity,
              },
            ]}
          />
        ))}

      {phase === "error" && (
        <View style={styles.console}>
          {ERROR_LINES.slice(0, visibleLines + 1).map((line) =>
            line === TITLE_LINE ? (
              <Text key={line} style={[styles.line, styles.title]}>
                {t("crash_title")}
              </Text>
            ) : (
              <Text key={line} style={styles.line}>
                {line}
              </Text>
            ),
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    zIndex: 200,
    elevation: 200,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  rootBlack: {
    backgroundColor: "#000",
  },
  bar: {
    position: "absolute",
  },
  console: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 8,
  },
  line: {
    fontFamily: Platform.select({ ios: "Menlo", default: "monospace" }),
    fontSize: 14,
    color: "#39FF14",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FF3B30",
    marginVertical: 8,
  },
});

export default CrashScreen;
