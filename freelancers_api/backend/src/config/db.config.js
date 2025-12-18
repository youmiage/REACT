// src/config/db.config.js

const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

// 1. Initialisation de la connexion à la base de données (Sequelize)
// On utilise les variables d'environnement

dotenv.config(); 

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        logging: false, // Désactiver le logging SQL pour la clarté
    }
);

// 2. Déclaration et Initialisation de l'objet de configuration
const db = {};

// Attacher les constructeurs/instances à l'objet db
db.Sequelize = Sequelize;
db.sequelize = sequelize;

// 3. Importation des Modèles (Doit se faire APRÈS l'initialisation de 'db' et 'sequelize')


// Modèles principaux
db.User = require('../models/User')(sequelize, Sequelize);
db.RefreshToken = require('../models/RefreshToken')(sequelize, Sequelize);
db.Client = require('../models/Client')(sequelize, Sequelize); 
db.Project = require('../models/Project')(sequelize, Sequelize); 

// Modèles de suivi de temps et facturation
db.Task = require('../models/Task')(sequelize, Sequelize);
db.TimeEntry = require('../models/TimeEntry')(sequelize, Sequelize);
db.Invoice = require('../models/Invoice')(sequelize, Sequelize); 
db.InvoiceItem = require('../models/InvoiceItem')(sequelize, Sequelize); 

// 4. Exécuter les Associations/Relations

Object.keys(db).forEach(modelName => {
    if (db[modelName].associate) {
        // La fonction associate(db) est appelée, et 'db' contient tous les modèles.
        db[modelName].associate(db);
    }
});



module.exports = db;