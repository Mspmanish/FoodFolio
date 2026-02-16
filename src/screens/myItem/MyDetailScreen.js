import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import { deleteDiet } from "../../services/dietApi";

const fallbackImg =
  "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200&auto=format&fit=crop&q=60";

export default function DietPlanDetailsScreen({ navigation, route }) {
  const diet = route?.params?.diet;

  const imgUri = diet?.image?.trim() ? diet.image.trim() : fallbackImg;

  const handleDelete = () => {
    Alert.alert("Delete?", `Delete "${diet?.title || "this plan"}"?`, [
      { text: "Cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDiet(diet.id);
            navigation.goBack();
          } catch {
            Alert.alert("Error", "Unable to delete diet.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
            <Ionicons name="arrow-back" size={26} color="#334155" />
          </TouchableOpacity>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <TouchableOpacity
              onPress={() => navigation.navigate("EditDiet", { diet })}
              style={styles.topBtn}
              hitSlop={10}
            >
              <Ionicons name="create-outline" size={18} color="#1F41BB" />
              <Text style={styles.topBtnText}>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleDelete}
              style={[styles.topBtn, { backgroundColor: "#FEE2E2", borderColor: "#FECACA" }]}
              hitSlop={10}
            >
              <Ionicons name="trash-outline" size={18} color="#EF4444" />
              <Text style={[styles.topBtnText, { color: "#991B1B" }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.hero}>
          <Image source={{ uri: imgUri }} style={styles.heroImg} />
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>{diet?.title || "Diet Plan"}</Text>

          <View style={styles.metaRow}>
            {!!diet?.cuisine && (
              <View style={styles.metaPill}>
                <Ionicons name="restaurant-outline" size={14} color="#1F41BB" />
                <Text style={styles.metaText}>{diet.cuisine}</Text>
              </View>
            )}
            {!!diet?.difficulty && (
              <View style={[styles.metaPill, { backgroundColor: "#ECFEFF", borderColor: "#A5F3FC" }]}>
                <Ionicons name="speedometer-outline" size={14} color="#0EA5E9" />
                <Text style={[styles.metaText, { color: "#0369A1" }]}>{diet.difficulty}</Text>
              </View>
            )}
            {!!diet?.timeRequired && (
              <View style={[styles.metaPill, { backgroundColor: "#FEE2E2", borderColor: "#FECACA" }]}>
                <Ionicons name="time-outline" size={14} color="#EF4444" />
                <Text style={[styles.metaText, { color: "#991B1B" }]}>{diet.timeRequired} min</Text>
              </View>
            )}
          </View>

          <Text style={styles.sectionTitle}>Assigned Days</Text>
          <Text style={styles.sectionText}>
            {(diet?.days || []).length ? (diet.days || []).join(", ") : "No day assigned"}
          </Text>

          <Text style={styles.sectionTitle}>Ingredients</Text>
          {(diet?.ingredients || []).length ? (
            (diet.ingredients || []).map((ing, idx) => (
              <View key={`${ing}-${idx}`} style={styles.bulletRow}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.sectionText}>{ing}</Text>
              </View>
            ))
          ) : (
            <Text style={styles.sectionText}>No ingredients</Text>
          )}

          <Text style={styles.sectionTitle}>Instructions</Text>
          <Text style={styles.sectionText}>{diet?.instructions || "No instructions"}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F1F5F9" },

  topBar: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  topBtnText: { fontWeight: "900", color: "#1F41BB", fontSize: 13 },

  hero: {
    marginHorizontal: 14,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#EEF2F7",
    backgroundColor: "#E2E8F0",
  },
  heroImg: { width: "100%", height: 220 },

  card: {
    marginTop: 12,
    marginHorizontal: 14,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    elevation: 3,
  },
  title: { fontSize: 20, fontWeight: "900", color: "#0F172A" },

  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#EEF2FF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  metaText: { fontSize: 12, fontWeight: "900", color: "#1F41BB" },

  sectionTitle: { marginTop: 14, fontSize: 14, fontWeight: "900", color: "#334155" },
  sectionText: { marginTop: 6, fontSize: 13, fontWeight: "700", color: "#475569", lineHeight: 18 },

  bulletRow: { flexDirection: "row", gap: 8, marginTop: 6, alignItems: "flex-start" },
  bullet: { fontSize: 16, fontWeight: "900", color: "#1F41BB", lineHeight: 18 },
});
