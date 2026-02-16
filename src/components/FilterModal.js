import React, { useEffect, useState } from "react";
import { View, Text, Pressable, StyleSheet, Modal, Platform } from "react-native";
import { Picker } from "@react-native-picker/picker";
import Ionicons from "react-native-vector-icons/Ionicons";

const PURPLE = "#6C63FF";

export default function FilterModal({
  visible,
  onClose,
  sortType,
  setSortType,
  difficulty,
  setDifficulty,
  cuisine,
  setCuisine,
  cuisineOptions = [],
}) {
  const [titleSort, setTitleSort] = useState("");
  const [ratingSort, setRatingSort] = useState("");
  const [timeSort, setTimeSort] = useState("");

  useEffect(() => {
    if (!visible) return;

    setTitleSort(sortType?.startsWith("TITLE") ? sortType : "");
    setRatingSort(sortType?.startsWith("RATING") ? sortType : "");
    setTimeSort(sortType?.startsWith("TIME") ? sortType : "");
  }, [visible, sortType]);

  const apply = () => {
    const finalSort = titleSort || ratingSort || timeSort || "";
    setSortType(finalSort);
    onClose();
  };

  const reset = () => {
    setTitleSort("");
    setRatingSort("");
    setTimeSort("");
    setSortType("");
    setDifficulty("");
    setCuisine("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable style={styles.backdrop} onPress={onClose} />

      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />

        <View style={styles.topRow}>
          <Text style={styles.heading}>Sort & Filter</Text>

          <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color="#334155" />
          </Pressable>
        </View>

        <Text style={styles.label}>Difficulty</Text>
        <View style={styles.pickerBox}>
          <Picker
            selectedValue={difficulty}
            onValueChange={(v) => setDifficulty(v)}
            dropdownIconColor="#64748B"
          >
            <Picker.Item label="All" value="" />
            <Picker.Item label="Easy" value="Easy" />
            <Picker.Item label="Medium" value="Medium" />
            <Picker.Item label="Hard" value="Hard" />
          </Picker>
        </View>

        <Text style={styles.label}>Cuisine</Text>
        <View style={styles.pickerBox}>
          <Picker
            selectedValue={cuisine}
            onValueChange={(v) => setCuisine(v)}
            dropdownIconColor="#64748B"
          >
            <Picker.Item label="All" value="" />
            {cuisineOptions.map((c) => (
              <Picker.Item key={c} label={c} value={c} />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>Title</Text>
        <View style={styles.pickerBox}>
          <Picker
            selectedValue={titleSort}
            onValueChange={(v) => {
              setTitleSort(v);
              if (v) {
                setRatingSort("");
                setTimeSort("");
              }
            }}
            dropdownIconColor="#64748B"
          >
            <Picker.Item label="None" value="" />
            <Picker.Item label="A–Z" value="TITLE_AZ" />
            <Picker.Item label="Z–A" value="TITLE_ZA" />
          </Picker>
        </View>

        <Text style={styles.label}>Rating</Text>
        <View style={styles.pickerBox}>
          <Picker
            selectedValue={ratingSort}
            onValueChange={(v) => {
              setRatingSort(v);
              if (v) {
                setTitleSort("");
                setTimeSort("");
              }
            }}
            dropdownIconColor="#64748B"
          >
            <Picker.Item label="None" value="" />
            <Picker.Item label="High → Low" value="RATING_HL" />
            <Picker.Item label="Low → High" value="RATING_LH" />
          </Picker>
        </View>

        <Text style={styles.label}>Total time</Text>
        <View style={styles.pickerBox}>
          <Picker
            selectedValue={timeSort}
            onValueChange={(v) => {
              setTimeSort(v);
              if (v) {
                setTitleSort("");
                setRatingSort("");
              }
            }}
            dropdownIconColor="#64748B"
          >
            <Picker.Item label="None" value="" />
            <Picker.Item label="Long → Short" value="TIME_HL" />
            <Picker.Item label="Short → Long" value="TIME_LH" />
          </Picker>
        </View>

        <View style={styles.row}>
          <Pressable style={[styles.btn, styles.resetBtn]} onPress={reset}>
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>

          <Pressable style={[styles.btn, styles.applyBtn]} onPress={apply}>
            <Text style={styles.applyText}>Apply</Text>
          </Pressable>
        </View>

        <View style={{ height: Platform.OS === "ios" ? 10 : 6 }} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
  },

  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 16,
    paddingBottom: 14,
  },

  sheetHandle: {
    width: 46,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#E2E8F0",
    alignSelf: "center",
    marginBottom: 10,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  heading: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },

  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 14,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  label: {
    fontSize: 13,
    marginTop: 10,
    marginBottom: 6,
    color: "#334155",
    fontWeight: "800",
  },

  pickerBox: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#fff",
  },

  row: { flexDirection: "row", gap: 10, marginTop: 14 },

  btn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  applyBtn: { backgroundColor: PURPLE },
  resetBtn: { backgroundColor: "#EEF2F7" },

  applyText: { color: "#fff", fontWeight: "900" },
  resetText: { color: "#0F172A", fontWeight: "900" },
});
