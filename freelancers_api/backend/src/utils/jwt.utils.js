const jwt = require('jsonwebtoken');

/**
 * Générer un Access Token
 */
exports.generateAccessToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
        },
        process.env.JWT_ACCESS_SECRET,
        {
            expiresIn: process.env.JWT_ACCESS_EXPIRES,
        }
    );
};

/**
 * Générer un Refresh Token
 */
exports.generateRefreshToken = (payload) => {
    return jwt.sign(
        payload,
        process.env.JWT_REFRESH_SECRET,
        {
            expiresIn: process.env.JWT_REFRESH_EXPIRES,
        }
    );
};

/**
 * Vérifier un Access Token
 */
exports.verifyAccessToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    } catch (error) {
        return null;
    }
};

/**
 * Vérifier un Refresh Token
 */
exports.verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
        return null;
    }
};

/**
 * Fonction utilitaire (wrapper)
 * Permet de vérifier un token avec un secret fourni ou par défaut
 */
exports.verifyToken = (token, secret) => {
    try {
        return jwt.verify(
            token,
            secret || process.env.JWT_ACCESS_SECRET
        );
    } catch (error) {
        return null;
    }
};
