import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TouchableOpacity,
  Image,
  Alert,
  StatusBar,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import { addFavorite, removeFavorite } from "../../redux/favoritesSlice";

const PURPLE = "#6C63FF";

const minutesToText = (mins) => {
  if (mins === null || mins === undefined) return "-";
  const m = Number(mins);
  if (Number.isNaN(m)) return "-";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `${h}h ${rem}m` : `${h}h`;
};

export default function RecipeDetails({ route, navigation }) {
  const { recipe } = route.params;
  const [fullRecipe, setFullRecipe] = useState(recipe);

  const insets = useSafeAreaInsets();
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const favorites = useSelector((s) => s.favorites.items);

  useEffect(() => {
    let mounted = true;

    const needsFetch =
      !!recipe?.id &&
      (!Array.isArray(recipe?.ingredients) ||
        recipe.ingredients.length === 0 ||
        !Array.isArray(recipe?.instructions) ||
        recipe.instructions.length === 0);

    const fetchFull = async () => {
      try {
        const res = await fetch(`https://dummyjson.com/recipes/${recipe.id}`);
        const data = await res.json();
        if (!mounted) return;
        setFullRecipe({ ...recipe, ...data });
      } catch {}
    };

    if (needsFetch) fetchFull();
    else setFullRecipe(recipe);

    return () => {
      mounted = false;
    };
  }, [recipe]);

  const favItem = useMemo(
    () => favorites.find((f) => f.recipeId === (fullRecipe?.id ?? recipe?.id)),
    [favorites, fullRecipe?.id, recipe?.id]
  );
  const isFav = !!favItem;

  const toggleFav = () => {
    if (!user?.email) {
      Alert.alert("Login required", "Please login to save recipes.");
      return;
    }
    if (isFav) dispatch(removeFavorite(favItem.id));
    else dispatch(addFavorite({ userId: user.email, recipe: fullRecipe }));
  };

  const totalTime = (fullRecipe?.prepTimeMinutes || 0) + (fullRecipe?.cookTimeMinutes || 0);

  return (
    <View style={styles.root}>
      {}
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        {}
        <View style={styles.heroWrap}>
          {!!fullRecipe?.image ? (
            <Image source={{ uri: fullRecipe.image }} style={styles.heroImg} />
          ) : (
            <View style={[styles.heroImg, { backgroundColor: "#E2E8F0" }]} />
          )}

          {}
          <View style={[styles.heroTopRow, { top: insets.top + 10 }]}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="arrow-back" color="#0F172A" size={22} />
            </TouchableOpacity>

            <Pressable style={styles.heartBtn} onPress={toggleFav} hitSlop={10}>
              <Ionicons
                name={isFav ? "heart" : "heart-outline"}
                size={24}
                color={isFav ? "#EF4444" : "#0F172A"}
              />
            </Pressable>
          </View>
        </View>

        {}
        <SafeAreaView edges={["bottom"]} style={{ flex: 1 }}>
          <View style={styles.card}>
            <Text style={styles.title}>{fullRecipe?.name}</Text>

            <View style={styles.metaGrid}>
              <View style={styles.metaPill}>
                <Ionicons name="globe-outline" size={16} color={PURPLE} />
                <Text style={styles.metaText}>{fullRecipe?.cuisine || "-"}</Text>
              </View>
              <View style={styles.metaPill}>
                <Ionicons name="sparkles-outline" size={16} color={PURPLE} />
                <Text style={styles.metaText}>{fullRecipe?.difficulty || "-"}</Text>
              </View>
              <View style={styles.metaPill}>
                <Ionicons name="time-outline" size={16} color={PURPLE} />
                <Text style={styles.metaText}>{minutesToText(totalTime)}</Text>
              </View>
              <View style={styles.metaPill}>
                <Ionicons name="star-outline" size={16} color={PURPLE} />
                <Text style={styles.metaText}>{fullRecipe?.rating ?? "-"}</Text>
              </View>
            </View>

            {!!fullRecipe?.tags?.length && (
              <View style={styles.tagsRow}>
                {fullRecipe.tags.slice(0, 10).map((tag) => (
                  <View key={tag} style={styles.tagChip}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            )}

            <Text style={styles.sectionTitle}>Ingredients</Text>
            <View style={styles.sectionBox}>
              {(fullRecipe?.ingredients || []).length ? (
                fullRecipe.ingredients.map((ing, idx) => (
                  <View key={`${ing}-${idx}`} style={styles.ingredientRow}>
                    <Text style={styles.ingredientText}>• {ing}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.stepText}>—</Text>
              )}
            </View>

            <Text style={styles.sectionTitle}>Instructions</Text>
            <View style={styles.sectionBox}>
              {(fullRecipe?.instructions || []).length ? (
                fullRecipe.instructions.map((step, idx) => (
                  <Text key={`${step}-${idx}`} style={styles.stepText}>
                    {idx + 1}. {step}
                  </Text>
                ))
              ) : (
                <Text style={styles.stepText}>No instructions available.</Text>
              )}
            </View>
          </View>
        </SafeAreaView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F1F5F9" },

  heroWrap: { height: 260, backgroundColor: "#E2E8F0" },
  heroImg: { width: "100%", height: "100%" },

  heroTopRow: {
    position: "absolute",
    left: 12,
    right: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.92)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  heartBtn: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.92)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    marginTop: -30,
    marginHorizontal: 14,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },
  title: { fontSize: 22, fontWeight: "900", color: "#1E293B" },

  metaGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 12 },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F5F7FF",
    borderWidth: 1,
    borderColor: "#EEF2F7",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  metaText: { fontSize: 12, fontWeight: "900", color: "#0F172A" },

  tagsRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 14, gap: 8 },
  tagChip: {
    backgroundColor: "#EDEBFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  tagText: { fontSize: 12, fontWeight: "800", color: PURPLE },

  sectionTitle: { marginTop: 18, fontSize: 16, fontWeight: "900", color: "#0F172A" },
  sectionBox: {
    marginTop: 10,
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    gap: 10,
  },
  ingredientRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  ingredientText: { flex: 1, fontSize: 14, fontWeight: "700", color: "#334155" },
  stepText: { fontSize: 14, lineHeight: 20, fontWeight: "600", color: "#475569" },
});
