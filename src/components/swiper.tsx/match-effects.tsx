import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  AnimatedStyle,
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

interface TongueProps {
  x: number;
  size: number;
  color: string;
  delay: number;
  duration: number;
}

// Goutte dont la pointe est orientée vers le haut : flamme ou goutte d'eau.
const dropShape = (size: number): ViewStyle => ({
  width: size,
  height: size,
  borderRadius: size / 2,
  borderTopLeftRadius: 0,
});

const Tongue = ({ x, size, color, delay, duration }: TongueProps) => {
  const flicker = useSharedValue(0);

  useEffect(() => {
    flicker.set(
      withDelay(
        delay,
        withRepeat(
          withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }),
          -1,
          true,
        ),
      ),
    );
    return () => cancelAnimation(flicker);
  }, [flicker, delay, duration]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: -flicker.get() * size * 0.2 },
      { scaleY: 1.3 + flicker.get() * 0.4 },
      { scaleX: 1 - flicker.get() * 0.12 },
      { rotate: "45deg" },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.absolute,
        dropShape(size),
        { left: x - size / 2, bottom: -size * 0.35, backgroundColor: color },
        style,
      ]}
    />
  );
};

interface FlameRowProps {
  width: number;
  size: number;
  color: string;
  seed: number;
  style: StyleProp<ViewStyle>;
}

const FlameRow = ({ width, size, color, seed, style }: FlameRowProps) => {
  const count = Math.ceil(width / (size * 0.62)) + 1;

  return (
    <View style={[styles.anchor, style]}>
      {Array.from({ length: count }, (_, i) => {
        const variation = ((i + seed) * 37) % 10;
        return (
          <Tongue
            key={i}
            x={(i * width) / (count - 1)}
            size={size * (0.8 + variation / 20)}
            color={color}
            delay={variation * 40}
            duration={320 + variation * 35}
          />
        );
      })}
    </View>
  );
};

interface EmberProps {
  x: number;
  delay: number;
  travel: number;
}

const Ember = ({ x, delay, travel }: EmberProps) => {
  const rise = useSharedValue(0);

  useEffect(() => {
    rise.set(
      withDelay(
        delay,
        withRepeat(
          withTiming(1, { duration: 2200, easing: Easing.out(Easing.quad) }),
          -1,
        ),
      ),
    );
    return () => cancelAnimation(rise);
  }, [rise, delay]);

  const style = useAnimatedStyle(() => ({
    opacity: rise.get() === 0 ? 0 : 1 - rise.get(),
    transform: [{ translateY: -rise.get() * travel }],
  }));

  return <Animated.View style={[styles.ember, { left: x }, style]} />;
};

interface FireWallProps {
  width: number;
  height: number;
  style: AnimatedStyle<ViewStyle>;
}

// Mur de feu plein écran : ses flammes supérieures forment le front qui monte.
export const FireWall = ({ width, height, style }: FireWallProps) => (
  <Animated.View style={[styles.fill, style]}>
    <FlameRow
      width={width}
      size={width * 0.3}
      color="#FF7A00"
      seed={1}
      style={styles.top}
    />
    <FlameRow
      width={width}
      size={width * 0.2}
      color="#A82400"
      seed={4}
      style={styles.top}
    />
    <LinearGradient
      colors={["#A82400", "#D93A00", "#FF7A00", "#FFB300"]}
      locations={[0, 0.4, 0.75, 1]}
      style={StyleSheet.absoluteFill}
    />
    <FlameRow
      width={width}
      size={width * 0.36}
      color="#FF7A00"
      seed={2}
      style={styles.bottom}
    />
    <FlameRow
      width={width}
      size={width * 0.24}
      color="#FFC107"
      seed={6}
      style={styles.bottom}
    />
    <FlameRow
      width={width}
      size={width * 0.13}
      color="#FFF59D"
      seed={3}
      style={styles.bottom}
    />
    {Array.from({ length: 8 }, (_, i) => (
      <Ember
        key={i}
        x={((i * 2 + 1) * width) / 16}
        delay={((i * 5) % 8) * 260}
        travel={height * 0.75}
      />
    ))}
  </Animated.View>
);

interface WaterCurtainProps {
  width: number;
  height: number;
  style: AnimatedStyle<ViewStyle>;
}

// Rideau d'eau : son bord inférieur est le front qui éteint le feu.
export const WaterCurtain = ({ width, height, style }: WaterCurtainProps) => {
  const waveSize = width / 4;
  const sway = useSharedValue(0);

  useEffect(() => {
    sway.set(
      withRepeat(
        withTiming(1, { duration: 500, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(sway);
  }, [sway]);

  const backWave = useAnimatedStyle(() => ({
    transform: [{ translateX: (sway.get() - 0.5) * waveSize * 0.5 }],
  }));

  const frontWave = useAnimatedStyle(() => ({
    transform: [{ translateX: (0.5 - sway.get()) * waveSize * 0.5 }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.curtain, { height }, style]}
    >
      <LinearGradient
        colors={["rgba(129, 212, 250, 0)", "rgba(79, 195, 247, 0.8)", "#0288D1"]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      {[0.2, 0.5, 0.75].map((position, i) => (
        <View
          key={position}
          style={[
            styles.absolute,
            dropShape(14 + i * 4),
            styles.drop,
            {
              left: width * position,
              top: height + waveSize * (0.7 + i * 0.2),
            },
          ]}
        />
      ))}
      <Animated.View
        style={[styles.waveRow, { top: height - waveSize * 0.3 }, backWave]}
      >
        {Array.from({ length: 7 }, (_, i) => (
          <View
            key={i}
            style={[
              styles.wave,
              {
                width: waveSize,
                height: waveSize,
                left: (i - 1) * waveSize,
                backgroundColor: "#81D4FA",
              },
            ]}
          />
        ))}
      </Animated.View>
      <Animated.View
        style={[styles.waveRow, { top: height - waveSize * 0.5 }, frontWave]}
      >
        {Array.from({ length: 7 }, (_, i) => (
          <View
            key={i}
            style={[
              styles.wave,
              {
                width: waveSize,
                height: waveSize,
                left: (i - 1) * waveSize + waveSize / 2,
                backgroundColor: "#0288D1",
              },
            ]}
          />
        ))}
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  absolute: {
    position: "absolute",
  },
  fill: {
    ...StyleSheet.absoluteFill,
  },
  anchor: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 0,
  },
  top: {
    top: 0,
  },
  bottom: {
    bottom: 0,
  },
  ember: {
    position: "absolute",
    bottom: 40,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFE082",
  },
  curtain: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  drop: {
    backgroundColor: "#4FC3F7",
    transform: [{ scaleY: 1.3 }, { rotate: "45deg" }],
  },
  waveRow: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 0,
  },
  wave: {
    position: "absolute",
    borderRadius: 999,
  },
});
