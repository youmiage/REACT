//src/password/utils/password.utils.js
const bcrypt = require('bcryptjs');

const saltRounds = 10;

/** Hash le mot de passe utilisateur. */
const hashPassword = async (password) => {
    return bcrypt.hash(password, saltRounds);
};

/** Compare le mot de passe saisi avec le hash stocké. */
const comparePassword = async (password, hash) => {
    return bcrypt.compare(password, hash);
};

module.exports = { hashPassword, comparePassword };