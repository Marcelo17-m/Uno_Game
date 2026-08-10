import cardRepository from '../../Data Access/Repositories/CardRepository.js';
import gameRepository from '../../Data Access/Repositories/GameRepository.js';
import userRepository from '../../Data Access/Repositories/UserRepository.js';
import models from '../../Data Access/Models/index.js';

describe('CardRepository', ()=>{
    let game;

    beforeAll(async ()=>{
        await models.sequelize.sync();
    });

    beforeEach(async ()=>{
        const creator = await userRepository.create({ username:'creator',email:'c@c.com',password:'x'});
        game = await gameRepository.create({ name:'Partida A',creatorId: creator.id, state:'waiting' });
    });

    afterEach(async ()=>{
        await models.Card.destroy({where:{},truncate:true});
        await models.Game.destroy({where:{},truncate:true});
        await models.User.destroy({where:{},truncate:true});
    });

    it('creates inserts a real card related to his game', async ()=>{
        const card = await cardRepository.create({ color:'blue',value:'3',gameId:game.id});
        expect(card.id).toBeDefined();
        expect(card.gameId).toBe(game.id);
        expect(card.location).toBe('deck');
    });

    it('findByGameId() returns only the cards of that game', async()=>{
        await cardRepository.create({ color:'blue',value: '3',gameId:game.id});
        await cardRepository.create({ color:'red',value: '7', gameId:game.id});
        expect(await cardRepository.findByGameId(game.id)).toHaveLength(2);
    });

    it('findTopDiscard() returns the last discarded card not the first one', async()=>{
        await cardRepository.create({
            color:'blue', value:'3',gameId:game.id,location:'discard',playedAt: new Date('2026-01-01'),
        });
        await cardRepository.create({
            color: 'red',value:'7', gameId: game.id,location:'discard',playedAt:new Date('2026-01-02'),
        });
        const top = await cardRepository.findTopDiscard(game.id);
        expect(top.color).toBe('red');
        expect(top.value).toBe('7');
    });

    it('findTopDiscard() returns full if there are no discarded cards', async()=>{
        await cardRepository.create({color:'blue',value: '3',gameId:game.id, location:'deck'});
        expect(await cardRepository.findTopDiscard(game.id)).toBeNull();
    });

    it('update() modifies and existent card', async()=>{
        const created = await cardRepository.create({color: 'blue',value:'3',gameId:game.id});
        const updated = await cardRepository.update(created.id, {location:'hand'});
        expect(updated.location).toBe('hand');
    });

    it('delete() eliminates and existent card and returns true', async()=>{
        const created = await cardRepository.create({color:'blue',value:'3',gameId:game.id});
        expect(await cardRepository.delete(created.id)).toBe(true);
        expect(await cardRepository.findById(created.id)).toBeNull();
    });
});