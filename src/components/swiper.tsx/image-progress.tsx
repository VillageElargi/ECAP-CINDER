import { StyleSheet, View } from "react-native";

interface ImageProgressProps {
  imgIndex: number;
  length: number;
}

const ImageProgress = ({ imgIndex, length }: ImageProgressProps) => {
  if (length <= 1) return null;

  return (
    <View pointerEvents="none" style={styles.container}>
      {Array.from({ length }, (_, x) => (
        <View
          key={x}
          style={[styles.segment, imgIndex === x && styles.segmentActive]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 10,
    left: 12,
    right: 12,
    flexDirection: "row",
    gap: 6,
  },
  segment: {
    flex: 1,
    height: 5,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
  },
  segmentActive: {
    backgroundColor: "#FFF",
  },
});

export default ImageProgress;
