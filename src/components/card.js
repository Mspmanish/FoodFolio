import React, { useMemo } from "react";
import { View, Text, StyleSheet, Pressable, Image } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useDispatch, useSelector } from "react-redux";
import { addFavorite, removeFavorite } from "../redux/favoritesSlice";

const PURPLE = "#6C63FF";

const minutesToText = (mins) => {
  if (mins === null || mins === undefined) return "";
  const m = Number(mins);
  if (Number.isNaN(m)) return "";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `${h}h ${rem}m` : `${h}h`;
};

export default function RecipeCard({ recipe, onPress, userId }) {
  const dispatch = useDispatch();
  const favorites = useSelector((s) => s.favorites.items);

  const favItem = useMemo(
    () => favorites.find((f) => f.recipeId === recipe.id),
    [favorites, recipe.id]
  );
  const isFav = !!favItem;

  const toggleFav = () => {
    if (!userId) return;
    if (isFav) dispatch(removeFavorite(favItem.id));
    else dispatch(addFavorite({ userId, recipe }));
  };

  const totalTime = (recipe?.prepTimeMinutes || 0) + (recipe?.cookTimeMinutes || 0);
  const meal = Array.isArray(recipe?.mealType) ? recipe.mealType[0] : recipe?.mealType;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && { transform: [{ scale: 0.99 }], opacity: 0.98 },
      ]}
    >
      <View style={styles.imageWrap}>
        {!!recipe?.image ? (
          <Image source={{ uri: recipe.image }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imageFallback]} />
        )}

        <Pressable
          style={({ pressed }) => [
            styles.heartBtn,
            pressed && { transform: [{ scale: 0.96 }], opacity: 0.95 },
          ]}
          onPress={(e) => {
            e.stopPropagation();
            toggleFav();
          }}
          hitSlop={8}
        >
          <Ionicons
            name={isFav ? "heart" : "heart-outline"}
            size={20}
            color={isFav ? "#EF4444" : "#FFFFFF"}
          />
        </Pressable>

        <View style={styles.badgesRow}>
          {!!recipe?.cuisine && (
            <View style={styles.badge}>
              <Ionicons name="globe-outline" size={14} color="#fff" />
              <Text style={styles.badgeText} numberOfLines={1}>
                {recipe.cuisine}
              </Text>
            </View>
          )}
          {!!recipe?.difficulty && (
            <View style={styles.badge}>
              <Ionicons name="sparkles-outline" size={14} color="#fff" />
              <Text style={styles.badgeText}>{recipe.difficulty}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.title}>
          {recipe?.name}
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <Ionicons name="time-outline" size={14} color={PURPLE} />
            <Text style={styles.metaText}>{minutesToText(totalTime) || "-"}</Text>
          </View>

          <View style={styles.metaChip}>
            <Ionicons name="restaurant-outline" size={14} color={PURPLE} />
            <Text style={styles.metaText} numberOfLines={1}>
              {meal || "-"}
            </Text>
          </View>

          <View style={styles.metaChip}>
            <Ionicons name="star-outline" size={14} color={PURPLE} />
            <Text style={styles.metaText}>{recipe?.rating ?? "-"}</Text>
          </View>

          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    marginBottom: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#EEF2F7",
    elevation: 3,
  },

  imageWrap: { height: 180, backgroundColor: "#F1F5F9" },
  image: { width: "100%", height: "100%" },
  imageFallback: { backgroundColor: "#E2E8F0" },

  heartBtn: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.28)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },

  badgesRow: {
    position: "absolute",
    left: 12,
    bottom: 12,
    right: 12,
    flexDirection: "row",
    gap: 10,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "rgba(0,0,0,0.28)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    maxWidth: "60%",
  },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "800" },

  content: { padding: 14 },
  title: {
    fontSize: 16,
    fontWeight: "900",
    color: "#0F172A",
  },

  metaRow: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#F5F7FF",
    borderWidth: 1,
    borderColor: "#EEF2F7",
    maxWidth: 110,
  },
  metaText: {
    color: "#0F172A",
    fontSize: 12,
    fontWeight: "900",
  },
});
