// backend/src/controllers/timeEntry.controller.js

const db = require('../config/db.config');
const { Op } = require('sequelize');

const TimeEntry = db.TimeEntry;
const Project = db.Project;
const Task = db.Task;

/**
 * Trouver une entrée appartenant à un utilisateur
 */
const findUserEntry = (entryId, userId) => {
    return TimeEntry.findOne({
        where: {
            id: entryId,
            user_id: userId,
        },
    });
};

/**
 * 1. Démarrer un Timer
 * POST /api/time-entries/start
 */
exports.startTimer = async (req, res) => {
    const userId = req.user.id;
    const { project_id, task_id, description } = req.body;

    // Validation minimale
    if (!project_id) {
        return res.status(400).send({
            message: "L'ID du projet est requis pour démarrer le timer.",
        });
    }

    try {
        // Vérification du projet
        const project = await Project.findByPk(project_id, {
            where: { user_id: userId },
        });

        if (!project) {
            return res.status(404).send({
                message: "Projet non trouvé ou non autorisé.",
            });
        }

        // Vérifier s'il existe déjà un timer actif
        const activeEntry = await TimeEntry.findOne({
            where: {
                user_id: userId,
                end_time: null,
            },
        });

        if (activeEntry) {
            return res.status(409).send({
                message:
                    "Un timer est déjà actif. Veuillez l'arrêter avant d'en démarrer un nouveau.",
                activeEntry,
            });
        }

        const newEntry = await TimeEntry.create({
            user_id: userId,
            project_id: project.id,
            task_id: task_id || null,
            client_id: project.client_id,
            description: description || 'Tâche en cours...',
            start_time: new Date(),
            end_time: null,
            duration_minutes: null,
        });

        res.status(201).send(newEntry);
    } catch (error) {
        console.error('Erreur détaillée au démarrage du timer:', error);
        res.status(500).send({
            message: 'Erreur lors du démarrage du timer.',
        });
    }
};

/**
 * 2. Arrêter un Timer
 * PUT /api/time-entries/:id/stop
 */
exports.stopTimer = async (req, res) => {
    const userId = req.user.id;
    const entryId = req.params.id;

    try {
        const entry = await findUserEntry(entryId, userId);

        if (!entry || entry.end_time !== null) {
            return res.status(404).send({
                message: 'Entrée de temps non trouvée ou déjà terminée.',
            });
        }

        const endTime = new Date();
        const startTime = new Date(entry.start_time);

        const durationMs = endTime.getTime() - startTime.getTime();
        const durationMinutes =
            durationMs > 0
                ? Math.max(1, Math.ceil(durationMs / (1000 * 60)))
                : 0;

        await entry.update({
            end_time: endTime,
            duration_minutes: durationMinutes,
        });

        res.status(200).send(entry);
    } catch (error) {
        console.error("Erreur détaillée à l'arrêt du timer:", error);
        res.status(500).send({
            message: "Erreur lors de l'arrêt du timer.",
        });
    }
};

/**
 * 3. Créer une Entrée Manuelle
 * POST /api/time-entries
 */
exports.createManualEntry = async (req, res) => {
    const userId = req.user.id;
    const {
        project_id,
        task_id,
        description,
        start_time,
        duration_minutes,
    } = req.body;

    if (
        !project_id ||
        !start_time ||
        duration_minutes === undefined ||
        duration_minutes === null
    ) {
        return res.status(400).send({
            message:
                "Les champs project_id, start_time et duration_minutes sont requis.",
        });
    }

    try {
        const project = await Project.findByPk(project_id, {
            where: { user_id: userId },
        });

        if (!project) {
            return res.status(404).send({
                message: 'Projet non trouvé ou non autorisé.',
            });
        }

        const startTimeDate = new Date(start_time);
        const endTimeDate = new Date(
            startTimeDate.getTime() + duration_minutes * 60000
        );

        const newEntry = await TimeEntry.create({
            user_id: userId,
            project_id: project.id,
            task_id: task_id || null,
            client_id: project.client_id,
            description,
            start_time: startTimeDate,
            end_time: endTimeDate,
            duration_minutes,
        });

        res.status(201).send(newEntry);
    } catch (error) {
        console.error('Erreur détaillée à la création manuelle:', error);
        res.status(500).send({
            message:
                "Erreur lors de la création manuelle de l'entrée de temps.",
        });
    }
};

/**
 * 4. Lister les Entrées
 * GET /api/time-entries
 */
exports.findAll = async (req, res) => {
    const userId = req.user.id;
    const { start_date, end_date } = req.query;

    const whereCondition = { user_id: userId };

    if (start_date || end_date) {
        whereCondition.start_time = {};

        if (start_date) {
            whereCondition.start_time[Op.gte] = new Date(start_date);
        }

        if (end_date) {
            const endDateIncludingDay = new Date(end_date);
            endDateIncludingDay.setHours(23, 59, 59, 999);
            whereCondition.start_time[Op.lte] = endDateIncludingDay;
        }
    }

    try {
        const entries = await TimeEntry.findAll({
            where: whereCondition,
            order: [['start_time', 'DESC']],
            include: [
                {
                    model: Project,
                    attributes: ['id', 'name', 'billing_type', 'hourly_rate'],
                },
                { model: Task, attributes: ['id', 'title'] },
                { model: db.Client, attributes: ['id', 'name'] },
            ],
            attributes: { exclude: ['user_id', 'updated_at'] },
        });

        const totalDurationMinutes = entries.reduce(
            (total, entry) => total + (entry.duration_minutes || 0),
            0
        );

        res.status(200).send({
            totalDurationMinutes,
            entries,
        });
    } catch (error) {
        res.status(500).send({
            message: 'Erreur lors de la récupération des entrées de temps.',
        });
    }
};

/**
 * 5. Mettre à jour une Entrée
 * PUT /api/time-entries/:id
 */
exports.updateEntry = async (req, res) => {
    const userId = req.user.id;
    const entryId = req.params.id;

    const {
        start_time,
        end_time,
        duration_minutes,
        description,
        project_id,
        task_id,
    } = req.body;

    try {
        const entry = await findUserEntry(entryId, userId);

        if (!entry) {
            return res.status(404).send({
                message:
                    "Entrée de temps non trouvée ou accès non autorisé.",
            });
        }

        let newDurationMinutes = duration_minutes;
        let finalEndTime = end_time;

        const hasDuration =
            duration_minutes !== undefined &&
            duration_minutes !== null &&
            duration_minutes !== '';

        if (start_time && hasDuration && !end_time) {
            const start = new Date(start_time);
            const minutes = parseInt(duration_minutes, 10);

            if (isNaN(minutes) || minutes < 0) {
                return res.status(400).send({
                    message: 'La durée (minutes) est invalide.',
                });
            }

            finalEndTime = new Date(start.getTime() + minutes * 60000);
            newDurationMinutes = minutes;
        } else if (
            (start_time && end_time) ||
            (start_time && entry.end_time) ||
            (entry.start_time && end_time)
        ) {
            const start = new Date(start_time || entry.start_time);
            const end = new Date(end_time || entry.end_time);

            if (start > end) {
                return res.status(400).send({
                    message:
                        "L'heure de début ne peut pas être après l'heure de fin.",
                });
            }

            const durationMs = end.getTime() - start.getTime();
            newDurationMinutes =
                durationMs > 0
                    ? Math.max(1, Math.ceil(durationMs / (1000 * 60)))
                    : 0;

            finalEndTime = end;
        }

        await entry.update({
            start_time,
            end_time: finalEndTime,
            duration_minutes: newDurationMinutes,
            description,
            project_id,
            task_id,
        });

        res.status(200).send(entry);
    } catch (error) {
        console.error('Erreur détaillée à la mise à jour:', error);
        res.status(500).send({
            message:
                "Erreur lors de la mise à jour de l'entrée de temps.",
        });
    }
};

/**
 * 6. Supprimer une Entrée
 * DELETE /api/time-entries/:id
 */
exports.deleteEntry = async (req, res) => {
    const userId = req.user.id;
    const entryId = req.params.id;

    try {
        const numDeleted = await TimeEntry.destroy({
            where: {
                id: entryId,
                user_id: userId,
                is_billed: false,
            },
        });

        if (numDeleted === 0) {
            return res.status(404).send({
                message:
                    'Entrée non trouvée, non autorisée ou déjà facturée.',
            });
        }

        res.status(200).send({
            message: 'Entrée de temps supprimée avec succès.',
        });
    } catch (error) {
        console.error('Erreur détaillée à la suppression:', error);
        res.status(500).send({
            message: "Erreur lors de la suppression de l'entrée.",
        });
    }
};
