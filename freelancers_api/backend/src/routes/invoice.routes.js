// backend/src/routes/invoice.routes.js
const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoice.controller'); 
const authMiddleware = require('../middlewares/auth.middleware');

router.use(authMiddleware);

// Route spécifique pour la génération de facture (qui utilise un processus POST)
router.post('/generate', invoiceController.generateInvoice); 

// Routes CRUD de base pour les factures
router.post('/', invoiceController.create); 
router.get('/', invoiceController.findAll);
router.get('/:id', invoiceController.findOne);
router.put('/:id', invoiceController.update);
router.put('/:id/status', invoiceController.updateStatus); 
router.delete('/:id', invoiceController.delete);

module.exports = router;