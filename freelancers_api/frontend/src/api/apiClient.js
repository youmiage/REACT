//frontend/src/api/apiClient.js
import axios from 'axios';
import {
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
  clearAuthTokens,
} from '../utils/auth.utils';

// URL de base du Backend
const API_URL = 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache',
  },
});

/* ======================================================
   INTERCEPTEUR DE REQUÊTES
   - Ajoute le token
   - Désactive le cache (IMPORTANT)
====================================================== */
apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Force NO CACHE (évite 304 Not Modified)
    config.headers['Cache-Control'] = 'no-cache';
    config.headers['Pragma'] = 'no-cache';

    return config;
  },
  (error) => Promise.reject(error)
);

/* ======================================================
   INTERCEPTEUR DE RÉPONSES
   - Gère le refresh token proprement
====================================================== */
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Sécurité
    if (!error.response) {
      return Promise.reject(error);
    }

    const status = error.response.status;

    // 401 ou 403 → tentative de refresh
    if (
      (status === 401 || status === 403) &&
      originalRequest.url !== '/auth/refresh' &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        clearAuthTokens();
        return Promise.reject(error);
      }

      try {
        const refreshResponse = await axios.post(
          `${API_URL}/auth/refresh`,
          { refreshToken }
        );

        const {
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
        } = refreshResponse.data;

        setAuthTokens(newAccessToken, newRefreshToken);

        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        clearAuthTokens();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
