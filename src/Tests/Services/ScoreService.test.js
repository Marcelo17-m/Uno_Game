import scoreService from '../../Logic/Services/ScoreService.js';
import scoreRepository from '../../Data Access/Repositories/ScoreRepository.js';
import userRepository from '../../Data Access/Repositories/UserRepository.js';
import gameRepository from '../../Data Access/Repositories/GameRepository.js';
 
jest.mock('../../Data Access/Repositories/ScoreRepository.js');
jest.mock('../../Data Access/Repositories/UserRepository.js');
jest.mock('../../Data Access/Repositories/GameRepository.js');

describe('ScoreService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createScore', () => {
        test('creates the score when playerId and gameId are valid', async () => {
            userRepository.findById.mockResolvedValue({id:1});
            gameRepository.findById.mockResolvedValue({id:1});
            scoreRepository.create.mockResolvedValue({id: 1,score: 100});

            await expect(scoreService.createScore({playerId: 1, gameId: 1, score: 100}))
            .resolves.toEqual({id: 1, score: 100});
        });

        test('throws a 400 if the are any mandatory fields missing', async () => {
            await expect(scoreService.createScore({playerId: 1})).rejects.toMatchObject({statusCode: 400});
        });

        test('throws a 400 if the playerId is not valid', async () => {
            userRepository.findById.mockResolvedValue(null);

            await expect(scoreService.createScore({playerId: 999, gameId: 1, score: 10}))
            .rejects.toMatchObject({statusCode: 400});
        });

        test('throws a 400 if the gameId is not valid', async () => {
            userRepository.findById.mockResolvedValue({ id: 1 });
            gameRepository.findById.mockResolvedValue(null);

            await expect(scoreService.createScore({playerId: 1, gameId: 999, score: 10}))
            .rejects.toMatchObject({statusCode: 400});
        });
    });

    describe('getAllScores', () => {
        test('get all the scores', async () => {
            scoreRepository.findAll.mockResolvedValue([{id:1},{id:2}]);
            
            const result = await scoreService.getAllScores();
            
            expect(scoreRepository.findAll).toHaveBeenCalled();
            expect(result).toEqual([{id:1},{id:2}]);
        });
    });

    describe('getScoresByPlayer', ()=> {
        test('get the scores by the player', async () => {
            scoreRepository.findByPlayerId.mockResolvedValue([{id:1, playerId:1}]);
            
            const result = await scoreService.getScoresByPlayer(1);
            
            expect(scoreRepository.findByPlayerId).toHaveBeenCalledWith(1);
            expect(result).toEqual([{id:1, playerId: 1}]);
        });
    });

    describe('getScoreById', () => {
        test('retrieves the score when exists', async () => {
            scoreRepository.findById.mockResolvedValue({id:1});
            await expect(scoreService.getScoreById(1)).resolves.toEqual({id:1});
        });

        test('throws a 404 if it doesnt exists', async () => {
            scoreRepository.findById.mockResolvedValue(null);
            await expect(scoreService.getScoreById(999)).rejects.toMatchObject({statusCode: 404});
        });
    });

    describe('deleteScore', () => {
        test('deletes the score', async () => {
            scoreRepository.delete.mockResolvedValue(true);
            await expect(scoreService.deleteScore(1)).resolves.toEqual(true);
        });

        test('throws a 404 if the score doesnt exists', async () => {
            scoreRepository.delete.mockResolvedValue(false);
            await expect(scoreService.deleteScore(999)).rejects.toMatchObject({statusCode: 404});
        });
    });

    describe('update the score', () => {
        test('update the score correctly', async ()=> {
            scoreRepository.update.mockResolvedValue({id:1, score: 100});
            await expect(scoreService.updateScore(1, {score: 100})).resolves.toEqual({id:1, score: 100});
        });

        test('updates a card that doesnt exists', async ()=>{
            scoreRepository.update.mockResolvedValue(null);
            await expect(scoreService.updateScore(999, {score: 100})).rejects.toMatchObject({statusCode: 404});
        });
    })
});