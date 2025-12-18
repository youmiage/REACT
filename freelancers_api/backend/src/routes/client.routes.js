//backend/src/routes/client.routes.js
const express = require('express');
const router = express.Router();
const clientController = require('../controllers/client.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Appliquer le middleware d'authentification à toutes les routes clients
router.use(authMiddleware);

// 8.2. Clients: GET, GET/:id, POST, PUT/:id, DELETE/:id 
router.post('/', clientController.create); // Créer un client
router.get('/', clientController.findAll); // Lister les clients (avec pagination/filtres)
router.get('/:id', clientController.findOne); // Lire un client par ID
router.put('/:id', clientController.update); // Mettre à jour un client
router.delete('/:id', clientController.delete); // Supprimer (soft delete) un client

module.exports = router;