module.exports = {
    testEnvironment: 'node',

    transform: {
        '^.+\\.js$': 'babel-jest',
    },

    testMatch: ['**/Tests/**/*.test.js'],

    clearMocks: true,

    collectCoverageFrom: [
        'src/Logic/Services/**/*.js',
        'src/Data Access/Repositories/**/*.js',
        'src/Presentation/Controllers/**/*.js',
    ],
};
