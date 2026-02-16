import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  Platform,
  Image,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Formik } from "formik";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import { clearError, signup } from "../../redux/authSlice";
import ImagePicker from "react-native-image-crop-picker";
import LinearGradient from "react-native-linear-gradient";
import {
  requestCameraPermission,
  requestGalleryPermission,
} from "../../utils/permissions";
import { signupSchema } from "../../validation/auth";


const PURPLE = "#6C63FF";
const GRADIENT = ["#7C3AED", "#6C63FF", "#4F46E5"];

export default function Signup({ navigation }) {
  const dispatch = useDispatch();
  const error = useSelector((s) => s.auth.error);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    dispatch(clearError());
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, [dispatch]);

  const goToLogin = () => {
    setShowSuccessModal(false);
    navigation.navigate("Login");
  };

  const handleSignup = async (values, { setSubmitting, resetForm }) => {
    dispatch(clearError());

    const action = await dispatch(
      signup({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        image: values.image,
      })
    );

    setSubmitting(false);

    if (signup.fulfilled.match(action)) {
      resetForm();
      setShowSuccessModal(true);

      redirectTimerRef.current = setTimeout(() => {
        goToLogin();
      }, 8000);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={PURPLE} />

      <LinearGradient
        colors={GRADIENT}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.topBg}
      >
        <View style={styles.softGlow1} />
        <View style={styles.softGlow2} />
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.h1}>Sign up</Text>
            <Text style={styles.h2}>Create a new account</Text>
          </View>

          <Formik
            initialValues={{
              image: "",
              name: "",
              email: "",
              password: "",
              confirmPassword: "",
            }}
            validationSchema={signupSchema}
            validateOnBlur
            validateOnChange
            onSubmit={handleSignup}
          >
            {({
              handleChange,
              handleBlur,
              handleSubmit,
              setFieldTouched,
              setFieldValue,
              values,
              errors,
              touched,
              isValid,
              isSubmitting,
            }) => {
              const openCamera = async () => {
                const allowed = await requestCameraPermission();
                if (!allowed) {
                  Alert.alert("Permission denied", "Camera permission required");
                  return;
                }

                try {
                  const img = await ImagePicker.openCamera({
                    width: 400,
                    height: 400,
                    cropping: true,
                    compressImageQuality: 0.7,
                  });
                  const path = img?.path ?? "";
                  setFieldValue("image", path);
                  setFieldTouched("image", true, false);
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
                    width: 400,
                    height: 400,
                    cropping: true,
                    compressImageQuality: 0.7,
                  });
                  const path = img?.path ?? "";
                  setFieldValue("image", path);
                  setFieldTouched("image", true, false);
                } catch {}
              };

              const chooseImage = () => {
                Alert.alert("Select Profile Image", "Choose source", [
                  { text: "Camera", onPress: openCamera },
                  { text: "Gallery", onPress: openGallery },
                  { text: "Cancel", style: "cancel" },
                ]);
              };

              const isFieldInvalid = (key) => touched[key] && errors[key];

              return (
                <View style={styles.card}>
                  {error ? (
                    <View style={styles.errorBanner}>
                      <Ionicons name="alert-circle-outline" size={18} color="#B91C1C" />
                      <Text style={styles.errorBannerText}>{error}</Text>
                    </View>
                  ) : null}

                  <View style={styles.avatarRow}>
                    <TouchableOpacity
                      activeOpacity={0.9}
                      style={[
                        styles.avatarBorder,
                        isFieldInvalid("image") && styles.avatarBorderError,
                      ]}
                      onPress={chooseImage}
                    >
                      <Image
                        source={
                          values.image
                            ? { uri: values.image }
                            : require("../../assets/profile.jpg")
                        }
                        style={styles.avatar}
                      />
                      <View style={styles.cameraBadge}>
                        <Ionicons name="camera-outline" size={16} color="#0F172A" />
                      </View>
                    </TouchableOpacity>
                  </View>

                  {touched.image && errors.image ? (
                    <Text style={[styles.errText, { textAlign: "center", marginTop: 8 }]}>
                      {errors.image}
                    </Text>
                  ) : (
                    <Text style={styles.helperText}>
                      Tap the photo to upload a profile image
                    </Text>
                  )}

                  <Text style={styles.label}>Full name</Text>
                  <View
                    style={[
                      styles.inputOuter,
                      isFieldInvalid("name") && styles.inputOuterError,
                    ]}
                  >
                    <View style={styles.leftIconBox}>
                      <Ionicons name="person-outline" size={24} color="#94A3B8" />
                    </View>
                    <TextInput
                      onChangeText={(text) => {
                        if (error) dispatch(clearError());
                        handleChange("name")(text);
                        setFieldTouched("name", true, false);
                      }}
                      onBlur={handleBlur("name")}
                      value={values.name}
                      placeholder="Full name"
                      placeholderTextColor="#9CA3AF"
                      style={styles.input}
                    />
                  </View>
                  {touched.name && errors.name ? <Text style={styles.errText}>{errors.name}</Text> : null}

                  <Text style={[styles.label, { marginTop: 14 }]}>Email</Text>
                  <View
                    style={[
                      styles.inputOuter,
                      isFieldInvalid("email") && styles.inputOuterError,
                    ]}
                  >
                    <View style={styles.leftIconBox}>
                      <Ionicons name="mail-outline" size={24} color="#94A3B8" />
                    </View>
                    <TextInput
                      onChangeText={(text) => {
                        if (error) dispatch(clearError());
                        handleChange("email")(text);
                        setFieldTouched("email", true, false);
                      }}
                      onBlur={handleBlur("email")}
                      value={values.email}
                      placeholder="you@example.com"
                      placeholderTextColor="#9CA3AF"
                      style={styles.input}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                  {touched.email && errors.email ? <Text style={styles.errText}>{errors.email}</Text> : null}

                  <Text style={[styles.label, { marginTop: 14 }]}>Password</Text>
                  <View
                    style={[
                      styles.inputOuter,
                      isFieldInvalid("password") && styles.inputOuterError,
                    ]}
                  >
                    <View style={styles.leftIconBox}>
                      <Ionicons name="key-outline" size={24} color="#94A3B8" />
                    </View>
                    <TextInput
                      onChangeText={(text) => {
                        if (error) dispatch(clearError());
                        handleChange("password")(text);
                        setFieldTouched("password", true, false);
                      }}
                      onBlur={handleBlur("password")}
                      value={values.password}
                      placeholder="Create password"
                      placeholderTextColor="#9CA3AF"
                      style={styles.input}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowPassword((p) => !p)}
                      style={styles.rightIconBtn}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={showPassword ? "eye" : "eye-off"}
                        size={24}
                        color="#94A3B8"
                      />
                    </TouchableOpacity>
                  </View>
                  {touched.password && errors.password ? <Text style={styles.errText}>{errors.password}</Text> : null}

                  <Text style={[styles.label, { marginTop: 14 }]}>Confirm password</Text>
                  <View
                    style={[
                      styles.inputOuter,
                      isFieldInvalid("confirmPassword") && styles.inputOuterError,
                    ]}
                  >
                    <View style={styles.leftIconBox}>
                      <Ionicons name="shield-checkmark-outline" size={24} color="#94A3B8" />
                    </View>
                    <TextInput
                      onChangeText={(text) => {
                        if (error) dispatch(clearError());
                        handleChange("confirmPassword")(text);
                        setFieldTouched("confirmPassword", true, false);
                      }}
                      onBlur={handleBlur("confirmPassword")}
                      value={values.confirmPassword}
                      placeholder="Confirm password"
                      placeholderTextColor="#9CA3AF"
                      style={styles.input}
                      secureTextEntry={!showConfirmPassword}
                      autoCapitalize="none"
                    />
                    <TouchableOpacity
                      onPress={() => setShowConfirmPassword((p) => !p)}
                      style={styles.rightIconBtn}
                      activeOpacity={0.8}
                    >
                      <Ionicons
                        name={showConfirmPassword ? "eye" : "eye-off"}
                        size={24}
                        color="#94A3B8"
                      />
                    </TouchableOpacity>
                  </View>
                  {touched.confirmPassword && errors.confirmPassword ? (
                    <Text style={styles.errText}>{errors.confirmPassword}</Text>
                  ) : null}

                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={isSubmitting || !isValid}
                    style={[styles.btn, (isSubmitting || !isValid) && { opacity: 0.6 }]}
                    activeOpacity={0.9}
                  >
                    <LinearGradient
                      colors={GRADIENT}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.btnGradient}
                    >
                      {isSubmitting ? (
                        <View style={styles.btnRow}>
                          <ActivityIndicator color="#fff" />
                          <Text style={styles.btnText}>SIGNING UP...</Text>
                        </View>
                      ) : (
                        <Text style={styles.btnText}>SIGN UP</Text>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>

                  <View style={styles.footerRow}>
                    <Text style={styles.footerText}>Already have an account? </Text>
                    <TouchableOpacity onPress={() => navigation.navigate("Login")} activeOpacity={0.8}>
                      <Text style={styles.footerLink}>Sign in Now!</Text>
                    </TouchableOpacity>
                  </View>

                  <Modal
                    transparent
                    visible={showSuccessModal}
                    animationType="fade"
                    onRequestClose={() => setShowSuccessModal(false)}
                  >
                    <View style={styles.modalOverlay}>
                      <View style={styles.modalBox}>
                        <LinearGradient
                          colors={GRADIENT}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={styles.modalBadge}
                        >
                          <Ionicons name="checkmark" size={34} color="#fff" />
                        </LinearGradient>

                        <Text style={styles.modalTitle}>Account created</Text>
                        <Text style={styles.modalMessage}>
                          Your account has been created successfully. You’ll be redirected to login shortly.
                        </Text>

                        <View style={styles.modalHintRow}>
                          <ActivityIndicator size="small" color={PURPLE} />
                          <Text style={styles.modalHintText}>Redirecting…</Text>
                        </View>

                        <TouchableOpacity style={styles.modalBtn} onPress={goToLogin} activeOpacity={0.9}>
                          <LinearGradient
                            colors={GRADIENT}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.modalBtnGrad}
                          >
                            <Text style={styles.modalBtnText}>Go to Login</Text>
                          </LinearGradient>
                        </TouchableOpacity>
                      </View>
                    </View>
                  </Modal>
                </View>
              );
            }}
          </Formik>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F7FF" },

  topBg: { position: "absolute", top: 0, left: 0, right: 0, height: 320, overflow: "hidden" },
  softGlow1: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 120,
    backgroundColor: "rgba(255,255,255,0.18)",
    top: -80,
    left: -70,
  },
  softGlow2: {
    position: "absolute",
    width: 190,
    height: 240,
    borderRadius: 95,
    backgroundColor: "rgba(255,255,255,0.12)",
    top: 90,
    right: -70,
  },

  container: { paddingHorizontal: 18, paddingTop: 60, paddingBottom: 30, flexGrow: 1 },

  header: { alignItems: "center", marginBottom: 18 },
  h1: { fontSize: 36, color: "#FFFFFF", fontWeight: "800", letterSpacing: 0.3 },
  h2: { fontSize: 14, color: "rgba(255,255,255,0.85)", fontWeight: "600", marginTop: 6 },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    marginTop: 4,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    elevation: 12,
  },

  errorBanner: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  errorBannerText: { flex: 1, fontSize: 13, color: "#B91C1C", fontWeight: "600" },

  avatarRow: { alignItems: "center", marginTop: 6 },
  avatarBorder: {
    width: 114,
    height: 114,
    borderRadius: 57,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    backgroundColor: "#F8FAFF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarBorderError: { borderColor: "#FCA5A5", backgroundColor: "#FFF7F7" },
  avatar: { width: 106, height: 106, borderRadius: 53 },

  cameraBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 36,
    height: 36,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },

  helperText: { marginTop: 8, textAlign: "center", fontSize: 12, color: "#94A3B8", fontWeight: "600" },

  label: { marginTop: 14, marginBottom: 8, fontSize: 14, color: "#64748B", fontWeight: "700" },

  inputOuter: {
    height: 54,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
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

  input: { flex: 1, height: "100%", paddingHorizontal: 14, fontSize: 15, color: "#64748B", fontWeight: "500" },

  rightIconBtn: { width: 48, height: "100%", justifyContent: "center", alignItems: "center" },

  errText: { fontSize: 12, color: "#EF4444", fontWeight: "600", marginTop: 6, marginLeft: 2 },

  btn: { height: 54, borderRadius: 12, overflow: "hidden", marginTop: 18, elevation: 10 },
  btnGradient: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 12 },
  btnRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  btnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800", letterSpacing: 1 },

  footerRow: { flexDirection: "row", justifyContent: "center", marginTop: 18, flexWrap: "wrap" },
  footerText: { fontSize: 13, color: "#64748B", fontWeight: "600" },
  footerLink: { fontSize: 13, color: PURPLE, fontWeight: "800" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  modalBox: {
    width: "90%",
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    paddingVertical: 22,
    paddingHorizontal: 18,
    alignItems: "center",
    elevation: 22,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  modalBadge: {
    width: 64,
    height: 64,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    elevation: 6,
  },
  modalTitle: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  modalMessage: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginTop: 8,
    fontWeight: "600",
    lineHeight: 20,
  },
  modalHintRow: { marginTop: 14, flexDirection: "row", alignItems: "center", gap: 8 },
  modalHintText: { fontSize: 13, color: "#475569", fontWeight: "700" },

  modalBtn: { width: "100%", marginTop: 16, borderRadius: 14, overflow: "hidden" },
  modalBtnGrad: { paddingVertical: 13, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  modalBtnText: { color: "#fff", fontSize: 14, fontWeight: "900" },
});
