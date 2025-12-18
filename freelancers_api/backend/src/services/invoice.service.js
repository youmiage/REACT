// backend/src/services/invoice.service.js
const db = require('../config/db.config');
const { Op } = require('sequelize');

const Invoice = db.Invoice;
const TimeEntry = db.TimeEntry;

/* ======================================================
   1. Génération du numéro de facture
====================================================== */
const generateInvoiceNumber = async (userId) => {
    const year = new Date().getFullYear();

    const lastInvoice = await Invoice.findOne({
        where: {
            user_id: userId,
            invoice_number: { [Op.like]: `INV-${year}-%` }
        },
        order: [['invoice_number', 'DESC']],
        attributes: ['invoice_number']
    });

    let sequence = 1;
    if (lastInvoice) {
        const lastSeq = parseInt(lastInvoice.invoice_number.split('-')[2]);
        if (!isNaN(lastSeq)) sequence = lastSeq + 1;
    }

    return `INV-${year}-${String(sequence).padStart(3, '0')}`;
};

/* ======================================================
   2. Calcul des totaux d’une ligne
====================================================== */
const calculateItemTotals = (unitPrice, quantity, taxRate) => {
    const total_ht = unitPrice * quantity;
    const total_tva = total_ht * taxRate;

    return {
        total_ht: parseFloat(total_ht.toFixed(2)),
        total_tva: parseFloat(total_tva.toFixed(2)),
    };
};

/* ======================================================
   3. Génération des lignes depuis les TimeEntries
   ✅ FIX DÉFINITIF DES DATES / TIMEZONE
====================================================== */
const generateItemsFromTimeEntries = async (
    userId,
    projectId,
    startDate,
    endDate
) => {
    const project = await db.Project.findOne({
        where: { id: projectId, user_id: userId },
    });

    if (!project || project.billing_type !== 'Hourly/Daily Rate') {
        return {
            items: [],
            timeEntriesToBill: [],
            reason: "Projet non trouvé ou non facturable à l'heure/jour.",
        };
    }

    /* ======================================================
       ✅ NOUVELLE GESTION DES DATES (SANS UTC)
       
    ====================================================== */
    const startQuery = `${startDate}T00:00:00`;
    const endQuery = `${endDate}T23:59:59`;

    const startDateTime = new Date(startQuery);
    const endDateTime = new Date(endQuery);

    /* ======================================================
       LOGS DE DIAGNOSTIC
    ====================================================== */
    console.log('================ INVOICE SERVICE ================');
    console.log('[INVOICE] userId        :', userId);
    console.log('[INVOICE] projectId     :', projectId);
    console.log('[INVOICE] startQuery    :', startQuery);
    console.log('[INVOICE] endQuery      :', endQuery);
    console.log('=================================================');
    console.log('TABLE UTILISÉE PAR SEQUELIZE =>', TimeEntry.getTableName());

    /* ======================================================
       1. Recherche des entrées facturables
    ====================================================== */
    const timeEntriesToBill = await TimeEntry.findAll({
        

        where: {
            user_id: userId,
            project_id: projectId,
            is_billed: false,
            duration_minutes: { [Op.gt]: 0 },
            start_time: {
                [Op.gte]: startDateTime,
                [Op.lte]: endDateTime,
            }
        }
    });

    console.log(
        '[INVOICE] Nombre de TimeEntries trouvées :',
        timeEntriesToBill.length
    );

    if (timeEntriesToBill.length === 0) {
        console.log('[INVOICE] ❌ Aucune entrée facturable trouvée');
        return {
            items: [],
            timeEntriesToBill: [],
            reason: 'Aucune entrée de temps non facturée trouvée pour cette période/projet.',
        };
    }

    /* ======================================================
       2. Agrégation du temps
    ====================================================== */
    const totalMinutes = timeEntriesToBill.reduce(
        (sum, entry) => sum + entry.duration_minutes,
        0
    );

    const totalHours = parseFloat((totalMinutes / 60).toFixed(2));

    console.log('[INVOICE] Total minutes :', totalMinutes);
    console.log('[INVOICE] Total heures  :', totalHours);

    /* ======================================================
       3. Création de la ligne de facture
    ====================================================== */
    const unitPrice = parseFloat(project.hourly_rate);
    if (!unitPrice || isNaN(unitPrice)) {
        return {
            items: [],
            timeEntriesToBill: [],
            reason: "Taux horaire manquant ou invalide pour ce projet.",
        };
    }
    const { total_ht } = calculateItemTotals(unitPrice, totalHours, 0);

    const invoiceItems = [
        {
            description: `Prestation ${project.name} du ${startDate} au ${endDate} (${totalMinutes} min)`,
            unit_price: unitPrice,
            quantity: totalHours,
            tax_rate: 0.00,
            total_ht
        }
    ];

    console.log('[INVOICE] ✅ Ligne de facture générée');

    return { items: invoiceItems, timeEntriesToBill, reason: null };
};

const generateItemsFromClientTimeEntries = async (
    userId,
    clientId,
    startDate,
    endDate
) => {
    const projects = await db.Project.findAll({
        where: {
            user_id: userId,
            client_id: clientId,
            billing_type: 'Hourly/Daily Rate',
        },
        attributes: ['id', 'name', 'hourly_rate'],
    });

    console.log('================ INVOICE SERVICE (CLIENT) ================');
    console.log('[INVOICE] userId        :', userId);
    console.log('[INVOICE] clientId      :', clientId);
    console.log('[INVOICE] startDate     :', startDate);
    console.log('[INVOICE] endDate       :', endDate);
    console.log('==========================================================');

    if (!projects || projects.length === 0) {
        return {
            items: [],
            timeEntriesToBill: [],
            reason: "Aucun projet facturable au temps (Hourly/Daily Rate) pour ce client.",
        };
    }

    const startQuery = `${startDate}T00:00:00`;
    const endQuery = `${endDate}T23:59:59`;

    const startDateTime = new Date(startQuery);
    const endDateTime = new Date(endQuery);

    const projectIds = projects.map((p) => p.id);

    const timeEntriesToBill = await TimeEntry.findAll({
        where: {
            user_id: userId,
            project_id: { [Op.in]: projectIds },
            is_billed: false,
            duration_minutes: { [Op.gt]: 0 },
            start_time: {
                [Op.gte]: startDateTime,
                [Op.lte]: endDateTime,
            },
        },
        attributes: ['id', 'project_id', 'duration_minutes'],
    });

    if (!timeEntriesToBill || timeEntriesToBill.length === 0) {
        return {
            items: [],
            timeEntriesToBill: [],
            reason: 'Aucune entrée de temps non facturée trouvée pour cette période/client.',
        };
    }

    const minutesByProjectId = timeEntriesToBill.reduce((acc, entry) => {
        const pid = entry.project_id;
        const minutes = entry.duration_minutes || 0;
        acc[pid] = (acc[pid] || 0) + minutes;
        return acc;
    }, {});

    const projectById = projects.reduce((acc, p) => {
        acc[p.id] = p;
        return acc;
    }, {});

    const projectsMissingRate = [];

    const invoiceItems = Object.entries(minutesByProjectId)
        .map(([pidStr, totalMinutes]) => {
            const pid = parseInt(pidStr);
            const project = projectById[pid];

            if (!project) return null;
            const unitPrice = parseFloat(project.hourly_rate);
            if (!unitPrice || isNaN(unitPrice)) {
                projectsMissingRate.push(project.name);
                return null;
            }

            const totalHours = parseFloat((totalMinutes / 60).toFixed(2));
            const { total_ht } = calculateItemTotals(unitPrice, totalHours, 0);

            return {
                description: `Prestation ${project.name} du ${startDate} au ${endDate} (${totalMinutes} min)`,
                unit_price: unitPrice,
                quantity: totalHours,
                tax_rate: 0.0,
                total_ht,
            };
        })
        .filter(Boolean);

    if (invoiceItems.length === 0) {
        const reason = projectsMissingRate.length
            ? `Taux horaire manquant/invalide pour: ${projectsMissingRate.join(', ')}`
            : 'Aucun élément facturable généré (vérifiez les taux horaires).';

        return { items: [], timeEntriesToBill: [], reason };
    }

    console.log('[INVOICE] Nombre de TimeEntries trouvées (client) :', timeEntriesToBill.length);
    console.log('[INVOICE] Nombre de lignes générées (client)      :', invoiceItems.length);

    return { items: invoiceItems, timeEntriesToBill, reason: null };
};

module.exports = {
    generateInvoiceNumber,
    calculateItemTotals,
    generateItemsFromTimeEntries,
    generateItemsFromClientTimeEntries,
};
