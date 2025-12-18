// 1️⃣ Import de configureStore
import { configureStore } from "@reduxjs/toolkit";

// 2️⃣ Import du reducer d’authentification
import authReducer from "./features/auth/authSlice";

// 3️⃣ Création du store Redux
export const store = configureStore({
  reducer: {
    auth: authReducer, // état auth géré par authSlice
  },
});
