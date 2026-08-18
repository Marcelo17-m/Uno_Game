const cardModel = (sequelize, DataTypes) => {
    const Card = sequelize.define(
        'Card',
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            color: {
                type: DataTypes.ENUM('red', 'yellow', 'green', 'blue'),
                allowNull: true,
            },
            type: {
                type: DataTypes.ENUM('number', 'action', 'wild'),
                allowNull: false,
            },
            value: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            //añadir un type para manejar comodines
            gameId: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            location: {
                type: DataTypes.ENUM('deck', 'discard', 'hand'),
                allowNull: false,
                defaultValue: 'deck',
            },
            ownerId: {//it only has a value if the user it's going to use it
                type: DataTypes.INTEGER,
                allowNull: true,
            },
            playedAt: {
                type: DataTypes.DATE,
                allowNull: true,
            }
        },
        {
            tableName: 'cards',
            timestamps: true, //it could change to automatize the CreatedAt and UpdatedAt
            createdAt: 'createdAt',
            updatedAt: false,
        }
    );

    Card.associate = (models) => {
        Card.belongsTo(models.Game, {foreignKey: 'gameId'});
        Card.belongsTo(models.User, {foreignKey: 'ownerId', as: 'owner'});
    };

    return Card;
};

export default cardModel;