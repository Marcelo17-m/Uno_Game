const userModel = (sequelize, DataTypes) => {
    const User = sequelize.define(
        'User',
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            username: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
            },
            email: {
                type: DataTypes.STRING,
                allowNull: false,
                unique: true,
                validate: {
                    isEmail: true,
                },
            },
            password: {
                type: DataTypes.STRING,
                allowNull: false,
            },
        },
        {
            tableName: 'users',
            timestamps: true, //it could change to automatize the CreatedAt and UpdatedAt
            createdAt: 'createdAt',
            updatedAt: false,
        }
    );

    User.associate = (models) => {
        User.hasMany(models.Score, { foreignKey: 'playerId', as: 'scores' });
        User.hasMany(models.Game, { foreignKey: 'creatorId', as: 'createdGames' });
        User.hasMany(models.GamePlayer, { foreignKey: 'userId' });
        User.hasMany(models.Card, { foreignKey: 'ownerId', as: 'cardsInHand' });
        User.belongsToMany(models.Game, {
            through: models.GamePlayer,
            foreignKey: 'userId',
            otherKey: 'gameId',
            as: 'games',
        });
        User.hasMany(models.History, {foreignKey: 'playerId'})
    };
    
    return User;
};
//acceder a su base y modificarlo para que nunca devuelve el password
/*User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.password;
  return values;
};*/

export default userModel;