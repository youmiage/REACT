//backend/src/controllers/invoice.controllers.js
const db = require('../config/db.config');
const { Op } = require('sequelize');
const invoiceService = require('../services/invoice.service');

const Invoice = db.Invoice;
const InvoiceItem = db.InvoiceItem;
const User = db.User;
const Client = db.Client;
const Project = db.Project;

/**
 * Utilitaire : retrouver une facture appartenant à l'utilisateur
 */
const findUserInvoice = (invoiceId, userId) => {
    return Invoice.findOne({
        where: { id: invoiceId, user_id: userId },
    });
};

/**
 * 1. Générer une facture
 * POST /api/invoices/generate
 */
exports.generateInvoice = async (req, res) => {
    const userId = req.user.id;

    // Données du formulaire
    const {
        client_id,
        project_id,
        start_date,
        end_date,
        notes,
        invoice_date,
        due_days,
    } = req.body;

    // Validation minimale
    if (!client_id) {
        return res.status(400).send({
            message: "L'ID du client est requis.",
        });
    }

    try {
        // Vérifier le client
        const client = await Client.findOne({
            where: { id: client_id, user_id: userId },
        });

        if (!client) {
            return res.status(404).send({
                message: "Client non trouvé ou non autorisé.",
            });
        }

        // -----------------------------
        // 1. Génération des lignes
        // -----------------------------
        let invoiceItems = [];
        let timeEntriesToBill = [];
        let generationReason = null;
        let totalHT = 0;
        let totalTVA = 0;

        /**
         * Cas 1 : facturation au temps (projet + période)
         */
        if (project_id) {
            const project = await Project.findOne({
                where: { id: project_id, user_id: userId, client_id },
            });

            if (!project) {
                return res.status(404).send({
                    message: 'Projet non trouvé ou non autorisé.',
                });
            }

            if (project.billing_type === 'Fixed Fee') {
                if (!project.fixed_amount) {
                    return res.status(400).send({
                        message:
                            'Projet non forfaitaire ou montant fixe manquant.',
                    });
                }

                const { total_ht } = invoiceService.calculateItemTotals(
                    parseFloat(project.fixed_amount),
                    1,
                    0
                );

                invoiceItems.push({
                    description: `Forfait projet : ${project.name}`,
                    unit_price: parseFloat(project.fixed_amount),
                    quantity: 1,
                    tax_rate: 0.0,
                    total_ht,
                });
            } else if (project.billing_type === 'Hourly/Daily Rate') {
                if (!start_date || !end_date) {
                    return res.status(400).send({
                        message:
                            "Veuillez définir une période (start_date et end_date) pour la facturation au temps.",
                    });
                }

                const result =
                    await invoiceService.generateItemsFromTimeEntries(
                        userId,
                        project_id,
                        start_date,
                        end_date
                    );

                invoiceItems = result.items;
                timeEntriesToBill = result.timeEntriesToBill;
                generationReason = result.reason || null;
            } else {
                return res.status(400).send({
                    message: 'Type de facturation du projet non supporté.',
                });
            }
        } else if (start_date && end_date) {
            const result =
                await invoiceService.generateItemsFromClientTimeEntries(
                    userId,
                    client_id,
                    start_date,
                    end_date
                );

            invoiceItems = result.items;
            timeEntriesToBill = result.timeEntriesToBill;
            generationReason = result.reason || null;
        }

        /**
         * Aucun critère valide
         */
        else {
            return res.status(400).send({
                message:
                    "Veuillez sélectionner un projet ou définir une période.",
            });
        }

        if (invoiceItems.length === 0) {
            const reason =
                generationReason ||
                'Raison inconnue: vérifiez la période, is_billed=false, duration_minutes>0, billing_type, hourly_rate.';

            console.log('[INVOICE] Aucun élément facturable', {
                userId,
                client_id,
                project_id,
                start_date,
                end_date,
                reason,
            });

            return res.status(400).send({
                message:
                    "Aucun élément facturable trouvé pour ces critères.",
                reason,
            });
        }

        // -----------------------------
        // 2. Calcul des totaux
        // -----------------------------
        invoiceItems.forEach((item) => {
            totalHT += item.total_ht;
            // totalTVA += item.total_ht * item.tax_rate;
        });

        totalHT = parseFloat(totalHT.toFixed(2));
        totalTVA = parseFloat(totalTVA.toFixed(2));
        const totalTTC = totalHT + totalTVA;

        // -----------------------------
        // 3. Dates facture
        // -----------------------------
        const issueDate = new Date(invoice_date);
        const dueDate = new Date(
            issueDate.getTime() +
                (parseInt(due_days) || 30) * 24 * 60 * 60 * 1000
        );

        // -----------------------------
        // 4. Création facture
        // -----------------------------
        const invoiceNumber =
            await invoiceService.generateInvoiceNumber(userId);

        const user = await User.findByPk(userId);

        const newInvoice = await Invoice.create({
            user_id: userId,
            client_id,
            invoice_number: invoiceNumber,
            issue_date: issueDate.toISOString().split('T')[0],
            due_date: dueDate.toISOString().split('T')[0],
            currency: user.currency || 'EUR',
            total_ht: totalHT,
            total_tva: totalTVA,
            total_ttc: totalTTC,
            notes,
            status: 'Draft',
        });

        // -----------------------------
        // 5. Création des lignes
        // -----------------------------
        const itemsWithInvoiceId = invoiceItems.map((item) => ({
            ...item,
            invoice_id: newInvoice.id,
        }));

        await InvoiceItem.bulkCreate(itemsWithInvoiceId);

        // -----------------------------
        // 6. Marquer le temps facturé
        // -----------------------------
        if (timeEntriesToBill.length > 0) {
            const timeEntryIds = timeEntriesToBill.map((e) => e.id);

            await db.TimeEntry.update(
                {
                    is_billed: true,
                    invoice_id: newInvoice.id,
                },
                {
                    where: {
                        id: { [Op.in]: timeEntryIds },
                    },
                }
            );
        }

        // Pour affichage frontend
        newInvoice.dataValues.Client = client;

        res.status(201).send(newInvoice);
    } catch (error) {
        console.error(
            "Erreur lors de la génération de la facture:",
            error
        );
        res.status(500).send({
            message: "Erreur lors de la génération de la facture.",
            error: error.message,
        });
    }
};

/**
 * 2. Lister les factures
 * GET /api/invoices
 */
exports.findAll = async (req, res) => {
    const userId = req.user.id;
    const { status, client_id, search } = req.query;

    let whereCondition = { user_id: userId };

    if (status) whereCondition.status = status;
    if (client_id) whereCondition.client_id = client_id;
    if (search) {
        whereCondition.invoice_number = {
            [Op.like]: `%${search}%`,
        };
    }

    try {
        const invoices = await Invoice.findAll({
            where: whereCondition,
            order: [['issue_date', 'DESC']],
            include: [
                { model: Client, attributes: ['id', 'name'] },
            ],
        });

        res.status(200).send(invoices);
    } catch (error) {
        res.status(500).send({
            message: "Erreur lors de la récupération des factures.",
        });
    }
};

/**
 * 3. Lire une facture
 * GET /api/invoices/:id
 */
exports.findOne = async (req, res) => {
    const userId = req.user.id;
    const invoiceId = req.params.id;

    try {
        const invoice = await Invoice.findOne({
            where: { id: invoiceId, user_id: userId },
            include: [
                { model: Client },
                { model: InvoiceItem },
                {
                    model: User,
                    attributes: [
                        'first_name',
                        'last_name',
                        'company_name',
                        'address',
                        'tax_id',
                        'currency',
                    ],
                },
            ],
        });

        if (!invoice) {
            return res.status(404).send({
                message:
                    "Facture non trouvée ou accès non autorisé.",
            });
        }

        res.status(200).send(invoice);
    } catch (error) {
        res.status(500).send({
            message: "Erreur lors de la récupération de la facture.",
        });
    }
};

/**
 * 4. Mettre à jour le statut
 * PUT /api/invoices/:id/status
 */
exports.updateStatus = async (req, res) => {
    const userId = req.user.id;
    const invoiceId = req.params.id;
    const { status } = req.body;

    if (!['Draft', 'Sent', 'Paid', 'Overdue'].includes(status)) {
        return res.status(400).send({
            message: "Statut de facture invalide.",
        });
    }

    try {
        const [affectedRows] = await Invoice.update(
            { status },
            { where: { id: invoiceId, user_id: userId } }
        );

        if (affectedRows === 0) {
            return res.status(404).send({
                message:
                    "Facture non trouvée ou accès non autorisé.",
            });
        }

        res.status(200).send({
            message: `Statut mis à jour à ${status}.`,
        });
    } catch (error) {
        res.status(500).send({
            message:
                "Erreur lors de la mise à jour du statut.",
        });
    }
};

/**
 * 5. Supprimer une facture (Draft uniquement)
 * DELETE /api/invoices/:id
 */
exports.delete = async (req, res) => {
    const userId = req.user.id;
    const invoiceId = req.params.id;

    try {
        const deleted = await Invoice.destroy({
            where: {
                id: invoiceId,
                user_id: userId,
                status: 'Draft',
            },
        });

        if (!deleted) {
            return res.status(404).send({
                message:
                    "Facture non supprimable ou non trouvée.",
            });
        }

        await db.TimeEntry.update(
            { is_billed: false, invoice_id: null },
            {
                where: {
                    invoice_id: invoiceId,
                    user_id: userId,
                },
            }
        );

        res.status(200).send({
            message:
                "Facture brouillon supprimée avec succès.",
        });
    } catch (error) {
        res.status(500).send({
            message:
                "Erreur lors de la suppression de la facture.",
        });
    }
};

/**
 * 6. Créer une facture manuellement (POST /api/invoices)
 */
exports.create = async (req, res) => {
    
    res.status(501).send({
        message: "La création manuelle de facture n'est pas encore implémentée. Utilisez /generate.",
    });
};

/**
 * 7. Mettre à jour une facture (PUT /api/invoices/:id)
 */
exports.update = async (req, res) => {
    const userId = req.user.id;
    const invoiceId = req.params.id;
    const updateData = req.body;

    try {
        const [affectedRows] = await Invoice.update(
            updateData,
            { where: { id: invoiceId, user_id: userId, status: 'Draft' } }
        );

        if (affectedRows === 0) {
            return res.status(404).send({
                message: "Facture non trouvée, non autorisée ou ne peut être mise à jour (seul le statut 'Draft' peut être modifié).",
            });
        }

        res.status(200).send({
            message: "Facture mise à jour avec succès.",
        });
    } catch (error) {
        res.status(500).send({
            message: "Erreur lors de la mise à jour de la facture.",
        });
    }
};
