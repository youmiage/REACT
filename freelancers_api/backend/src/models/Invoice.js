module.exports = (sequelize, DataTypes) => {
    const Invoice = sequelize.define('Invoice', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: { // Freelance émetteur
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        client_id: { // Client destinataire
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        invoice_number: { // Numérotation unique (e.g., INV-2024-001)
            type: DataTypes.STRING,
            unique: true,
            allowNull: false,
        },
        issue_date: DataTypes.DATEONLY, // Date d'émission
        due_date: DataTypes.DATEONLY, // Date d'échéance (paiement)
        status: { // Brouillon, Envoyée, Payée, Retardée
            type: DataTypes.ENUM('Draft', 'Sent', 'Paid', 'Overdue'),
            defaultValue: 'Draft',
        },
        currency: DataTypes.STRING, // Devise de la facture (héritée de l'utilisateur)
        
        // Totaux
        total_ht: { // Total Hors Taxes
            type: DataTypes.DECIMAL(10, 2),
            defaultValue: 0.00,
        },
        total_tva: { // Total TVA (si applicable)
            type: DataTypes.DECIMAL(10, 2),
            defaultValue: 0.00,
        },
        total_ttc: { // Total Toutes Taxes Comprises
            type: DataTypes.DECIMAL(10, 2),
            defaultValue: 0.00,
        },
        notes: DataTypes.TEXT, // Conditions de paiement ou notes
    }, {
        tableName: 'Invoice',
    });

    Invoice.associate = (models) => {
        Invoice.belongsTo(models.User, { foreignKey: 'user_id' });
        Invoice.belongsTo(models.Client, { foreignKey: 'client_id' });
        // Une facture a plusieurs lignes (items)
        Invoice.hasMany(models.InvoiceItem, { foreignKey: 'invoice_id', onDelete: 'CASCADE' });
        // Une facture est liée à plusieurs entrées de temps (si facturation horaire)
        Invoice.hasMany(models.TimeEntry, { foreignKey: 'invoice_id' });
    };

    return Invoice;
};