import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

import { API_BASE_URL } from "../config/apiConfig";

const BASE_URL = API_BASE_URL;


export const fetchFavorites = createAsyncThunk(
  "favorites/fetch",
  async (userId) => {
    const res = await fetch(
      `${BASE_URL}/favorites?userId=${encodeURIComponent(userId)}`
    );
    return await res.json();
  }
);



export const addFavorite = createAsyncThunk(
  "favorites/add",
  async ({ userId, recipe }) => {
    const payload = {
      userId,
      recipeId: recipe.id,
      name: recipe.name,
      image: recipe.image,
      cuisine: recipe.cuisine,
      difficulty: recipe.difficulty,
      cookTimeMinutes: recipe.cookTimeMinutes,
      prepTimeMinutes: recipe.prepTimeMinutes,
      mealType: recipe.mealType,
      rating: recipe.rating,
      tags: recipe.tags,
      ingredients: recipe.ingredients || [],
      instructions: recipe.instructions || [],
    };

    const res = await fetch(`${BASE_URL}/favorites`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    return await res.json();
  }
);



export const removeFavorite = createAsyncThunk(
  "favorites/remove",
  async (favId) => {
    await fetch(`${BASE_URL}/favorites/${favId}`, {
      method: "DELETE",
    });
    return favId;
  }
);



const favoritesSlice = createSlice({
  name: "favorites",
  initialState: {
    items: [],
  },
  reducers: {
    clearFavorites: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(addFavorite.fulfilled, (state, action) => {
        
        const exists = state.items.find(
          (i) => i.recipeId === action.payload.recipeId
        );
        if (!exists) {
          state.items.push(action.payload);
        }
      })
      .addCase(removeFavorite.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (item) => item.id !== action.payload
        );
      });
  },
});

export const { clearFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer;
