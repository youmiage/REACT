//frontend/src/contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { setAuthTokens, clearAuthTokens, getAccessToken, getUser } from '../utils/auth.utils';
import apiClient from '../api/apiClient';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(!!getAccessToken());
    const [user, setUser] = useState(getUser());
    const [isLoading, setIsLoading] = useState(true); // Pour charger l'état initial

    // Vérifie et récupère les données utilisateur au chargement de l'application
    useEffect(() => {
        const initializeAuth = async () => {
            const token = getAccessToken();
            if (token) {
                try {
                    // Tente de récupérer les infos /me pour s'assurer que le token est valide
                    const response = await apiClient.get('/auth/me');
                    setUser(response.data);
                    setIsAuthenticated(true);
                } catch (error) {
                    // Si /me échoue (même après le refresh), déconnecter
                    console.error("Token expiré ou invalide après le rafraîchissement.");
                    clearAuthTokens();
                    setIsAuthenticated(false);
                    setUser(null);
                }
            }
            setIsLoading(false);
        };
        initializeAuth();
    }, []);

    // Fonction de connexion
    const login = async (email, password) => {
        const response = await apiClient.post('/auth/login', { email, password });
        const { accessToken, refreshToken, user: userData } = response.data;
        
        setAuthTokens(accessToken, refreshToken, userData);
        setIsAuthenticated(true);
        setUser(userData);
        return userData;
    };
    
    // Fonction d'enregistrement (peut rediriger vers login ensuite)
    const register = async (data) => {
        const response = await apiClient.post('/auth/register', data);
        return response.data; // Ne connecte pas automatiquement après l'enregistrement
    };

    // Fonction de déconnexion
    const logout = async () => {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
            try {
                // Tenter d'invalider le token côté serveur (pour la sécurité)
                await apiClient.post('/auth/logout', { refreshToken });
            } catch (e) {
                console.warn("Échec de l'invalidation du Refresh Token côté serveur. Déconnexion locale forcée.");
            }
        }
        clearAuthTokens();
        setIsAuthenticated(false);
        setUser(null);
    };

    const value = {
        isAuthenticated,
        user,
        isLoading,
        login,
        register,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};