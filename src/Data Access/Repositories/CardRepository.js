import { Card } from '../Models/index.js';

class CardRepository {
    async create(data) {
        return Card.create(data);
    }

    async bulkCreate(cardsData) {
        return Card.bulkCreate(cardsData);
    }

    async findAll() {
        return Card.findAll();
    }

    async findById(id){
        return Card.findByPk(id);
    }

    async findByGameId(gameId) {
        return Card.findAll({ where: { gameId } });
    }
    
    async findPlayerHand(gameId, userId) {
        return Card.findAll({
            where: {
                gameId,
                ownerId: userId,
                location: 'hand'
            }
        });
    }

    async findNextInDeck(gameId, limit = 1) {
        return Card.findAll({
            where: {
                gameId,
                location: 'deck'
            },
            order: [['id', 'ASC']],
            limit,
        });
    }

    //la carta superior de la pila o sea la ultima jugada
    async findTopDiscard(gameId){
        return Card.findOne({
            where: {gameId, location: 'discard'},
            order: [['playedAt', 'DESC']],
        })
    }

    async update(id, data) {
        const card = await Card.findByPk(id);
        if(!card){
            return null;
        }
        return card.update(data);
    }

    async delete(id) {
        const card = await Card.findByPk(id);
        if(!card){
            return null;
        }
        await card.destroy();
        return true;
    }

    async findDiscardPile(gameId) {
        return Card.findAll({
            where: { gameId, location: 'discard' },
            order: [['playedAt', 'DESC']],
        });
    }
}

export default new CardRepository();