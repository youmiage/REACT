const express = require('express');
const router = express.Router();
const timeEntryController = require('../controllers/timeEntry.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Appliquer le middleware d'authentification à toutes les routes ci-dessous
router.use(authMiddleware);

// Routes Time Tracking
router.get('/', timeEntryController.findAll); // Lister les entrées (avec filtres de période)

// 1. Manuelle (CRUD)
router.post('/', timeEntryController.createManualEntry); // Création manuelle (avec durée)
router.put('/:id', timeEntryController.updateEntry); // Mise à jour
router.delete('/:id', timeEntryController.deleteEntry); // Suppression

// 2. Timer
router.post('/start', timeEntryController.startTimer); // Démarrer un nouveau timer
router.put('/:id/stop', timeEntryController.stopTimer); // Arrêter le timer

module.exports = router;