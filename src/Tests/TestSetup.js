process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret_for_jest_only';
 
jest.mock('../Data Access/database.js', () => {
    const { Sequelize } = require('sequelize');
    return { __esModule: true, default: new Sequelize('sqlite::memory:', { logging: false }) };
});