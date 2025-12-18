//backend/src/models/Task.js
module.exports = (sequelize, DataTypes) => {
    const Task = sequelize.define('Task', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: { // Pour l'accès direct via le dashboard
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        project_id: { // Tâche liée à un projet
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        description: DataTypes.TEXT,
        status: { // To Do, In Progress, Review, Done (similaire à Kanban)
            type: DataTypes.ENUM('To Do', 'In Progress', 'Review', 'Done'),
            defaultValue: 'To Do',
        },
        priority: { // Basse, Normale, Haute
            type: DataTypes.ENUM('Low', 'Normal', 'High'),
            defaultValue: 'Normal',
        },
        due_date: DataTypes.DATEONLY, // Date limite
        estimated_hours: DataTypes.DECIMAL(10, 2), // Estimation du temps
        is_archived: {
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
    }, {
        tableName: 'Task',
    });

    Task.associate = (models) => {
        Task.belongsTo(models.User, { foreignKey: 'user_id' });
        Task.belongsTo(models.Project, { foreignKey: 'project_id' });
        // Une tâche peut avoir plusieurs enregistrements de temps (TimeEntry)
        Task.hasMany(models.TimeEntry, { foreignKey: 'task_id' });
    };

    return Task;
};