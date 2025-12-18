// backend/src/controllers/task.controller.js
const db = require('../config/db.config');
const { Op } = require('sequelize');
const Task = db.Task;
const Project = db.Project;

// Utilitaire de vérification : s'assurer que la tâche appartient à l'utilisateur
const findUserTask = (taskId, userId) => {
    return Task.findOne({
        where: { id: taskId, user_id: userId, is_archived: false },
    });
};

// 1. Créer une Tâche (POST /api/tasks)
exports.create = async (req, res) => {
    const userId = req.user.id;
    const { title, project_id, description, due_date, estimated_hours, priority, status } = req.body;

    // Vérifier si le projet existe et appartient à l'utilisateur
    const project = await Project.findOne({ where: { id: project_id, user_id: userId } });
    if (!project) {
        return res.status(404).send({ message: "Projet non trouvé ou non autorisé." });
    }

    try {
        const newTask = await Task.create({
            user_id: userId,
            project_id,
            title,
            description,
            due_date,
            estimated_hours,
            priority,
            status: status || 'To Do', 
        });

        res.status(201).send(newTask);
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Erreur lors de la création de la tâche." });
    }
};

// 2. Lister les Tâches (GET /api/tasks)
exports.findAll = async (req, res) => {
    const userId = req.user.id;

    const project_id = req.query.project_id;
    const status = req.query.status; // ne filtre que si statut valide
    const priority = req.query.priority;
    const search = req.query.search;
    const dueDateFilter = req.query.due_date_filter;

    let whereCondition = { user_id: userId, is_archived: false };

    if (project_id) whereCondition.project_id = project_id;
    if (['To Do', 'In Progress', 'Review', 'Done'].includes(status)) whereCondition.status = status;
    if (priority) whereCondition.priority = priority;
    if (search) whereCondition.title = { [Op.like]: `%${search}%` };

    if (dueDateFilter === 'today') {
        const today = new Date().toISOString().split('T')[0];
        whereCondition.due_date = today;
    }
    

    try {
        const tasks = await Task.findAll({
            where: whereCondition,
            order: [['due_date', 'ASC'], ['priority', 'DESC']],
            include: [
                { 
                    model: Project, 
                    attributes: ['id', 'name'],
                    include: [{
                        model: db.Client,
                        attributes: ['name']
                    }]
                }
            ]
        });

        res.status(200).send({ tasks }); 
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Erreur lors de la récupération des tâches." });
    }
};

// 3. Lire une Tâche par ID (GET /api/tasks/:id)
exports.findOne = async (req, res) => {
    const userId = req.user.id;
    const taskId = req.params.id;

    try {
        const task = await findUserTask(taskId, userId);

        if (!task) {
            return res.status(404).send({ message: "Tâche non trouvée ou accès non autorisé." });
        }

        const timeEntries = await db.TimeEntry.findAll({ 
            where: { task_id: taskId, user_id: userId },
            order: [['start_time', 'DESC']]
        });

        res.status(200).send({ task, timeEntries });
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Erreur lors de la récupération de la tâche." });
    }
};

// 4. Mettre à jour une Tâche (PUT /api/tasks/:id)
exports.update = async (req, res) => {
    const userId = req.user.id;
    const taskId = req.params.id;
    const updateData = req.body;

    try {
        const task = await findUserTask(taskId, userId);

        if (!task) {
            return res.status(404).send({ message: "Tâche non trouvée ou accès non autorisé." });
        }

        await task.update(updateData);
        res.status(200).send(task);
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Erreur lors de la mise à jour de la tâche." });
    }
};

// 5. Changer le statut d'une tâche (PUT /api/tasks/:id/status)
exports.updateStatus = async (req, res) => {
    const userId = req.user.id;
    const taskId = req.params.id;
    const { status } = req.body;

    if (!['To Do', 'In Progress', 'Review', 'Done'].includes(status)) {
         return res.status(400).send({ message: "Statut de tâche invalide." });
    }

    try {
        const [numAffectedRows] = await Task.update(
            { status },
            { where: { id: taskId, user_id: userId, is_archived: false } }
        );

        if (numAffectedRows === 0) {
            return res.status(404).send({ message: "Tâche non trouvée ou accès non autorisé." });
        }
        
        const updatedTask = await findUserTask(taskId, userId);
        res.status(200).send(updatedTask);
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Erreur lors de la mise à jour du statut." });
    }
};

// 6. Supprimer une Tâche (DELETE /api/tasks/:id)
exports.delete = async (req, res) => {
    const userId = req.user.id;
    const taskId = req.params.id;

    try {
        const numAffectedRows = await Task.update(
            { is_archived: true },
            { where: { id: taskId, user_id: userId, is_archived: false } }
        );

        if (numAffectedRows[0] === 0) {
            return res.status(404).send({ message: "Tâche non trouvée, déjà archivée ou accès non autorisé." });
        }

        res.status(200).send({ message: "Tâche archivée (soft delete) avec succès." });
    } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Erreur lors de la suppression de la tâche." });
    }
};
