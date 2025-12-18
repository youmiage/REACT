//backend/src/routes/project.routes.js
const express = require('express');
const router = express.Router();
const projectController = require('../controllers/project.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Appliquer le middleware d'authentification
router.use(authMiddleware);

// Projects: GET, GET/:id, POST, PUT/:id, DELETE/:id
router.post('/', projectController.create); // Créer un projet
router.get('/', projectController.findAll); // Lister les projets (avec pagination/filtres)
router.get('/:id', projectController.findOne); // Lire un projet par ID (Vue projet)
router.put('/:id', projectController.update); // Mettre à jour un projet
router.delete('/:id', projectController.delete); // Supprimer un projet

module.exports = router;