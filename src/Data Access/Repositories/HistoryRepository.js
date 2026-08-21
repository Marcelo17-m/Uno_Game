import { History, User } from '../Models/index.js';

class HistoryRepository {
    async create(data) {
        return History.create(data);
    }

    async findByGameId(gameId) {
        return History.findAll({
            where: {gameId},
            order: [['createdAt', 'ASC']],
            include: [{model:User, as:'player', attributes:['id', 'username']}],
        });
    }
}

export default new HistoryRepository();