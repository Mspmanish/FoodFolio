import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
  Image,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import Ionicons from "react-native-vector-icons/Ionicons";
import { fetchFavorites } from "../../redux/favoritesSlice";
import RecipeCard from "../../components/card";
import FilterModal from "../../components/FilterModal";
import FullscreenImageModal from "../../components/FullscreenImageModal";

const PURPLE = "#6C63FF";

export default function Home({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);

  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("All");

  const [difficulty, setDifficulty] = useState("");
  const [cuisine, setCuisine] = useState("");

  const [recipes, setRecipes] = useState([]);
  const [tags, setTags] = useState([]);
  const [cuisineOptions, setCuisineOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [filterVisible, setFilterVisible] = useState(false);
  const [sortType, setSortType] = useState("");

  const [avatarModal, setAvatarModal] = useState(false);

  useEffect(() => {
    init();
    if (user?.email) dispatch(fetchFavorites(user.email));
  }, [user, dispatch]);

  const init = async () => {
    await Promise.all([fetchRecipes(), fetchTags()]);
  };

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const res = await fetch("https://dummyjson.com/recipes");
      const data = await res.json();
      const list = data.recipes || [];
      setRecipes(list);

      const cuisines = Array.from(
        new Set(list.map((r) => r?.cuisine).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b));
      setCuisineOptions(cuisines);
    } catch (e) {
      setRecipes([]);
      setCuisineOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchTags = async () => {
    try {
      const res = await fetch("https://dummyjson.com/recipes/tags");
      const data = await res.json();
      const normalized = (data || []).map((tag) => ({
        id: tag,
        title: tag,
        value: tag,
      }));
      setTags([{ id: "all", title: "All", value: "All" }, ...normalized]);
    } catch (e) {
      setTags([{ id: "all", title: "All", value: "All" }]);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await init();
    setRefreshing(false);
  }, []);

  const filteredRecipes = useMemo(() => {
    let list = recipes.filter((recipe) => {
      const q = search.trim().toLowerCase();
      return (
        (q === "" ||
          recipe.name.toLowerCase().includes(q)) &&
        (activeTag === "All" || (recipe.tags || []).includes(activeTag)) &&
        (difficulty === "" || recipe.difficulty === difficulty) &&
        (cuisine === "" || recipe.cuisine === cuisine)
      );
    });

    switch (sortType) {
      case "TITLE_AZ":
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "TITLE_ZA":
        list.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "RATING_HL":
        list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case "RATING_LH":
        list.sort((a, b) => (a.rating || 0) - (b.rating || 0));
        break;
      case "TIME_HL":
        list.sort(
          (a, b) =>
            (b.prepTimeMinutes + b.cookTimeMinutes) -
            (a.prepTimeMinutes + a.cookTimeMinutes)
        );
        break;
      case "TIME_LH":
        list.sort(
          (a, b) =>
            (a.prepTimeMinutes + a.cookTimeMinutes) -
            (b.prepTimeMinutes + b.cookTimeMinutes)
        );
        break;
    }

    return list;
  }, [recipes, search, activeTag, sortType, difficulty, cuisine]);

  const renderTag = ({ item }) => {
    const active = activeTag === item.value;
    return (
      <Pressable
        onPress={() => setActiveTag(item.value)}
        style={({ pressed }) => [
          styles.chip,
          active && styles.chipActive,
          pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
        ]}
      >
        <Text style={[styles.chipText, active && styles.chipTextActive]}>
          {item.title}
        </Text>
      </Pressable>
    );
  };

  const avatarSource = user?.image
    ? { uri: user.image }
    : require("../../assets/profile.jpg");

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F1F5F9" />

      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.hi} numberOfLines={1}>
            Hi{user?.name ? `, ${user.name}` : ""} 👋
          </Text>
          <Text style={styles.sub}>Explore tasty recipes</Text>
        </View>

        <Pressable
          onPress={() => setAvatarModal(true)}
          style={({ pressed }) => [
            styles.avatarBtn,
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
          ]}
          hitSlop={10}
        >
          <Image source={avatarSource} style={styles.avatarImg} />
        </Pressable>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={20} color="#94A3B8" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search recipes..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable
              onPress={() => setSearch("")}
              style={({ pressed }) => [
                styles.clearBtn,
                pressed && { opacity: 0.85 },
              ]}
              hitSlop={10}
            >
              <Ionicons name="close" size={18} color="#334155" />
            </Pressable>
          )}
        </View>

        <Pressable
          onPress={() => setFilterVisible(true)}
          style={({ pressed }) => [
            styles.filterIconBtn,
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
          ]}
          hitSlop={12}
        >
          <Ionicons name="options-outline" size={20} color="#fff" />
        </Pressable>
      </View>

      <View style={styles.catWrap}>
        <FlatList
          data={tags}
          horizontal
          renderItem={renderTag}
          keyExtractor={(i) => i.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
          keyboardShouldPersistTaps="handled"
        />
      </View>

      <View style={styles.listWrap}>
        {loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={PURPLE} />
            <Text style={styles.loaderText}>Loading posts...</Text>
          </View>
        ) : (
          <FlatList
            data={filteredRecipes}
            keyExtractor={(i) => i.id.toString()}
            renderItem={({ item }) => (
              <RecipeCard
                recipe={item}
                userId={user?.email}
                onPress={() => navigation.navigate("RecipeDetails", { recipe: item })}
              />
            )}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            ListEmptyComponent={
              <View style={styles.empty}>
                <Ionicons name="restaurant-outline" size={34} color="#94A3B8" />
                <Text style={styles.emptyTitle}>No recipes found</Text>
                <Text style={styles.emptySub}>
                  Try changing filters or search keywords.
                </Text>
              </View>
            }
            contentContainerStyle={{ paddingBottom: 20, paddingTop: 8 }}
          />
        )}
      </View>

      <FilterModal
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        sortType={sortType}
        setSortType={setSortType}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        cuisine={cuisine}
        setCuisine={setCuisine}
        cuisineOptions={cuisineOptions}
      />

      <FullscreenImageModal
        visible={avatarModal}
        onClose={() => setAvatarModal(false)}
        source={avatarSource}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F1F5F9" },

  header: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  hi: { fontSize: 20, fontWeight: "900", color: "#0F172A" },
  sub: { marginTop: 2, color: "#64748B", fontSize: 13, fontWeight: "600" },

  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    overflow: "hidden",
  },
  avatarImg: { width: "100%", height: "100%" },

  searchRow: {
    marginHorizontal: 14,
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    zIndex: 5,
    elevation: 5,
  },
  searchBox: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 12,
    height: 54,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#EEF2F7",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: { flex: 1, color: "#0F172A", fontSize: 14, fontWeight: "600" },
  clearBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  filterIconBtn: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: PURPLE,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },

  catWrap: { paddingHorizontal: 14, marginTop: 10 },
  categoryList: { paddingVertical: 8 },

  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#EDEBFF",
    borderRadius: 999,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  chipActive: { backgroundColor: PURPLE, borderColor: PURPLE },
  chipText: { color: "#334155", fontWeight: "700", fontSize: 13 },
  chipTextActive: { color: "#fff" },

  listWrap: { flex: 1, paddingHorizontal: 14, marginTop: 6 },

  loaderWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loaderText: { color: "#64748B", fontWeight: "600" },

  empty: {
    marginTop: 70,
    alignItems: "center",
    paddingHorizontal: 20,
    gap: 6,
  },
  emptyTitle: { fontSize: 16, fontWeight: "900", color: "#0F172A" },
  emptySub: { marginTop: 4, color: "#64748B", textAlign: "center" },

});
