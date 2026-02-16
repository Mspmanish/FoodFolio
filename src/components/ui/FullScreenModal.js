import React from "react";
import { Modal, View, Pressable, StyleSheet, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";

export default function FullScreenModal({
  visible,
  onClose,
  children,
  closeIconColor = "#FFFFFF",
  closeBg = "rgba(255,255,255,0.15)",
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      presentationStyle="overFullScreen"
    >
      <View style={styles.backdrop}>
        <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
          <Pressable
            onPress={onClose}
            style={[styles.closeBtn, { backgroundColor: closeBg }]}
            hitSlop={10}
          >
            <Ionicons name="close" size={24} color={closeIconColor} />
          </Pressable>
          {children}
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.85)",
  },
  safe: {
    flex: 1,
  },
  closeBtn: {
    position: "absolute",
    top: Platform.OS === "android" ? 10 : 12,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 20,
  },
});
