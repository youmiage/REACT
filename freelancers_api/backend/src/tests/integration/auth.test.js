// src/tests/integration/auth.test.js
const request = require('supertest');
const app = require('../../../app'); // Import de l'application Express
const db = require('../../config/db.config'); // Sequelize

describe('Auth Integration Tests', () => {
    let accessToken = '';
    let refreshToken = '';
    const userData = {
        email: 'test@example.com',
        password: 'password123',
        first_name: 'Test',
        last_name: 'User'
    };

    // Nettoyage avant / après tests
    beforeAll(async () => {
        await db.sequelize.sync({ force: true }); // Réinitialise la DB
    });

    afterAll(async () => {
        await db.sequelize.close();
    });

    // Test inscription
    test('POST /api/auth/register should create a new user', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send(userData)
            .expect(201);

        expect(response.body).toHaveProperty(
            'message',
            'Utilisateur créé avec succès. Veuillez vous connecter.'
        );
        expect(response.body.user.email).toBe(userData.email);
    });

    // Test connexion
    test('POST /api/auth/login should log in the user and return tokens', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({ email: userData.email, password: userData.password })
            .expect(200);

        expect(response.body).toHaveProperty('accessToken');
        expect(response.body).toHaveProperty('refreshToken');
        expect(response.body.user.email).toBe(userData.email);

        accessToken = response.body.accessToken;
        refreshToken = response.body.refreshToken;
    });

    // Test profil utilisateur
    test('GET /api/auth/me should return user data with valid token', async () => {
        const response = await request(app)
            .get('/api/auth/me')
            .set('Authorization', `Bearer ${accessToken}`)
            .expect(200);

        expect(response.body.email).toBe(userData.email);
    });

    // Test profil sans token
    test('GET /api/auth/me should return 401 without token', async () => {
        await request(app)
            .get('/api/auth/me')
            .expect(401);
    });

    // Test refresh token
    test('POST /api/auth/refresh should return new tokens using the refresh token', async () => {
        const response = await request(app)
            .post('/api/auth/refresh')
            .send({ refreshToken })
            .expect(200);

        expect(response.body).toHaveProperty('accessToken');
        expect(response.body).toHaveProperty('refreshToken');
        expect(response.body.accessToken).not.toBe(accessToken); // Nouveau token
    });

    // Test déconnexion
    test('POST /api/auth/logout should invalidate the refresh token', async () => {
        const response = await request(app)
            .post('/api/auth/logout')
            .send({ refreshToken })
            .expect(200);

        expect(response.body).toHaveProperty('message', 'Déconnexion réussie.');
    });
});
