const { verifyAccessToken } = require('../utils/jwt.utils');
const db = require('../config/db.config');

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token manquant" });
  }

  const token = authHeader.split(" ")[1];
  const decoded = verifyAccessToken(token);

  if (!decoded) {
    return res.status(403).json({ message: "Token invalide ou expiré" });
  }

  const user = await db.User.findByPk(decoded.id);
  if (!user) {
    return res.status(401).json({ message: "Utilisateur non trouvé" });
  }

  req.user = { id: user.id, email: user.email };
  next();
};

module.exports = authMiddleware;
