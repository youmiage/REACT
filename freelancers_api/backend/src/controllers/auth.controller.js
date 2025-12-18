//backend/src/controllers/auth.controller.js
const db = require('../config/db.config');
const { hashPassword, comparePassword } = require('../utils/password.utils');
const {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken,
    verifyAccessToken
} = require('../utils/jwt.utils');
const { Op } = require('sequelize');

const User = db.User;
const RefreshToken = db.RefreshToken;

/** Crée et stocke un Refresh Token unique */
const createAndStoreRefreshToken = async (userId) => {
    const refreshTokenValue = generateRefreshToken({ id: userId });

    const decoded = verifyRefreshToken(refreshTokenValue);
    if (!decoded) {
        throw new Error("Impossible de décoder le token fraîchement généré.");
    }

    await RefreshToken.destroy({
        where: {
            user_id: userId,
            revoked_at: null,
            //expires_at: { [Op.gt]: new Date() }
        }
    });

    await RefreshToken.create({
        user_id: userId,
        token: refreshTokenValue,
        expires_at: new Date(decoded.exp * 1000),
    });

    return refreshTokenValue;
};

/** Enregistrement */
exports.register = async (req, res) => {
    const { email, password, first_name, last_name, currency } = req.body;

    try {
        const password_hash = await hashPassword(password);

        const newUser = await User.create({
            email,
            password_hash,
            first_name,
            last_name,
            currency: currency || 'EUR'
        });

        res.status(201).send({
            message: "Utilisateur créé avec succès. Veuillez vous connecter.",
            user: {
                id: newUser.id,
                email: newUser.email
            }
        });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).send({ message: "Cet email est déjà utilisé." });
        }
        res.status(500).send({ message: "Erreur lors de la création du compte." });
    }
};

/** Connexion */
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(401).send({ message: "Email ou mot de passe incorrect." });
        }

        const isValidPassword = await comparePassword(password, user.password_hash);
        if (!isValidPassword) {
            return res.status(401).send({ message: "Email ou mot de passe incorrect." });
        }

        const accessToken = generateAccessToken(user);
        const refreshToken = await createAndStoreRefreshToken(user.id);

        res.status(200).send({
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email
            }
        });
    } catch (error) {
        console.error(
            "Erreur détaillée du serveur lors du Login (auth.controller.js) :",
            error
        );
        res.status(500).send({ message: "Erreur de connexion." });
    }
};

/** Rafraîchissement du token */
exports.refreshToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(403).send({ message: "Refresh Token manquant." });
        }

        const tokenData = verifyRefreshToken(refreshToken);
        if (!tokenData) {
            return res.status(403).send({ message: "Refresh Token invalide ou expiré." });
        }

        const storedToken = await RefreshToken.findOne({
            where: {
                token: refreshToken,
                revoked_at: null,
                expires_at: { [Op.gt]: new Date() }
            }
        });

        if (!storedToken) {
            return res.status(403).send({ message: "Refresh Token révoqué." });
        }

        const user = await User.findByPk(tokenData.id);
        if (!user) {
            return res.status(403).send({ message: "Utilisateur introuvable." });
        }

        //await storedToken.destroy();

        const newAccessToken = generateAccessToken(user);
        const newRefreshToken = await createAndStoreRefreshToken(user.id);

        res.status(200).send({
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        });

    } catch (error) {
        console.error(
            "Erreur serveur lors du rafraîchissement du token (auth.controller.js) :",
            error
        );

        res.status(500).send({
            message: "Erreur interne lors du rafraîchissement du token."
        });
    }
};


/** Déconnexion */
exports.logout = async (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return res.status(400).send({
            message: "Refresh Token manquant pour la déconnexion."
        });
    }

    try {
        await RefreshToken.update(
            { revoked_at: new Date() },
            { where: { token: refreshToken, revoked_at: null } }
        );

        res.status(200).send({ message: "Déconnexion réussie." });
    } catch (error) {
        res.status(500).send({ message: "Erreur lors de la déconnexion." });
    }
};

/** Profil utilisateur */
exports.getMe = async (req, res) => {
    const userId = req.user.id;

    try {
        const user = await User.findByPk(userId, {
            attributes: {
                exclude: ['password_hash', 'created_at', 'updated_at']
            }
        });

        if (!user) {
            return res.status(404).send({ message: "Utilisateur non trouvé." });
        }

        res.status(200).send(user);
    } catch (error) {
        res.status(500).send({
            message: "Erreur lors de la récupération du profil."
        });
    }
};

// --- ATTENTION : Toutes les fonctions JWT dupliquées DOIVENT ÊTRE SUPPRIMÉES ---
// --- Elles ont été déplacées dans jwt.utils.js ---
