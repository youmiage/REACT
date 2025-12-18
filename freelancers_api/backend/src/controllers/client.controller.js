//backend/src/controllers/client.controller.js
const db = require('../config/db.config');
const { Op } = require('sequelize');
const Client = db.Client;
const Project = db.Project;
const Invoice = db.Invoice; 

// Pagination par défaut
const DEFAULT_LIMIT = 10;

// 1. Créer un Client (POST /api/clients) 
exports.create = async (req, res) => {
    const userId = req.user.id; // Récupéré par le authMiddleware
    const { name, type, contact_name, contact_email, contact_phone, billing_address, notes } = req.body;

    // TODO: Ajouter la validation des champs obligatoires (e.g., 'name')

    try {
        const newClient = await Client.create({
            user_id: userId,
            name,
            type,
            contact_name,
            contact_email,
            contact_phone,
            billing_address,
            notes,
             
        });

        res.status(201).send(newClient);
    } catch (error) {
        res.status(500).send({ message: "Erreur lors de la création du client." });
    }
};

// 2. Lister les Clients (GET /api/clients) [cite: 64, 128]
exports.findAll = async (req, res) => {
    const userId = req.user.id;
    console.log("User ID:", userId); // <-- Vérifie ici
    
    // Pagination 
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || DEFAULT_LIMIT;
    const offset = (page - 1) * limit;

    // Filtre et recherche 
    const search = req.query.search; // Recherche par nom
    const type = req.query.type; // Filtre par type

    let whereCondition = { user_id: userId, is_archived: false };

    if (search) {
        whereCondition.name = { [Op.like]: `%${search}%` };
    }
    if (type) {
        whereCondition.type = type;
    }

    try {
        const clients = await Client.findAndCountAll({
            where: whereCondition,
            limit: limit,
            offset: offset,
            order: [['name', 'ASC']],
            attributes: { exclude: ['user_id', 'updated_at'] }
        });

        const totalPages = Math.ceil(clients.count / limit);

        res.status(200).send({
            totalItems: clients.count,
            totalPages: totalPages,
            currentPage: page,
            clients: clients.rows,
        });
    } catch (error) {
        res.status(500).send({ message: "Erreur lors de la récupération des clients." });
    }
};

// 3. Lire un Client par ID (GET /api/clients/:id) [cite: 55, 65]
exports.findOne = async (req, res) => {
    const userId = req.user.id;
    const clientId = req.params.id;

    try {
        const client = await Client.findOne({
            where: { id: clientId, user_id: userId },
            attributes: { exclude: ['user_id'] }
        });

        if (!client) {
            return res.status(404).send({ message: "Client non trouvé ou accès non autorisé." });
        }

        // Compléter la fiche client (Vue client) [cite: 65, 66, 67]
        const projects = await Project.findAll({ where: { client_id: clientId, user_id: userId } });
        const invoices = await Invoice.findAll({ where: { client_id: clientId, user_id: userId } });
       

        res.status(200).send({
            client,
            projects: projects.map(p => ({ id: p.id, name: p.name, status: p.status })), // informations légères
            invoices: invoices.map(i => ({ id: i.id, number: i.number, status: i.status, total_ttc: i.total_ttc })),
        });
    } catch (error) {
        res.status(500).send({ message: "Erreur lors de la récupération du client." });
    }
};

// 4. Mettre à jour un Client (PUT /api/clients/:id) 
exports.update = async (req, res) => {
    const userId = req.user.id;
    const clientId = req.params.id;
    

    try {
        const [numAffectedRows, affectedRows] = await Client.update(req.body, {
            where: { id: clientId, user_id: userId },
            returning: true, 
        });

        if (numAffectedRows === 0) {
            return res.status(404).send({ message: "Client non trouvé ou accès non autorisé." });
        }
        
        
        const updatedClient = await Client.findOne({ where: { id: clientId } });

        res.status(200).send(updatedClient);
    } catch (error) {
        res.status(500).send({ message: "Erreur lors de la mise à jour du client." });
    }
};

// 5. Supprimer un Client (DELETE /api/clients/:id) - Soft Delete [cite: 56]
exports.delete = async (req, res) => {
    const userId = req.user.id;
    const clientId = req.params.id;

    try {
        // Soft delete: On marque le client comme archivé
        const numAffectedRows = await Client.update(
            { is_archived: true },
            { where: { id: clientId, user_id: userId, is_archived: false } }
        );

        if (numAffectedRows[0] === 0) {
            return res.status(404).send({ 
                message: "Client non trouvé, déjà supprimé ou accès non autorisé." 
            });
        }

        res.status(200).send({ message: "Client archivé (soft delete) avec succès." });
    } catch (error) {
        res.status(500).send({ message: "Erreur lors de la suppression du client." });
    }
};