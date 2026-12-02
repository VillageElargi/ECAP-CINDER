import { WARNING_MIN_DISPLAY_SECONDS } from "@/constants/swiper-config";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface WarningModalProps {
  visible: boolean;
  isFinal: boolean;
  onClose: () => void;
}

const WarningModal = ({ visible, isFinal, onClose }: WarningModalProps) => {
  const { t } = useTranslation();
  const [remaining, setRemaining] = useState(WARNING_MIN_DISPLAY_SECONDS);
  const canClose = remaining <= 0;

  useEffect(() => {
    if (visible) {
      Haptics.notificationAsync(
        isFinal
          ? Haptics.NotificationFeedbackType.Error
          : Haptics.NotificationFeedbackType.Warning,
      );
    }
  }, [visible, isFinal]);

  useEffect(() => {
    if (!visible || canClose) return;

    const timer = setTimeout(() => setRemaining((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [visible, canClose, remaining]);

  const handleClose = () => {
    if (canClose) onClose();
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={[styles.overlay, isFinal && styles.overlayFinal]}>
        <View
          style={[styles.modalContainer, isFinal && styles.modalContainerFinal]}
        >
          <Text style={styles.icon}>{isFinal ? "☠️" : "⚠️"}</Text>
          <Text style={styles.title}>
            {t(isFinal ? "warning-final-t" : "warning-t")}
          </Text>
          <Text style={styles.message}>
            {t(isFinal ? "warning-final-d" : "warning-d")}
          </Text>
          <TouchableOpacity
            style={[styles.closeButton, !canClose && styles.closeButtonLocked]}
            disabled={!canClose}
            onPress={handleClose}
          >
            <Text
              style={[
                styles.closeButtonText,
                !canClose && styles.closeButtonTextLocked,
              ]}
            >
              {canClose ? t("close") : `${t("close")} (${remaining})`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(40, 0, 0, 0.88)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  overlayFinal: {
    backgroundColor: "rgba(170, 0, 0, 0.95)",
  },
  modalContainer: {
    width: "100%",
    maxWidth: 320,
    backgroundColor: "#160606",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#FF3B30",
    padding: 24,
    alignItems: "center",
    elevation: 5,
  },
  modalContainerFinal: {
    backgroundColor: "#000",
    borderWidth: 4,
  },
  icon: { fontSize: 44, marginBottom: 10 },
  title: {
    fontFamily: "Nunito",
    fontSize: 22,
    fontWeight: "900",
    marginBottom: 12,
    color: "#FF3B30",
    textAlign: "center",
  },
  message: {
    fontFamily: "Nunito",
    fontSize: 16,
    fontWeight: "700",
    color: "#FFD9D6",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 23,
  },
  closeButton: {
    backgroundColor: "#D50000",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  closeButtonLocked: {
    backgroundColor: "#3D1010",
  },
  closeButtonText: { color: "white", fontSize: 16, fontWeight: "600" },
  closeButtonTextLocked: { color: "#B98484" },
});

export default WarningModal;
