import { ProfileType } from "@/data/profiles";
import { LinearGradient } from "expo-linear-gradient";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";

const BACKDROP = "rgba(0, 0, 0, 0.75)";
// Hauteur de carte pour laquelle les tailles de base couvrent environ 1/3 de la photo.
const REFERENCE_CARD_HEIGHT = 600;
const HEADER_AND_BUTTONS_HEIGHT = 210;

interface ProfileInfosProps {
  profile: ProfileType;
}

const ProfileInfos = ({ profile }: ProfileInfosProps) => {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const scale = Math.min(
    1.15,
    Math.max(
      0.82,
      (height - HEADER_AND_BUTTONS_HEIGHT) / REFERENCE_CARD_HEIGHT,
    ),
  );

  return (
    <View style={styles.profileInfo} pointerEvents="none">
      <LinearGradient
        colors={["rgba(0, 0, 0, 0)", BACKDROP]}
        start={{ x: 0.5, y: 0.0 }}
        end={{ x: 0.5, y: 1.0 }}
        style={styles.fade}
      >
        <Text style={[styles.nameText, { fontSize: 28 * scale }]}>
          {t(profile.name)}
        </Text>
        {profile?.hashtags?.length ? (
          <View style={styles.hashtagsContainer}>
            {profile.hashtags.map((tag) => (
              <Text
                key={tag}
                style={[styles.hashtag, { fontSize: 13 * scale }]}
              >
                {t(tag)}
              </Text>
            ))}
          </View>
        ) : null}
      </LinearGradient>

      <View style={styles.bioContainer}>
        <Text
          style={[
            styles.bioText,
            { fontSize: 17 * scale, lineHeight: 23 * scale },
          ]}
        >
          {t(profile.bio)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  profileInfo: {
    width: "100%",
    position: "absolute",
    bottom: 0,
  },
  fade: {
    paddingTop: 36,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  bioContainer: {
    backgroundColor: BACKDROP,
    paddingHorizontal: 16,
    paddingBottom: 18,
  },
  nameText: {
    fontFamily: "Nunito",
    fontWeight: "800",
    color: "#fff",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  bioText: {
    color: "#fff",
    fontFamily: "Nunito",
    fontWeight: "700",
  },
  hashtagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 6,
  },
  hashtag: {
    fontFamily: "Nunito",
    fontWeight: "700",
    backgroundColor: "rgba(43, 203, 186, 0.85)",
    color: "#fff",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: "hidden",
  },
});

export default ProfileInfos;
