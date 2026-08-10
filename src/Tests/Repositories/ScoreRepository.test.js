import scoreRepository from '../../Data Access/Repositories/ScoreRepository.js';
import gameRepository from '../../Data Access/Repositories/GameRepository.js';
import userRepository from '../../Data Access/Repositories/UserRepository.js';
import models from '../../Data Access/Models/index.js';

describe('ScoreRepository (end-to-end)',()=>{
    let game;
    let player;

    beforeAll(async()=>{
        await models.sequelize.sync();
    });

    beforeEach(async()=>{
        player = await userRepository.create({username:'alice',email:'a@a.com', password:'x'});
        const creator = await userRepository.create({username:'creator', email:'c@c.com', password:'x'});
        game = await gameRepository.create({name:'Partida A',creatorId:creator.id, state:'finished'});
    });

    afterEach(async()=>{
        await models.Score.destroy({where:{}, truncate:true});
        await models.Game.destroy({where:{}, truncate:true});
        await models.User.destroy({where:{}, truncate:true});
    });

    it('create() inserts a real score related to a game and a user', async()=>{
        const score = await scoreRepository.create({playerId:player.id, gameId:game.id, score:100});
        expect(score.id).toBeDefined();
        expect(score.playerId).toBe(player.id);
        expect(score.score).toBe(100);
    });

    it('findByPlayerId() returns the user of that user',async()=>{
        const otherPlayer = await userRepository.create({username:'bob', email:'b@b.com', password:'x'});
        await scoreRepository.create({playerId:player.id, gameId:game.id, score:100 });
        await scoreRepository.create({playerId:otherPlayer.id, gameId:game.id, score:50});
        const scores = await scoreRepository.findByPlayerId(player.id);
        expect(scores).toHaveLength(1);
        expect(scores[0].score).toBe(100);
    });

    it('update() modifies an existent score',async()=>{
        const created = await scoreRepository.create({playerId:player.id, gameId:game.id, score:100});
        const updated = await scoreRepository.update(created.id, { score: 150 });
        expect(updated.score).toBe(150);
    });

    it('delete() eliminates an existent score', async()=>{
        const created = await scoreRepository.create({playerId:player.id, gameId:game.id, score: 100});
        expect(await scoreRepository.delete(created.id)).toBe(true);
        expect(await scoreRepository.findById(created.id)).toBeNull();
    });
});