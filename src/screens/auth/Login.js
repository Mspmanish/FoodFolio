import React, { useEffect, useState } from "react";
import {
  ScrollView,
  Text,
  TextInput,
  View,
  StyleSheet,
  KeyboardAvoidingView,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import { Formik } from "formik";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import { clearError, login } from "../../redux/authSlice";
import LinearGradient from "react-native-linear-gradient";
import { loginSchema } from "../../validation/auth";

const PURPLE = "#6C63FF";
const GRADIENT = ["#7C3AED", "#6C63FF", "#4F46E5"];

export default function Login({ navigation }) {
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch();
  const error = useSelector((s) => s.auth.error);
  const [loadingBtn, setLoadingBtn] = useState(false);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const handleLogin = async (values) => {
    setLoadingBtn(true);
    dispatch(clearError());

    const action = await dispatch(login(values));

    setLoadingBtn(false);

    if (login.fulfilled.match(action)) {
      Alert.alert("Login success");
      navigation.navigate("AppTabs");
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
            <Text style={styles.h1}>Sign in</Text>
            <Text style={styles.h2}>Login to your account</Text>
          </View>

          <View style={styles.card}>
            {error ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={18} color="#B91C1C" />
                <Text style={styles.errorBannerText}>{error}</Text>
              </View>
            ) : null}

            <Formik
              initialValues={{ email: "", password: "" }}
              validationSchema={loginSchema}
              validateOnBlur={true}
              validateOnChange={true}
              onSubmit={handleLogin}
            >
              {({
                handleChange,
                handleBlur,
                handleSubmit,
                setFieldTouched,
                values,
                errors,
                touched,
                isValid,
              }) => {
                const isInvalid = (k) => touched[k] && errors[k];

                return (
                  <View>
                    <Text style={styles.label}>Email</Text>
                    <View style={[styles.inputOuter, isInvalid("email") && styles.inputOuterError]}>
                      <View style={styles.leftIconBox}>
                        <Ionicons name="mail-outline" size={22} color="#94A3B8" />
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
                    {isInvalid("email") ? <Text style={styles.errText}>{errors.email}</Text> : null}

                    <Text style={[styles.label, { marginTop: 14 }]}>Password</Text>
                    <View style={[styles.inputOuter, isInvalid("password") && styles.inputOuterError]}>
                      <View style={styles.leftIconBox}>
                        <Ionicons name="key-outline" size={22} color="#94A3B8" />
                      </View>

                      <TextInput
                        onChangeText={(text) => {
                          if (error) dispatch(clearError());
                          handleChange("password")(text);
                          setFieldTouched("password", true, false);
                        }}
                        onBlur={handleBlur("password")}
                        value={values.password}
                        placeholder="••••••••"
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
                          size={22}
                          color="#94A3B8"
                        />
                      </TouchableOpacity>
                    </View>
                    {isInvalid("password") ? (
                      <Text style={styles.errText}>{errors.password}</Text>
                    ) : null}

                    <TouchableOpacity
                      onPress={handleSubmit}
                      disabled={loadingBtn || !isValid}
                      style={[styles.btnWrap, (loadingBtn || !isValid) && { opacity: 0.6 }]}
                      activeOpacity={0.9}
                    >
                      <LinearGradient
                        colors={GRADIENT}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.btn}
                      >
                        {loadingBtn ? (
                          <View style={styles.btnRow}>
                            <ActivityIndicator color="#fff" />
                            <Text style={styles.btnText}>SIGNING IN...</Text>
                          </View>
                        ) : (
                          <Text style={styles.btnText}>SIGN IN</Text>
                        )}
                      </LinearGradient>
                    </TouchableOpacity>

                    <View style={styles.dividerRow}>
                      <View style={styles.dividerLine} />
                      <Text style={styles.dividerText}>or</Text>
                      <View style={styles.dividerLine} />
                    </View>

                    <View style={styles.footer}>
                      <Text style={styles.footerText}>Don’t have an account? </Text>
                      <TouchableOpacity
                        onPress={() => navigation.navigate("Signup")}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.footerLink}>Sign up Now!</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              }}
            </Formik>
          </View>

          <View style={{ height: 22 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F7FF" },

  topBg: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 420,
    overflow: "hidden",
  },
  softGlow1: {
    position: "absolute",
    width: 230,
    height: 230,
    borderRadius: 120,
    backgroundColor: "rgba(255,255,255,0.18)",
    top: -80,
    left: -70,
  },
  softGlow2: {
    position: "absolute",
    width: 190,
    height: 280,
    borderRadius: 95,
    backgroundColor: "rgba(255,255,255,0.12)",
    top: 180,
    right: -70,
  },

  container: {
    paddingHorizontal: 18,
    paddingTop: 70,
    paddingBottom: 30,
    flexGrow: 1,
  },

  header: { alignItems: "center", marginBottom: 18 },
  h1: { fontSize: 38, color: "#FFFFFF", fontWeight: "900", letterSpacing: 0.3 },
  h2: {
    fontSize: 15,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "600",
    marginTop: 6,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    marginTop: 48,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    elevation: 18,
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
    marginBottom: 14,
  },
  errorBannerText: { flex: 1, fontSize: 13, color: "#B91C1C", fontWeight: "700" },

  label: {
    fontSize: 14,
    color: "#64748B",
    fontWeight: "800",
    marginBottom: 8,
  },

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
  inputOuterError: {
    borderColor: "#FCA5A5",
    backgroundColor: "#FFF7F7",
  },
  leftIconBox: {
    width: 58,
    height: "100%",
    borderRightWidth: 1,
    borderRightColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFF",
  },
  input: {
    flex: 1,
    height: "100%",
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#64748B",
    fontWeight: "500",
  },
  rightIconBtn: {
    width: 50,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  errText: {
    fontSize: 12,
    color: "#EF4444",
    fontWeight: "700",
    marginTop: 6,
    marginLeft: 2,
  },

  btnWrap: {
    marginTop: 22,
    borderRadius: 14,
    overflow: "hidden",
    elevation: 10,
  },
  btn: {
    height: 58,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  btnRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  btnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "900", letterSpacing: 1 },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 18,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: "#E5E7EB" },
  dividerText: { fontSize: 12, color: "#94A3B8", fontWeight: "800" },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
    flexWrap: "wrap",
    marginBottom: 4,
  },
  footerText: { fontSize: 14, color: "#64748B", fontWeight: "600" },
  footerLink: { fontSize: 14, color: PURPLE, fontWeight: "900" },
});
