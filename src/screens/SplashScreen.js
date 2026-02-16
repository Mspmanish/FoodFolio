import React from "react";
import { View, Text, ActivityIndicator, StyleSheet, StatusBar } from "react-native";
import LinearGradient from "react-native-linear-gradient";

const GRADIENT = ["#7C3AED", "#6C63FF", "#4F46E5"];

export default function Splashscreen() {
  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" backgroundColor="#6C63FF" />

      <LinearGradient
        colors={GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.container}
      >
        <View style={styles.softGlow1} />
        <View style={styles.softGlow2} />

        <View style={styles.logoCard}>
          <LinearGradient
            colors={["rgba(255,255,255,0.30)", "rgba(255,255,255,0.08)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoInner}
          >
            <Text style={styles.logoText}>N</Text>
          </LinearGradient>
        </View>

        <Text style={styles.title}>MyApp</Text>
        <Text style={styles.tagline}>Smart. Simple. Fast.</Text>

        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color="#ffffff" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    overflow: "hidden",
  },

  softGlow1: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(255,255,255,0.16)",
    top: -90,
    left: -90,
  },
  softGlow2: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(255,255,255,0.10)",
    bottom: -80,
    right: -80,
  },

  logoCard: {
    width: 150,
    height: 150,
    borderRadius: 34,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
    elevation: 18,
  },

  logoInner: {
    width: 132,
    height: 132,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },

  logoText: {
    fontSize: 78,
    color: "#FFFFFF",
    fontWeight: "900",
    letterSpacing: 1,
    
  },

  title: {
    marginTop: 24,
    fontSize: 36,
    color: "#ffffff",
    fontWeight: "900",
    letterSpacing: 1,
  },

  tagline: {
    marginTop: 6,
    fontSize: 14,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "600",
  },

  loaderWrap: {
    marginTop: 28,
    alignItems: "center",
    gap: 10,
  },
  loadingText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
    fontWeight: "700",
  },
});
