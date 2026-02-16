import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Alert,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import { Picker } from "@react-native-picker/picker";
import { useSelector } from "react-redux";
import ImagePicker from "react-native-image-crop-picker";
import { Formik } from "formik";
import { dietSchema } from "../../validation/dietValidation";
import { updateDiet } from "../../services/dietApi";
import { requestGalleryPermission } from "../../utils/permissions";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const CUISINES = [
  "Indian",
  "Italian",
  "Chinese",
  "Continental",
  "Mexican",
  "Thai",
  "Mediterranean",
  "Other",
];

export default function EditDiet({ route, navigation }) {
  const user = useSelector((s) => s.auth.user);
  const diet = route?.params?.diet;

  const [picking, setPicking] = useState(false);

  const initialValues = useMemo(
    () => ({
      title: diet?.title || "",
      image: diet?.image || "",
      cuisine: diet?.cuisine || "",
      difficulty: diet?.difficulty || "Easy",
      timeRequired: diet?.timeRequired ? String(diet.timeRequired) : "",
      ingredients:
        Array.isArray(diet?.ingredients) && diet.ingredients.length ? diet.ingredients : [""],
      instructions: diet?.instructions || "",
      days: Array.isArray(diet?.days) ? diet.days : [],
    }),
    [diet]
  );

  const pickImage = async (setFieldValue) => {
    if (picking) return;
    const ok = await requestGalleryPermission();
    if (!ok) {
      Alert.alert("Permission required", "Please allow gallery permission to select image.");
      return;
    }

    try {
      setPicking(true);
      const img = await ImagePicker.openPicker({
        width: 900,
        height: 900,
        cropping: true,
        compressImageQuality: 0.85,
        mediaType: "photo",
      });
      setFieldValue("image", img.path);
    } catch (e) {
      const msg = String(e?.message || "").toLowerCase();
      if (!msg.includes("cancel")) Alert.alert("Error", "Unable to pick image.");
    } finally {
      setPicking(false);
    }
  };

  const toggleDay = (values, setFieldValue, day) => {
    const prev = Array.isArray(values.days) ? values.days : [];
    const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
    setFieldValue("days", next);
  };

  const addIngredientRow = (values, setFieldValue) => {
    const prev = Array.isArray(values.ingredients) ? values.ingredients : [];
    setFieldValue("ingredients", [...prev, ""]);
  };

  const removeIngredientRow = (values, setFieldValue, idx) => {
    const prev = Array.isArray(values.ingredients) ? values.ingredients : [];
    const next = prev.filter((_, i) => i !== idx);
    setFieldValue("ingredients", next.length ? next : [""]);
  };

  const setIngredientAt = (values, setFieldValue, idx, text) => {
    const prev = Array.isArray(values.ingredients) ? values.ingredients : [];
    const next = [...prev];
    next[idx] = text;
    setFieldValue("ingredients", next);
  };

  const onSubmit = async (values, { setSubmitting }) => {
    if (!diet?.id) {
      Alert.alert("Error", "Missing item.");
      setSubmitting(false);
      return;
    }
    if (!user?.email) {
      Alert.alert("Login required", "Please login.");
      setSubmitting(false);
      return;
    }

    const payload = {
      ...diet,
      userId: diet.userId || user.email,
      title: values.title.trim(),
      ingredients: (values.ingredients || []).map((i) => (i || "").trim()).filter(Boolean),
      instructions: values.instructions.trim(),
      cuisine: values.cuisine,
      difficulty: values.difficulty,
      timeRequired: Number(values.timeRequired),
      image: values.image.trim(),
      days: values.days || [],
      updatedAt: new Date().toISOString(),
    };

    try {
      await updateDiet(diet.id, payload);
      Alert.alert("Updated", "Item updated.");
      navigation.goBack();
    } catch {
      Alert.alert("Error", "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={{ marginBottom: 12 }} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" color="gray" size={28} />
        </TouchableOpacity>

        <Formik
          enableReinitialize
          initialValues={initialValues}
          validationSchema={dietSchema}
          onSubmit={onSubmit}
          validateOnChange
          validateOnBlur
        >
          {({ values, errors, touched, handleSubmit, isSubmitting, setFieldValue, handleChange, handleBlur, isValid }) => (
            <View style={styles.card}>
              <Text style={styles.title}>Edit Item</Text>

              <Text style={styles.label}>Title *</Text>
              <TextInput
                value={values.title}
                onChangeText={handleChange("title")}
                onBlur={handleBlur("title")}
                style={[styles.input, touched.title && errors.title && styles.inputErr]}
              />
              {!!touched.title && !!errors.title && <Text style={styles.errText}>{errors.title}</Text>}

              <Text style={styles.label}>Recipe Image *</Text>
              <Pressable style={styles.imgBtn} onPress={() => pickImage(setFieldValue)}>
                <Ionicons name="image-outline" size={18} color="#1F41BB" />
                <Text style={styles.imgBtnText}>{values.image ? "Change Image" : "Pick & Crop Image"}</Text>
              </Pressable>
              {!!touched.image && !!errors.image && <Text style={styles.errText}>{errors.image}</Text>}

              {!!values.image?.trim() && (
                <View style={styles.previewWrap}>
                  <Image source={{ uri: values.image.trim() }} style={styles.previewImg} />
                </View>
              )}

              <Text style={styles.label}>Cuisine *</Text>
              <View style={[styles.pickerBox, touched.cuisine && errors.cuisine && styles.inputErr]}>
                <Picker selectedValue={values.cuisine} onValueChange={(v) => setFieldValue("cuisine", v)}>
                  <Picker.Item label="Select" value="" />
                  {CUISINES.map((c) => (
                    <Picker.Item key={c} label={c} value={c} />
                  ))}
                </Picker>
              </View>
              {!!touched.cuisine && !!errors.cuisine && <Text style={styles.errText}>{errors.cuisine}</Text>}

              <Text style={styles.label}>Difficulty *</Text>
              <View style={[styles.pickerBox, touched.difficulty && errors.difficulty && styles.inputErr]}>
                <Picker selectedValue={values.difficulty} onValueChange={(v) => setFieldValue("difficulty", v)}>
                  <Picker.Item label="Easy" value="Easy" />
                  <Picker.Item label="Medium" value="Medium" />
                  <Picker.Item label="Hard" value="Hard" />
                </Picker>
              </View>
              {!!touched.difficulty && !!errors.difficulty && <Text style={styles.errText}>{errors.difficulty}</Text>}

              <Text style={styles.label}>Time required (minutes) *</Text>
              <TextInput
                placeholder="30"
                value={String(values.timeRequired)}
                onChangeText={(t) => setFieldValue("timeRequired", t)}
                onBlur={handleBlur("timeRequired")}
                keyboardType="number-pad"
                style={[styles.input, touched.timeRequired && errors.timeRequired && styles.inputErr]}
              />
              {!!touched.timeRequired && !!errors.timeRequired && <Text style={styles.errText}>{errors.timeRequired}</Text>}

              <Text style={styles.label}>Ingredients *</Text>
              <View style={[styles.sectionBox, touched.ingredients && errors.ingredients && styles.inputErr]}>
                {(values.ingredients || [""]).map((val, idx) => (
                  <View key={idx} style={styles.ingRow}>
                    <TextInput
                      placeholder={`Ingredient ${idx + 1}`}
                      value={val}
                      onChangeText={(t) => setIngredientAt(values, setFieldValue, idx, t)}
                      onBlur={() => setFieldValue("ingredients", values.ingredients)}
                      style={[styles.input, { flex: 1, marginBottom: 0 }]}
                    />
                    <TouchableOpacity
                      onPress={() => removeIngredientRow(values, setFieldValue, idx)}
                      style={[styles.smallBtn, { backgroundColor: "#FEE2E2", borderColor: "#FECACA" }]}
                      hitSlop={10}
                    >
                      <Ionicons name="remove" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                ))}

                <Pressable onPress={() => addIngredientRow(values, setFieldValue)} style={styles.addMore}>
                  <Ionicons name="add-circle-outline" size={18} color="#1F41BB" />
                  <Text style={styles.addMoreText}>Add ingredient</Text>
                </Pressable>
              </View>
              {!!errors.ingredients && <Text style={styles.errText}>{String(errors.ingredients)}</Text>}

              <Text style={styles.label}>Instructions *</Text>
              <TextInput
                value={values.instructions}
                onChangeText={handleChange("instructions")}
                onBlur={handleBlur("instructions")}
                multiline
                style={[
                  styles.input,
                  { height: 120, textAlignVertical: "top" },
                  touched.instructions && errors.instructions && styles.inputErr,
                ]}
              />
              {!!touched.instructions && !!errors.instructions && <Text style={styles.errText}>{errors.instructions}</Text>}

              <Text style={styles.label}>Select days *</Text>
              <View style={styles.daysWrap}>
                {WEEKDAYS.map((d) => {
                  const active = (values.days || []).includes(d);
                  return (
                    <Pressable
                      key={d}
                      onPress={() => toggleDay(values, setFieldValue, d)}
                      style={({ pressed }) => [
                        styles.dayChip,
                        active && styles.dayChipActive,
                        pressed && { opacity: 0.9 },
                      ]}
                    >
                      <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>
                        {d.slice(0, 3)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {!!errors.days && <Text style={styles.errText}>{String(errors.days)}</Text>}

              <Pressable
                style={[styles.btn, (!isValid || isSubmitting) && { opacity: 0.6 }]}
                onPress={handleSubmit}
                disabled={!isValid || isSubmitting}
              >
                <Text style={styles.btnText}>{isSubmitting ? "Updating..." : "Update"}</Text>
              </Pressable>
            </View>
          )}
        </Formik>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F1F5F9", padding: 14 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    marginBottom: 14,
    color: "#1F41BB",
  },
  label: {
    fontSize: 13,
    fontWeight: "900",
    color: "#334155",
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    fontWeight: "700",
    color: "#0F172A",
  },
  inputErr: { borderColor: "#EF4444" },
  errText: { color: "#EF4444", fontWeight: "800", marginTop: -8, marginBottom: 8 },

  pickerBox: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#fff",
    marginBottom: 12,
  },

  imgBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F8FAFC",
    marginBottom: 10,
  },
  imgBtnText: { color: "#1F41BB", fontWeight: "900" },

  previewWrap: {
    borderRadius: 12,
    overflow: "hidden",
    height: 180,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    marginBottom: 12,
  },
  previewImg: { width: "100%", height: "100%" },

  sectionBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    padding: 10,
    marginBottom: 12,
    gap: 10,
  },
  ingRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  smallBtn: {
    width: 40,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  addMore: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 },
  addMoreText: { color: "#1F41BB", fontWeight: "900" },

  daysWrap: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 12 },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#EDEBFF",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  dayChipActive: { backgroundColor: "#6C63FF", borderColor: "#6C63FF" },
  dayChipText: { color: "#334155", fontWeight: "900", fontSize: 13 },
  dayChipTextActive: { color: "#fff" },

  btn: {
    backgroundColor: "#1F41BB",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 6,
  },
  btnText: { color: "#fff", fontWeight: "900" },
});
