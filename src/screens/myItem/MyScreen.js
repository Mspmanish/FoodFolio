import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  Image,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import ConfirmModal from "../../components/ConfirmModal";
import { deleteDiet, getDietsByUser } from "../../services/dietApi";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const fallbackImg =
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200&auto=format&fit=crop&q=60";

export default function MyDietPlansScreen({ navigation }) {
  const user = useSelector((s) => s.auth.user);

  const [diets, setDiets] = useState([]);
  const [activeDay, setActiveDay] = useState("All");
  const [refreshing, setRefreshing] = useState(false);

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [selectedDiet, setSelectedDiet] = useState(null);

  const load = useCallback(async () => {
    if (!user?.email) {
      setDiets([]);
      return;
    }
    try {
      const data = await getDietsByUser(user.email);
      setDiets(Array.isArray(data) ? data : []);
    } catch {
      setDiets([]);
    }
  }, [user?.email]);

  useEffect(() => {
    const unsub = navigation.addListener("focus", load);
    return unsub;
  }, [navigation, load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const filtered = useMemo(() => {
    if (activeDay === "All") return diets;
    return diets.filter((d) => (d.days || []).includes(activeDay));
  }, [diets, activeDay]);

  const openDeleteConfirm = (diet) => {
    setSelectedDiet(diet);
    setConfirmVisible(true);
  };

  const closeDeleteConfirm = () => {
    setConfirmVisible(false);
    setSelectedDiet(null);
  };

  const confirmDelete = async () => {
    const diet = selectedDiet;
    closeDeleteConfirm();
    if (!diet?.id) return;
    try {
      await deleteDiet(diet.id);
      load();
    } catch {
      setSelectedDiet(null);
      setConfirmVisible(false);
    }
  };

  const renderDay = ({ item }) => {
    const active = activeDay === item;
    return (
      <Pressable
        onPress={() => setActiveDay(item)}
        style={({ pressed }) => [
          styles.dayChip,
          active && styles.dayChipActive,
          pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
        ]}
      >
        <Text style={[styles.dayChipText, active && styles.dayChipTextActive]}>
          {item === "All" ? "All" : item.slice(0, 3)}
        </Text>
      </Pressable>
    );
  };

  const renderItem = ({ item }) => {
    const imgUri = item?.image?.trim() ? item.image.trim() : fallbackImg;
    const meta = [
      item?.cuisine,
      item?.difficulty,
      item?.timeRequired ? `${item.timeRequired} min` : "",
    ]
      .filter(Boolean)
      .join(" • ");

    return (
      <Pressable
        onPress={() => navigation.navigate("DietPlanDetails", { diet: item })}
        style={({ pressed }) => [
          styles.card,
          pressed && { opacity: 0.96, transform: [{ scale: 0.99 }] },
        ]}
      >
        <Image source={{ uri: imgUri }} style={styles.thumb} />

        <View style={styles.center}>
          <Text style={styles.title} numberOfLines={1}>
            {item?.title || "Diet Plan"}
          </Text>

          <Text style={styles.metaLine} numberOfLines={1}>
            {meta || "-"}
          </Text>

          <Text style={styles.days} numberOfLines={1}>
            {(item.days || []).length ? (item.days || []).join(", ") : "No day assigned"}
          </Text>
        </View>

        <View style={styles.actionsCol}>
          <TouchableOpacity
            onPress={() => navigation.navigate("EditDiet", { diet: item })}
            style={styles.iconBtn}
            hitSlop={10}
            activeOpacity={0.9}
          >
            <Ionicons name="create-outline" size={20} color="#1F41BB" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => openDeleteConfirm(item)}
            style={[styles.iconBtn, styles.dangerBtn]}
            hitSlop={10}
            activeOpacity={0.9}
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.h1}>My Items</Text>
        <Text style={styles.sub} numberOfLines={2}>
          Your created items • {filtered.length}
        </Text>
      </View>

      <View style={styles.daysWrap}>
        <FlatList
          data={["All", ...WEEKDAYS]}
          horizontal
          keyExtractor={(i) => i}
          renderItem={renderDay}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: 8 }}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={{ paddingBottom: 120, paddingTop: 6 }}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="nutrition-outline" size={54} color="#94A3B8" />
            <Text style={styles.emptyTitle}>No items yet</Text>
            <Text style={styles.emptySub}>Tap + to create your first item.</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => navigation.navigate("CreateDiet")}
        activeOpacity={0.9}
      >
        <Ionicons name="add" color="white" size={34} />
      </TouchableOpacity>

      <ConfirmModal
        visible={confirmVisible}
        title="Delete item?"
        message={`Delete "${selectedDiet?.title || "this item"}"?`}
        confirmText="Delete"
        cancelText="Cancel"
        onCancel={closeDeleteConfirm}
        onConfirm={confirmDelete}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F1F5F9" },

  header: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 4 },
  h1: { fontSize: 22, fontWeight: "900", color: "#0F172A" },
  sub: { marginTop: 4, color: "#64748B", fontWeight: "700" },

  daysWrap: { paddingHorizontal: 14, marginTop: 8 },
  dayChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#EDEBFF",
    borderRadius: 999,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  dayChipActive: { backgroundColor: "#6C63FF", borderColor: "#6C63FF" },
  dayChipText: { color: "#334155", fontWeight: "800", fontSize: 13 },
  dayChipTextActive: { color: "#fff" },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 14,
    marginVertical: 8,
    borderRadius: 18,
    padding: 12,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  thumb: {
    width: 82,
    height: 82,
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
  },
  center: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "center",
  },
  title: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  metaLine: { marginTop: 6, fontSize: 12, fontWeight: "800", color: "#64748B" },
  days: { marginTop: 8, fontSize: 12, fontWeight: "800", color: "#1F41BB" },

  actionsCol: {
    width: 46,
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 10,
    marginLeft: 10,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
  },
  dangerBtn: { backgroundColor: "#FEE2E2", borderColor: "#FECACA" },

  addBtn: {
    backgroundColor: "#1F41BB",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 50,
    width: 70,
    height: 70,
    position: "absolute",
    bottom: 20,
    right: 20,
    elevation: 6,
  },

  empty: { marginTop: 110, alignItems: "center", paddingHorizontal: 20, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "900", color: "#334155" },
  emptySub: { fontSize: 14, fontWeight: "700", color: "#94A3B8", textAlign: "center" },
});
