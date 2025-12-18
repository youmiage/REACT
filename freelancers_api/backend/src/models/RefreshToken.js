module.exports = (sequelize, DataTypes) => {
    const RefreshToken = sequelize.define('RefreshToken', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        token: {
            type: DataTypes.STRING(512), // Assurez-vous que la taille est suffisante pour un JWT long ou un token opaque
            unique: true,
            allowNull: false,
        },
        expires_at: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        revoked_at: { // Pour gérer le logout / invalidation
            type: DataTypes.DATE,
            allowNull: true,
        },
    }, {
        tableName: 'RefreshToken',
    });

    RefreshToken.associate = (models) => {
        RefreshToken.belongsTo(models.User, { foreignKey: 'user_id' });
    };

    return RefreshToken;
};