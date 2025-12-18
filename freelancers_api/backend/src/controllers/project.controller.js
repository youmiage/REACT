//backend/src/controllers/project.controller.js
const db = require('../config/db.config');
const { Op } = require('sequelize');
const Project = db.Project;
const Client = db.Client;
const Task = db.Task; // Pour la vue projet
const TimeEntry = db.TimeEntry; // Pour la vue projet

const DEFAULT_LIMIT = 10;

// Utilitaire de vérification (s'assurer que le projet appartient à l'utilisateur)
const findUserProject = (projectId, userId) => {
    return Project.findOne({
        where: { id: projectId, user_id: userId },
    });
};

// 1. Créer un Projet (POST /api/projects) 
exports.create = async (req, res) => {
    const userId = req.user.id;
    
    const { name, client_id, billing_type, hourly_rate, fixed_amount, start_date, end_date_estimated, description } = req.body;

    // 1. Vérifier si le client existe et appartient à l'utilisateur
    const client = await Client.findOne({ where: { id: client_id, user_id: userId, is_archived: false } });
    if (!client) {
        return res.status(404).send({ message: "Client non trouvé ou non autorisé." });
    }
    const parseNumeric = (value) => (value === '' || value === undefined ? null : value);
    // 2. Validation de la logique de facturation
    if (billing_type === 'Hourly/Daily Rate' && !hourly_rate) {
        return res.status(400).send({ message: "Le taux horaire est requis pour la facturation horaire/journalière." });
    }
    if (billing_type === 'Fixed Fee' && !fixed_amount) {
        return res.status(400).send({ message: "Le montant forfaitaire est requis pour la facturation forfaitaire." });
    }
    const safeHourlyRate = parseNumeric(hourly_rate);
    const safeFixedAmount = parseNumeric(fixed_amount);

    try {
        
        const newProject = await Project.create({
            user_id: userId,
            client_id,
            name,
            description,
            billing_type,
            hourly_rate: safeHourlyRate,      
            fixed_amount: safeFixedAmount,
            start_date,
            end_date_estimated,
            status: 'Active',
        });
          

        res.status(201).send(newProject);
    } catch (error) {
        console.error("Erreur détaillée lors de la création du projet (Sequelize) :", error);
        res.status(500).send({ message: "Erreur lors de la création du projet." });
    }
};

// 2. Lister les Projets (GET /api/projects) 
exports.findAll = async (req, res) => {
    const userId = req.user.id;
    
    // Filtres
    const client_id = req.query.client_id; // Filtrer par client 
    const status = req.query.status;     // Filtrer par statut
    const search = req.query.search;
    
    // Pagination (comme pour les clients)
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || DEFAULT_LIMIT;
    const offset = (page - 1) * limit;

    let whereCondition = { user_id: userId };

    if (client_id) {
        whereCondition.client_id = client_id;
    }
    if (status) {
        whereCondition.status = status;
    }
    if (search) {
        whereCondition.name = { [Op.like]: `%${search}%` };
    }

    try {
        const projects = await Project.findAndCountAll({
            where: whereCondition,
            limit: limit,
            offset: offset,
            order: [['start_date', 'DESC']],
            include: [{ model: Client, attributes: ['id', 'name'] }], 
            attributes: { exclude: ['user_id', 'updated_at'] }
        });

        const totalPages = Math.ceil(projects.count / limit);

        res.status(200).send({
            totalItems: projects.count,
            totalPages: totalPages,
            currentPage: page,
            projects: projects.rows,
        });
    } catch (error) {
        res.status(500).send({ message: "Erreur lors de la récupération des projets." });
    }
};

// 3. Vue Projet (GET /api/projects/:id) [cite: 85]
exports.findOne = async (req, res) => {
    const userId = req.user.id;
    const projectId = req.params.id;

    try {
        const project = await findUserProject(projectId, userId);

        if (!project) {
            return res.status(404).send({ message: "Projet non trouvé ou accès non autorisé." });
        }

        // Récupérer les informations liées (Liste des tâches et temps total)
        const tasks = await Task.findAll({ where: { project_id: projectId }, attributes: ['id', 'title', 'status', 'due_date'] }); // Liste des tâches [cite: 86]
        
        // Calculer le temps total passé (simplifié, l'agrégation serait dans le service en V2)
        const totalTime = await TimeEntry.sum('duration_minutes', { 
            where: { project_id: projectId } 
        });

        res.status(200).send({
            project,
            tasks,
            total_time_minutes: totalTime || 0, // Temps total passé 
           
        });
    } catch (error) {
        res.status(500).send({ message: "Erreur lors de la récupération du projet." });
    }
};

// 4. Mettre à jour un Projet (PUT /api/projects/:id) [cite: 83]
exports.update = async (req, res) => {
    const userId = req.user.id;
    const projectId = req.params.id;
    const updateData = req.body;

    try {
        const project = await findUserProject(projectId, userId);

        if (!project) {
            return res.status(404).send({ message: "Projet non trouvé ou accès non autorisé." });
        }

        // On peut ajouter ici une validation si l'utilisateur change de client_id

        await project.update(updateData);
        
        res.status(200).send(project);
    } catch (error) {
        res.status(500).send({ message: "Erreur lors de la mise à jour du projet." });
    }
};

// 5. Supprimer un Projet (DELETE /api/projects/:id) [cite: 83]
exports.delete = async (req, res) => {
    const userId = req.user.id;
    const projectId = req.params.id;

    try {
        const project = await findUserProject(projectId, userId);

        if (!project) {
            return res.status(404).send({ message: "Projet non trouvé ou accès non autorisé." });
        }
        
       
        await project.destroy(); 

        res.status(200).send({ message: "Projet supprimé avec succès." });
    } catch (error) {
        res.status(500).send({ message: "Erreur lors de la suppression du projet." });
    }
};