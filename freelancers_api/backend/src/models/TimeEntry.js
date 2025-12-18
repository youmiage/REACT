module.exports = (sequelize, DataTypes) => {
    const TimeEntry = sequelize.define('TimeEntry', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        project_id: { // À quel projet ce temps est-il lié ?
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        task_id: { // À quelle tâche ce temps est-il lié ? (optionnel, mais fortement recommandé)
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        client_id: { // Dénormalisation pour faciliter les requêtes de facturation
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        description: { // Description de l'activité
            type: DataTypes.STRING,
            allowNull: true,
        },
        start_time: {
            type: DataTypes.DATE, // Horodatage précis du début (date et heure)
            allowNull: false,
        },
        end_time: {
            type: DataTypes.DATE, // Horodatage précis de la fin (date et heure)
            allowNull: true, // Peut être nul si le timer est toujours actif
        },
        duration_minutes: { // Calculé à la fin (ou périodiquement)
            type: DataTypes.INTEGER, // Stocké en minutes pour des calculs faciles
            allowNull: true,
        },
        is_billed: { // Le temps a-t-il été inclus dans une facture ?
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        invoice_id: { // Clé étrangère vers la facture si facturé
            type: DataTypes.INTEGER,
            allowNull: true,
        }
    }, {
        tableName: 'timeentry',
         freezeTableName: true,  // 
      timestamps: true,
    });

    TimeEntry.associate = (models) => {
        TimeEntry.belongsTo(models.User, { foreignKey: 'user_id' });
        TimeEntry.belongsTo(models.Project, { foreignKey: 'project_id' });
        TimeEntry.belongsTo(models.Task, { foreignKey: 'task_id' });
        TimeEntry.belongsTo(models.Client, { foreignKey: 'client_id' });
        TimeEntry.belongsTo(models.Invoice, { foreignKey: 'invoice_id' });
    };

    return TimeEntry;
};