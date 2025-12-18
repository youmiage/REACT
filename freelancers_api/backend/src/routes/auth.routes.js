// src/routes/auth.routes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Routes d'Authentification 
router.post('/register', authController.register); // Création de compte freelance 
router.post('/login', authController.login);
router.post('/refresh', authController.refreshToken);
router.post('/logout', authController.logout);

// Route protégée (nécessite un Access Token valide)
router.get('/me', authMiddleware, authController.getMe); 

module.exports = router;