import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from "react-native";
import React, { useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import Ionicons from "react-native-vector-icons/Ionicons";
import { removeFavorite } from "../../redux/favoritesSlice";
import ConfirmModal from "../../components/ConfirmModal";

export default function Favourites({ navigation }) {
  const dispatch = useDispatch();
  const favorites = useSelector((s) => s.favorites.items);
  const user = useSelector((s) => s.auth.user);

  const [confirmVisible, setConfirmVisible] = useState(false);
  const [selectedFav, setSelectedFav] = useState(null);

  const openConfirm = (favItem) => {
    setSelectedFav(favItem);
    setConfirmVisible(true);
  };

  const closeConfirm = () => {
    setConfirmVisible(false);
    setSelectedFav(null);
  };

  const handleDelete = () => {
    if (selectedFav?.id) dispatch(removeFavorite(selectedFav.id));
    closeConfirm();
  };

  const toRecipeShape = (fav) => ({
    id: fav.recipeId,
    name: fav.name,
    image: fav.image,
    cuisine: fav.cuisine,
    difficulty: fav.difficulty,
    cookTimeMinutes: fav.cookTimeMinutes,
    prepTimeMinutes: fav.prepTimeMinutes,
    mealType: fav.mealType || [],
    rating: fav.rating,
    tags: fav.tags || [],
    ingredients: fav.ingredients || [],
    instructions: fav.instructions || [],
  });

  const renderItem = ({ item }) => {
    const cook = Number(item.cookTimeMinutes || 0);
    const prep = Number(item.prepTimeMinutes || 0);
    const total = cook + prep;

    const mealTypeText = Array.isArray(item.mealType)
      ? item.mealType.filter(Boolean).join(", ")
      : item.mealType;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.9}
        onPress={() =>
          navigation.navigate("RecipeDetails", {
            recipe: toRecipeShape(item),
            userId: user?.email,
          })
        }
      >
        {}
        <View style={styles.thumbWrap}>
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.thumb} />
          ) : (
            <View style={styles.thumbFallback}>
              <Ionicons name="image-outline" size={22} color="#94A3B8" />
              <Text style={styles.thumbFallbackText}>No Image</Text>
            </View>
          )}
        </View>

        {}
        <View style={styles.details}>
          <Text numberOfLines={1} style={styles.title}>
            {item.name}
          </Text>

          <Text numberOfLines={1} style={styles.subLine}>
            {[item.cuisine, item.difficulty].filter(Boolean).join(" • ")}
          </Text>

          {!!mealTypeText && (
            <Text numberOfLines={1} style={styles.mealType}>
              {mealTypeText}
            </Text>
          )}

          {}
          <View style={styles.pillsRow}>
            <View style={styles.pill}>
              <Ionicons name="star" size={14} color="#1F41BB" />
              <Text style={styles.pillText}>{item.rating ?? 0}</Text>
            </View>

            <View style={styles.pill}>
              <Ionicons name="time-outline" size={14} color="#1F41BB" />
              <Text style={styles.pillText}>
                {total > 0 ? `${total} min` : `${cook || 0} min`}
              </Text>
            </View>

            <View style={styles.pill}>
              <Ionicons name="heart-outline" size={14} color="#1F41BB" />
              <Text style={styles.pillText}>Saved</Text>
            </View>
          </View>
        </View>

        {}
        <TouchableOpacity
          style={styles.removeBtn}
          activeOpacity={0.85}
          onPress={() => openConfirm(item)}
        >
          <Ionicons name="trash-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.screenTitle}>Favourite Recipes</Text>
        <View style={styles.countPill}>
          <Text style={styles.countText}>{favorites?.length ?? 0}</Text>
        </View>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id ?? item.recipeId)}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20, paddingTop: 6 }}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View style={styles.emptyIcon}>
              <Ionicons name="heart-outline" size={56} color="#94A3B8" />
            </View>
            <Text style={styles.emptyText}>No favourite recipes yet</Text>
            <Text style={styles.emptySubText}>Tap ❤️ to save recipes</Text>
          </View>
        }
      />

      <ConfirmModal
        visible={confirmVisible}
        title="Remove favourite recipe?"
        message={`"${selectedFav?.name ?? ""}" will be removed from your favourites.`}
        confirmText="Remove"
        cancelText="Cancel"
        onCancel={closeConfirm}
        onConfirm={handleDelete}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  header: {
    marginHorizontal: 20,
    marginTop: 14,
    marginBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  screenTitle: { fontSize: 22, fontFamily: "Nunito-Bold", color: "#111827" },
  countPill: {
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  countText: { color: "#1F41BB", fontFamily: "Nunito-Bold" },

  card: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    marginHorizontal: 15,
    marginVertical: 8,
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    elevation: 3,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },

  thumbWrap: {
    width: 74,
    height: 74,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#E2E8F0",
    marginRight: 12,
  },
  thumb: { width: "100%", height: "100%" },
  thumbFallback: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  thumbFallbackText: {
    fontSize: 10,
    fontFamily: "Nunito-Medium",
    color: "#94A3B8",
  },

  details: { flex: 1 },
  title: { fontSize: 15, fontFamily: "Nunito-SemiBold", color: "#111827" },
  subLine: {
    fontSize: 13,
    fontFamily: "Nunito-Medium",
    color: "#64748B",
    marginTop: 4,
  },
  mealType: {
    fontSize: 12,
    fontFamily: "Nunito-Medium",
    color: "#475569",
    marginTop: 4,
  },

  pillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  pillText: { fontSize: 12, fontFamily: "Nunito-Medium", color: "#1F41BB" },

  removeBtn: {
    backgroundColor: "#FF4D4D",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
  },

  emptyBox: { marginTop: 110, alignItems: "center", paddingHorizontal: 20 },
  emptyIcon: {
    width: 90,
    height: 90,
    borderRadius: 24,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 18,
    fontFamily: "Nunito-SemiBold",
    marginTop: 6,
    color: "#334155",
  },
  emptySubText: {
    fontSize: 14,
    fontFamily: "Nunito-Medium",
    color: "#94A3B8",
    marginTop: 4,
    textAlign: "center",
  },
});
