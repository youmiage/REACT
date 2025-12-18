const express = require('express');
const router = express.Router();
const taskController = require('../controllers/task.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Appliquer le middleware d'authentification à toutes les routes
router.use(authMiddleware);

//  Tasks: CRUD + Changement de statut
router.post('/', taskController.create); // Créer une tâche
router.get('/', taskController.findAll); // Lister les tâches (avec filtres)
router.get('/:id', taskController.findOne); // Lire une tâche par ID (Vue détaillée)
router.put('/:id', taskController.update); // Mettre à jour une tâche
router.put('/:id/status', taskController.updateStatus); // Changer le statut (Kanban like)
router.delete('/:id', taskController.delete); // Supprimer (Soft delete) une tâche

module.exports = router;