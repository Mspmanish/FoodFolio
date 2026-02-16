import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
  StatusBar,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import ImagePicker from "react-native-image-crop-picker";
import { useDispatch, useSelector } from "react-redux";
import { updateLocalUser } from "../../redux/authSlice";
import { Formik } from "formik";
import LinearGradient from "react-native-linear-gradient";

import {
  requestCameraPermission,
  requestGalleryPermission,
} from "../../utils/permissions";

import { profileSchema } from "../../validation/profile";

const PURPLE = "#6C63FF";

export default function EditProfile({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const saving = useSelector((s) => s.auth.authLoading);

  const [image, setImage] = useState(user?.image ?? null);

  useEffect(() => {
    setImage(user?.image ?? null);
  }, [user]);

  const initialValues = useMemo(
    () => ({
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      address: user?.address ?? "",
    }),
    [user]
  );

  const openCamera = async () => {
    const allowed = await requestCameraPermission();
    if (!allowed) {
      Alert.alert("Permission denied", "Camera permission required");
      return;
    }
    try {
      const img = await ImagePicker.openCamera({
        width: 500,
        height: 500,
        cropping: true,
        compressImageQuality: 0.75,
      });
      setImage(img?.path ?? null);
    } catch {}
  };

  const openGallery = async () => {
    const allowed = await requestGalleryPermission();
    if (!allowed) {
      Alert.alert("Permission denied", "Gallery permission required");
      return;
    }
    try {
      const img = await ImagePicker.openPicker({
        width: 500,
        height: 500,
        cropping: true,
        compressImageQuality: 0.75,
      });
      setImage(img?.path ?? null);
    } catch {}
  };

  const chooseImage = () => {
    Alert.alert("Select Profile Image", "Choose source", [
      { text: "Camera", onPress: openCamera },
      { text: "Gallery", onPress: openGallery },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const handleSave = async (values) => {
    if (!user) return;

    const updatedUser = {
      ...user,
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      address: values.address?.trim?.() ?? "",
      image,
    };

    dispatch(updateLocalUser(updatedUser));
    navigation.goBack();
  };

  return (
    <LinearGradient
      colors={["#7C3AED", "#6C63FF", "#4F46E5"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.softGlow1} />
        <View style={styles.softGlow2} />

        <View style={styles.headerWrap}>
          <View style={styles.headerRow}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.headerIcon}
              activeOpacity={0.85}
            >
              <Ionicons name="chevron-back" size={24} color="#fff" />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Edit Profile</Text>
            <View style={{ width: 44 }} />
          </View>

          <View style={styles.avatarSection}>
            <TouchableOpacity activeOpacity={0.9} style={styles.avatarOuter} onPress={chooseImage}>
              <Image
                source={image ? { uri: image } : require("../../assets/profile.jpg")}
                style={styles.avatar}
              />
              <View style={styles.badge}>
                <Ionicons name="camera-outline" size={18} color="#fff" />
              </View>
            </TouchableOpacity>

            <Text style={styles.avatarHint}>Tap to change photo</Text>
          </View>
        </View>

        <Formik
          enableReinitialize
          initialValues={initialValues}
          validationSchema={profileSchema}
          validateOnBlur
          validateOnChange
          onSubmit={handleSave}
        >
          {({ values, errors, touched, setFieldValue, setFieldTouched, handleSubmit, isValid }) => (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.content}
            >
              <View style={styles.card}>
                <Text style={styles.label}>Full name</Text>
                <View style={[styles.inputOuter, touched.name && errors.name && styles.inputOuterError]}>
                  <View style={styles.leftIconBox}>
                    <Ionicons name="person-outline" size={22} color="#94A3B8" />
                  </View>
                  <TextInput
                    value={values.name}
                    onChangeText={(t) => {
                      setFieldTouched("name", true, false);
                      setFieldValue("name", t);
                    }}
                    onBlur={() => setFieldTouched("name", true, true)}
                    placeholder="Full name"
                    placeholderTextColor="#9CA3AF"
                    style={styles.input}
                  />
                </View>
                {touched.name && errors.name ? <Text style={styles.errText}>{errors.name}</Text> : null}

                <Text style={styles.label}>Email</Text>
                <View style={[styles.inputOuter, styles.inputOuterDisabled]}>
                  <View style={styles.leftIconBox}>
                    <Ionicons name="mail-outline" size={22} color="#A1A1AA" />
                  </View>
                  <TextInput value={values.email} editable={false} style={[styles.input, { color: "#A1A1AA" }]} />
                  <View style={styles.rightIconBtn}>
                    <Ionicons name="lock-closed-outline" size={18} color="#A1A1AA" />
                  </View>
                </View>

                <Text style={styles.label}>Phone</Text>
                <View style={[styles.inputOuter, touched.phone && errors.phone && styles.inputOuterError]}>
                  <View style={styles.leftIconBox}>
                    <Ionicons name="call-outline" size={22} color="#94A3B8" />
                  </View>
                  <TextInput
                    value={values.phone}
                    onChangeText={(t) => {
                      const digits = t.replace(/\D/g, "").slice(0, 10);
                      setFieldTouched("phone", true, false);
                      setFieldValue("phone", digits);
                    }}
                    onBlur={() => setFieldTouched("phone", true, true)}
                    keyboardType="phone-pad"
                    placeholder="9876543210"
                    placeholderTextColor="#9CA3AF"
                    style={styles.input}
                    maxLength={10}
                  />
                </View>
                {touched.phone && errors.phone ? <Text style={styles.errText}>{errors.phone}</Text> : null}

                <Text style={styles.label}>Address</Text>
                <View style={[styles.inputOuter, styles.inputOuterMulti, touched.address && errors.address && styles.inputOuterError]}>
                  <View style={[styles.leftIconBox, styles.leftIconBoxMulti]}>
                    <Ionicons name="location-outline" size={22} color="#94A3B8" />
                  </View>
                  <TextInput
                    value={values.address}
                    onChangeText={(t) => {
                      setFieldTouched("address", true, false);
                      setFieldValue("address", t);
                    }}
                    onBlur={() => setFieldTouched("address", true, true)}
                    placeholder="City, State"
                    placeholderTextColor="#9CA3AF"
                    style={[styles.input, styles.inputMulti]}
                    multiline
                  />
                </View>
                {touched.address && errors.address ? <Text style={styles.errText}>{errors.address}</Text> : null}

                <TouchableOpacity
                  style={[styles.btn, (!isValid || saving) && { opacity: 0.6 }]}
                  onPress={handleSubmit}
                  disabled={!isValid || saving}
                  activeOpacity={0.9}
                >
                  {saving ? (
                    <View style={styles.btnRow}>
                      <ActivityIndicator color="#fff" />
                      <Text style={styles.btnText}>SAVING...</Text>
                    </View>
                  ) : (
                    <Text style={styles.btnText}>SAVE CHANGES</Text>
                  )}
                </TouchableOpacity>
              </View>

              <View style={{ height: 28 }} />
            </ScrollView>
          )}
        </Formik>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  headerWrap: {
    height: 230,
    paddingHorizontal: 14,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
  },

  softGlow1: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 110,
    backgroundColor: "rgba(255,255,255,0.18)",
    top: -60,
    left: -70,
  },
  softGlow2: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.12)",
    top: 150,
    right: -60,
  },

  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: { color: "#fff", fontSize: 21, fontWeight: "900", letterSpacing: 0.2 },

  avatarSection: { alignItems: "center", marginTop: 10 },
  avatarOuter: {
    width: 140,
    height: 140,
    borderRadius: 85,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatar: { width: 132, height: 132, borderRadius: 71 },
  badge: {
    position: "absolute",
    bottom: 6,
    right: 6,
    width: 36,
    height: 36,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarHint: { marginTop: 10, fontSize: 12, color: "rgba(255,255,255,0.9)", fontWeight: "600" },

  content: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 20, backgroundColor: "#F5F7FF" },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    marginTop: 0,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    elevation: 18,
  },

  label: { fontSize: 14, color: "#64748B", fontWeight: "800", marginTop: 14, marginBottom: 8 },

  inputOuter: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  inputOuterMulti: { height: 92, alignItems: "flex-start" },
  inputOuterDisabled: { backgroundColor: "#FAFAFA" },
  inputOuterError: { borderColor: "#FCA5A5", backgroundColor: "#FFF7F7" },

  leftIconBox: {
    width: 56,
    height: "100%",
    borderRightWidth: 1,
    borderRightColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFF",
  },
  leftIconBoxMulti: { paddingTop: 14 },

  input: { flex: 1, paddingHorizontal: 14, fontSize: 15, color: "#0F172A", fontWeight: "600" },
  inputMulti: { paddingTop: 14, textAlignVertical: "top" },

  rightIconBtn: { width: 44, height: "100%", justifyContent: "center", alignItems: "center" },

  errText: { fontSize: 12, color: "#EF4444", fontWeight: "700", marginTop: 6, marginLeft: 2 },

  btn: {
    height: 58,
    backgroundColor: PURPLE,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
    elevation: 10,
  },
  btnRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "900", letterSpacing: 1 },
});
