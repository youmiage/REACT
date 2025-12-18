//backend/src/models/Projects.js
module.exports = (sequelize, DataTypes) => {
    const Project = sequelize.define('Project', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: { // Le freelance propriétaire du projet
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        client_id: { // Le client pour qui est réalisé le projet
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        description: DataTypes.TEXT,
        billing_type: { // Type de facturation: TJM/taux horaire ou Forfait
            type: DataTypes.ENUM('Hourly/Daily Rate', 'Fixed Fee'),
            allowNull: false,
        },
        hourly_rate: { // TJM/taux horaire (ex: 50€/h) [cite: 77]
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        fixed_amount: { // Forfait (montant fixe de projet) [cite: 78]
            type: DataTypes.DECIMAL(10, 2),
            allowNull: true,
        },
        status: { // actif / en pause / terminé [cite: 79]
            type: DataTypes.ENUM('Active', 'Paused', 'Completed'),
            defaultValue: 'Active',
        },
        start_date: DataTypes.DATEONLY,
        end_date_estimated: DataTypes.DATEONLY, // Date estimée de fin [cite: 80]
    }, {
        tableName: 'project',
        freezeTableName: true,  // 👈 TRÈS IMPORTANT
            timestamps: true, 
    });

    Project.associate = (models) => {
        // Un projet appartient à un utilisateur et un client 
        Project.belongsTo(models.User, { foreignKey: 'user_id' });
        Project.belongsTo(models.Client, { foreignKey: 'client_id' });
        
        // Un projet a plusieurs tâches
        Project.hasMany(models.Task, { foreignKey: 'project_id' }); 
        // Un projet a plusieurs entrées de temps
        Project.hasMany(models.TimeEntry, { foreignKey: 'project_id' });
    };

    return Project;
};