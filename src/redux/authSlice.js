import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getUser, saveUser, logoutUser } from "../utils/storage";
import { LoginApi, SignupApi, UpdateUserApi } from "../services/api";

export const loadSession = createAsyncThunk("auth/loadSession", async () => {
  const saved = await getUser();
  return saved || null;
});

export const login = createAsyncThunk(
  "auth/login",
  async ({ email, password }) => {
    const user = await LoginApi(email, password);
    if (!user) throw new Error("Invalid email or password");

    const finalUser = {
      ...user,
      phone: user?.phone ?? "",
      address: user?.address ?? "",
      image: user?.image ?? null,
    };

    await saveUser(finalUser);
    return finalUser;
  }
);


export const signup = createAsyncThunk(
  "auth/signup",
  async ({ name, email, password, image }) => {
    const created = await SignupApi({ name, email, password, image });

    
    return {
      ...created,
      image: created?.image ?? image ?? null,
      phone: created?.phone ?? "",
      address: created?.address ?? "",
    };
  }
);

export const logout = createAsyncThunk("auth/logout", async () => {
  await logoutUser();
  return true;
});

export const updateLocalUser = createAsyncThunk(
  "auth/updateLocalUser",
  async (updatedUser) => {
    let serverUser = null;

    try {
      if (updatedUser?.id) {
        serverUser = await UpdateUserApi(updatedUser.id, {
          name: updatedUser.name,
          email: updatedUser.email,
          phone: updatedUser.phone,
          address: updatedUser.address,
          image: updatedUser.image,
        });
      }
    } catch (e) {
      serverUser = null;
    }

    const finalUser = {
      ...updatedUser,
      ...(serverUser || {}),
      phone: serverUser?.phone ?? updatedUser?.phone ?? "",
      address: serverUser?.address ?? updatedUser?.address ?? "",
      image: serverUser?.image ?? updatedUser?.image ?? null,
    };

    await saveUser(finalUser);
    return finalUser;
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    loading: true,
    authLoading: false,
    error: "",
  },
  reducers: {
    clearError(state) {
      state.error = "";
    },
  },
  extraReducers: (builder) => {
    builder
     
      .addCase(loadSession.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadSession.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(loadSession.rejected, (state) => {
        state.user = null;
        state.loading = false;
      })

     
      .addCase(login.pending, (state) => {
        state.authLoading = true;
        state.error = "";
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.authLoading = false;
      })
      .addCase(login.rejected, (state, action) => {
        state.authLoading = false;
        state.error = action.error.message || "Login failed";
      })
 
      .addCase(signup.pending, (state) => {
        state.authLoading = true;
        state.error = "";
      })
      .addCase(signup.fulfilled, (state) => {
        state.error = "";
        state.authLoading = false;
      })
      .addCase(signup.rejected, (state, action) => {
        state.authLoading = false;
        state.error = action.error.message || "Signup failed";
      })

    
      .addCase(logout.pending, (state) => {
        state.authLoading = true;
        state.error = "";
      })
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.authLoading = false;
      })
      .addCase(logout.rejected, (state, action) => {
        state.authLoading = false;
        state.error = action.error.message || "Logout failed";
      })

      
     
      .addCase(updateLocalUser.pending, (state) => {
        state.authLoading = true;
        state.error = "";
      })
      .addCase(updateLocalUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.authLoading = false;
      })
      .addCase(updateLocalUser.rejected, (state, action) => {
        state.authLoading = false;
        state.error = action.error.message || "Profile update failed";
      });
  },
});

export const { clearError } = authSlice.actions;
export const selectUser = (state) => state.auth.user;
export default authSlice.reducer;
