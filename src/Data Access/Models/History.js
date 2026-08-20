const historyModel = (sequelize, DataTypes) => {
    const History = sequelize.define(
        'History',
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            gameId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            playerId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            action: {
                type: DataTypes.STRING,
                allowNull: false,
            },
        },
        {
            tableName: 'histories',
            timestamps: true, //it could change to automatize the CreatedAt and UpdatedAt
            createdAt: 'createdAt',
            updatedAt: false,
        }
    );

    History.associate = (models) => {
        History.belongsTo(models.Game, {foreignKey: 'gameId'});
        History.belongsTo(models.User, {foreignKey: 'playerId', as: 'player'});
    };

    return History;
};

export default historyModel;