import { GamePlayer, User } from '../Models/index.js';

class GamePlayerRepository {
    async create(data){
        return GamePlayer.create(data);
    }

    //it brings all the users
    async findByGameId(gameId) {
        return GamePlayer.findAll({ where: { gameId }, order: [['turnOrder', 'ASC']],
        include: [{model: User, attributes: ['id', 'username']}], });
    }

    async findByGameAndUser(gameId, userId) {
        return GamePlayer.findOne({where:{gameId, userId}})
    }

    async update(id, data){
        const gamePlayer = await GamePlayer.findByPk(id);
        if(!gamePlayer) return null;
        return gamePlayer.update(data);
    }

    async delete(id){
        const gamePlayer = await GamePlayer.findByPk(id);
        if (!gamePlayer) return null;
        await gamePlayer.destroy();
        return true;
    }
}
export default new GamePlayerRepository();