import { createSlice } from "@reduxjs/toolkit";

// 1️⃣ État initial
const initialState = {
  isAuth: false,
  email: null,
  userRole: "guest", // "guest", "editor" ou "admin"
};

// 2️⃣ Création du slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Action login
    login: (state, action) => {
      state.isAuth = true;
      state.email = action.payload.email;
      if (action.payload.role) {
        state.userRole = action.payload.role;
      }
    },

    // Action logout
    logout: (state) => {
      state.isAuth = false;
      state.email = null;
      state.userRole = "guest";
    },
  },
});

// 3️⃣ Export des actions et du reducer
export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
