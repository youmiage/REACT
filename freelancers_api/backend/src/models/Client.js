//backend/src/models/client.js
module.exports = (sequelize, DataTypes) => {
    const Client = sequelize.define('Client', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: { // Clé étrangère vers l'utilisateur (le freelance)
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        name: { // Nom du client
            type: DataTypes.STRING,
            allowNull: false,
        },
        type: { // Type (entreprise / particulier) [cite: 59]
            type: DataTypes.ENUM('Entreprise', 'Particulier'),
            defaultValue: 'Entreprise',
        },
        contact_name: DataTypes.STRING, // Contact principal (nom) 
        contact_email: DataTypes.STRING, // Contact principal (email) 
        contact_phone: DataTypes.STRING, // Contact principal (téléphone) 
        billing_address: DataTypes.STRING, // Adresse de facturation 
        notes: DataTypes.TEXT, // Notes internes 
        is_archived: { // Utilisé pour le "soft delete" 
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
        // created_at et updated_at sont gérés par défaut
    }, {
        tableName: 'Client',
    });

    Client.associate = (models) => {
        // Un client appartient à un seul utilisateur
        Client.belongsTo(models.User, { foreignKey: 'user_id' }); 
        // Un client peut avoir plusieurs projets [cite: 66]
        Client.hasMany(models.Project, { foreignKey: 'client_id' }); 
        // Un client peut avoir plusieurs factures [cite: 67]
        Client.hasMany(models.Invoice, { foreignKey: 'client_id' }); 
    };

    return Client;
};