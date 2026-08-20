const gameModel = (sequelize, DataTypes) => {
    const Game = sequelize.define(
        'Game',
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            name: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            rules: {
                type: DataTypes.STRING,
                allowNull: true,
            },
            creatorId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            state: {
                type: DataTypes.ENUM('waiting', 'in_progress', 'finished'),//añadir un abandonado
                allowNull: false,
                defaultValue: 'waiting',
            },
            currentPlayerId:{
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            direction: { //1 indicate right and -1 means left
                type: DataTypes.INTEGER,
                allowNull: false,
                defaultValue: 1,
            },
            currentColor: {
                type: DataTypes.STRING,
                allowNull: true,//it's null until the first wild card
            },
        },
        {
            tableName: 'games',
            timestamps: true, //it could change to automatize the CreatedAt and UpdatedAt
            createdAt: 'createdAt',
            updatedAt: false,
        }
    );

    Game.associate = (models) => {
        Game.belongsTo(models.User, { foreignKey: 'creatorId', as: 'creator' });
        Game.belongsTo(models.User, { foreignKey: 'currentPlayerId', as: 'currentPlayer' });
        Game.hasMany(models.Card, { foreignKey: 'gameId' });
        Game.hasMany(models.Score, { foreignKey: 'gameId' });
        Game.hasMany(models.GamePlayer, { foreignKey: 'gameId' });
        Game.belongsToMany(models.User, {
            through: models.GamePlayer,
            foreignKey: 'gameId',
            otherKey: 'userId',
            as: 'players',
        });
        Game.hasMany(models.History, {foreignKey: 'gameId'});
    };

    return Game;

};

export default gameModel;