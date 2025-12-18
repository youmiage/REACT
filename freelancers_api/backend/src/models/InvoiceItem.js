module.exports = (sequelize, DataTypes) => {
    const InvoiceItem = sequelize.define('InvoiceItem', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        invoice_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        description: { // Description de la prestation (ex: Temps passé sur Projet X, Forfait Site Web)
            type: DataTypes.STRING,
            allowNull: false,
        },
        unit_price: { // Prix unitaire (taux horaire ou prix forfaitaire)
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
        quantity: { // Quantité (heures, jours, ou 1 pour forfait)
            type: DataTypes.DECIMAL(10, 2),
            defaultValue: 1.00,
        },
        tax_rate: { // Taux de TVA applicable (ex: 0, 0.20)
            type: DataTypes.DECIMAL(5, 2),
            defaultValue: 0.00,
        },
        total_ht: { // total_ht = unit_price * quantity
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
        },
    }, {
        tableName: 'InvoiceItem',
    });

    InvoiceItem.associate = (models) => {
        InvoiceItem.belongsTo(models.Invoice, { foreignKey: 'invoice_id' });
    };

    return InvoiceItem;
};