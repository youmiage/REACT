module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define('User', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        email: {
            type: DataTypes.STRING,
            unique: true,
            allowNull: false,
        },
        password_hash: { // Stocker le hash du mot de passe 
            type: DataTypes.STRING,
            allowNull: false,
        },
        first_name: DataTypes.STRING,
        last_name: DataTypes.STRING,
        currency: { // Devise par défaut (EUR, MAD, USD...) 
            type: DataTypes.STRING,
            defaultValue: 'EUR',
        },
        company_name: DataTypes.STRING,
        address: DataTypes.STRING,
        tax_id: DataTypes.STRING, // SIRET/ICE, TVA
        // created_at et updated_at sont gérés par défaut par Sequelize
    }, {
        tableName: 'User',
    });

    // Association (sera complétée plus tard)
    User.associate = (models) => {
        // Un utilisateur a plusieurs clients
        User.hasMany(models.Client, { foreignKey: 'user_id' });
        // Un utilisateur a plusieurs projets
        User.hasMany(models.Project, { foreignKey: 'user_id' });
        // ... autres associations (TimeEntry, Invoice, Note)
    };

    return User;
};