// backend/server.js
const app = require('./app');
const db = require('./src/config/db.config');

const PORT = process.env.PORT || 3000;

db.sequelize.sync({ alter: true })
  .then(() => {
    console.log("DB synchronisée ✅");
    app.listen(PORT, () => {
      console.log(`Serveur Backend démarré sur le port ${PORT}.`);
    });
  })
  .catch(err => {
    console.error("Erreur DB:", err.message);
  });
