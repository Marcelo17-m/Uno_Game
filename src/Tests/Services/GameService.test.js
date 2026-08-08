import gameService from '../../Logic/Services/GameService.js';
import gameRepository from '../../Data Access/Repositories/GameRepository.js';
import userRepository from '../../Data Access/Repositories/UserRepository.js';
import gamePlayerRepository from '../../Data Access/Repositories/GameplayerRepository.js';
import cardRepository from '../../Data Access/Repositories/CardRepository.js';
import scoreRepository from '../../Data Access/Repositories/ScoreRepository.js';
 
jest.mock('../../Data Access/Repositories/GameRepository.js');
jest.mock('../../Data Access/Repositories/UserRepository.js');
jest.mock('../../Data Access/Repositories/GameplayerRepository.js');
jest.mock('../../Data Access/Repositories/CardRepository.js');
jest.mock('../../Data Access/Repositories/ScoreRepository.js');

describe('GameService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createGame', () => {
        test('creates a game when the creator exists', async () => {
            userRepository.findById.mockResolvedValue({id:1, username:'mobi'});
            gameRepository.create.mockResolvedValue({id: 1, name: 'Test Game'});

            const result = await gameService.createGame({name: 'Test Game', rules: 'Standard', creatorId: 1});

            expect(gameRepository.create).toHaveBeenCalledWith({
                name: 'Test Game',
                rules: 'Standard',
                creatorId: 1,
                state: 'waiting',
            });
            expect(result).toEqual({id: 1, name: 'Test Game'});
        });

        test('throws 400 if there are mandatory fields missing', async () => {
            await expect(gameService.createGame({name: 'x'})).rejects.toMatchObject({
                statusCode: 400
            });
        });

        test('throws a 400 if the creatorId is not valid', async () => {
            userRepository.findById.mockResolvedValue(null);

            await expect(gameService.createGame({name: 'Test Game',creatorId: 999})).rejects.toMatchObject({
                statusCode: 400
            });
        });
    });

    describe('getAllGames', () => {
        test('get all the games available', async () => {
            gameRepository.findAll.mockResolvedValue([{id:1}, {id:2}]);

            const result = await gameService.getAllGames();

            expect(gameRepository.findAll).toHaveBeenCalled();
            expect(result).toEqual([{id:1}, {id:2}]);
        })
    })

    describe('getGameById', () => {
        test('retrieves the game when exists', async () => {
            gameRepository.findById.mockResolvedValue({id:1, name:'Test Game'});
            await expect(gameService.getGameById(1)).resolves.toEqual({id:1, name:'Test Game'});
        });

        test('throws a 404 if the game doesnt exists', async () => {
            gameRepository.findById.mockResolvedValue(null);
            await expect(gameService.getGameById(999)).rejects.toMatchObject({statusCode: 404});
        });
    });

    describe('updateGame', () => {
        test('updates the game when exists and the state is valid', async () => {
            gameRepository.update.mockResolvedValue({ id: 1, state: 'finished' });
 
            const result = await gameService.updateGame(1, { state: 'finished' });
 
            expect(result).toEqual({ id: 1, state: 'finished' });
        });

        test('throws a 400 if the state of update is not valid', async () => {
            await expect(gameService.updateGame(1, {state: 'invalidState'})).rejects.toMatchObject({
                statusCode: 400
            });
        });

        test('throws a 404 if the Game doesnt exist', async()=>{
            gameRepository.update.mockResolvedValue(null);
            await expect(gameService.updateGame(999, { state: 'finished' })).rejects.toMatchObject({
                statusCode: 404,
            });
        })
    });

    describe('deleteGame', () => {
        test('deletes the game', async () => {
            gameRepository.delete.mockResolvedValue(true);
            await expect(gameService.deleteGame(1)).resolves.toEqual(true);
        });

        test('throws a 404 if the game doesnt exists', async () => {
            gameRepository.delete.mockResolvedValue(false);
            await expect(gameService.deleteGame(999)).rejects.toMatchObject({statusCode: 404});
        });
    });

    describe('joinGame', () => {
        test('joins the player to the game when the game is waiting', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'waiting'});
            gamePlayerRepository.findByGameAndUser.mockResolvedValue(null);
            gamePlayerRepository.findByGameId.mockResolvedValue([]);
            gamePlayerRepository.create.mockResolvedValue({});

            const result = await gameService.joinGame({gameId: 1, userId: 2});

            expect(gamePlayerRepository.create).toHaveBeenCalledWith({gameId: 1, userId: 2, turnOrder: 0});
            expect(result).toEqual({message: 'User joined the game successfully'});
        });

        test('throws 404 if the game doesnt exists', async()=>{
            gameRepository.findById.mockResolvedValue(null);
            await expect(gameService.joinGame({gameId:999, userId:2})).rejects.toMatchObject({
                statusCode: 404
            });
        })

        test('throws a 400 if the game is not in waiting state', async () => {
            gameRepository.findById.mockResolvedValue({id:1, status:'in_progress'});

            await expect(gameService.joinGame({gameId: 1, userId: 2})).rejects.toMatchObject({
                statusCode: 400
            });
        });

        test('throws a 400 if the user is already in the game', async () => {
            gameRepository.findById.mockResolvedValue({ id: 1, state: 'waiting' });
            gamePlayerRepository.findByGameAndUser.mockResolvedValue({ id: 5 });
 
            await expect(gameService.joinGame({ gameId: 1, userId: 2 })).rejects.toMatchObject({ statusCode: 400 });
        });
    });

    describe('startGame', () => {
        test('starts the game when the creator asks for it and there are two or more players', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'waiting', creatorId: 1});
            gamePlayerRepository.findByGameId.mockResolvedValue([{userId: 1}, {userId: 2}]);
            gameRepository.update.mockResolvedValue({});

            const result = await gameService.startGame({gameId: 1, userId: 1});

            expect(gameRepository.update).toHaveBeenCalledWith(1, {state: 'in_progress', currentPlayerId: 1});

            expect(result).toEqual({message: 'Game started successfully'});
        });

        test('throws 404 if the game doesnt exists', async()=>{
            gameRepository.findById.mockResolvedValue(null);
            await expect(gameService.startGame({gameId:999, userId:2})).rejects.toMatchObject({
                statusCode: 404
            });
        })

        test('throws a 403 if the user starting the game is not the creator', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'waiting', creatorId: 1});

            await expect(gameService.startGame({gameId: 1, userId: 2})).rejects.toMatchObject({
                statusCode: 403
            });
        });

        test('throws 400 if the game is alredy started or finished', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'finished', creatorId: 1});

            await expect(gameService.startGame({gameId: 1, userId: 1})).rejects.toMatchObject({
                statusCode: 400
            });
        })

        test('throws a 400 if there are less than two players', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'waiting', creatorId: 1});
            gamePlayerRepository.findByGameId.mockResolvedValue([{userId: 1}]);

            await expect(gameService.startGame({gameId: 1, userId: 1})).rejects.toMatchObject({
                statusCode: 400
            });
        });
    });

    describe('leaveGame', () => {
        test('removes the player from the game', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'waiting', currentPlayerId: null});
            gamePlayerRepository.findByGameAndUser.mockResolvedValue({id: 7, userId: 2});
            gamePlayerRepository.delete.mockResolvedValue(true);

            const result = await gameService.leaveGame({gameId: 1, userId: 2});

            expect(gamePlayerRepository.delete).toHaveBeenCalledWith(7);
            expect(result).toEqual({message: 'User left the game successfully'});
        });

        test('throws 404 if the game doesnt exists', async()=>{
            gameRepository.findById.mockResolvedValue(null);
            await expect(gameService.leaveGame({gameId:999, userId:2})).rejects.toMatchObject({
                statusCode: 404
            });
        })

        test('throws a 400 if the user is not part of the game', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'waiting'});
            gamePlayerRepository.findByGameAndUser.mockResolvedValue(null);

            await expect(gameService.leaveGame({gameId: 1, userId: 2})).rejects.toMatchObject({
                statusCode: 400
            });
        });

        test('eliminates the player when it was not his turn', async()=>{
            gameRepository.findById.mockResolvedValue({id:1, state:'waiting', currentPlayerId:null});
            gamePlayerRepository.findByGameAndUser.mockResolvedValue({id:7, userId:2});
            gamePlayerRepository.delete.mockResolvedValue(true);

            const result = await gameService.leaveGame({gameId:1, userId:2});

            expect(gameRepository.update).not.toHaveBeenCalled();
            expect(gamePlayerRepository.delete).toHaveBeenCalledWith(7);
            expect(result).toEqual({message:'User left the game successfully'});
        });

        test('pass the turn to the next player when the one with the turn right now leaves and there are more player', async()=>{
            gameRepository.findById.mockResolvedValue({id:1, state: 'in_progress', currentPlayerId:2});
            gamePlayerRepository.findByGameAndUser.mockResolvedValue({id:7, userId:2});
            gamePlayerRepository.findByGameId.mockResolvedValue([
                {userId: 1},
                {userId: 2},
                {userId: 3},
            ]);
            gamePlayerRepository.delete.mockResolvedValue(true);

            const result = await gameService.leaveGame({gameId:1, userId:2});
            expect(gameRepository.update).toHaveBeenCalledWith(1, {currentPlayerId:3});
            expect(gamePlayerRepository.delete).toHaveBeenCalledWith(7);
            expect(result).toEqual({message: 'User left the game successfully'});
        });

        test('lefts the currentPlayerId with null when the player that leaves is the last one', async()=>{
            gameRepository.findById.mockResolvedValue({ id: 1, state: 'in_progress', currentPlayerId: 2 });
            gamePlayerRepository.findByGameAndUser.mockResolvedValue({ id: 7, userId: 2 });
            gamePlayerRepository.findByGameId.mockResolvedValue([{ userId: 2 }]);
            gamePlayerRepository.delete.mockResolvedValue(true);
 
            const result = await gameService.leaveGame({ gameId: 1, userId: 2 });
 
            expect(gameRepository.update).toHaveBeenCalledWith(1, { currentPlayerId: null });
            expect(result).toEqual({ message: 'User left the game successfully' });
        });
    });

    describe('endGame', () => {
        test('ends the game and passes the scores to the scoreRepository', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'in_progress', creatorId: 1});

            gamePlayerRepository.findByGameId.mockResolvedValue([
                {userId: 1, score:90}, {userId: 2, score:30}]);

            scoreRepository.create.mockResolvedValue({});
            gameRepository.update.mockResolvedValue({});

            const result = await gameService.endGame({gameId: 1, userId: 1});

            expect(scoreRepository.create).toHaveBeenCalledWith({playerId: 1, gameId: 1,  score: 90});
            expect(scoreRepository.create).toHaveBeenCalledWith({playerId: 2, gameId: 1,  score: 30});
            expect(gameRepository.update).toHaveBeenCalledWith(1, {state: 'finished'});
            expect(result).toEqual({message: 'Game ended successfully'});
        });

        test('throws 404 if the game doesnt exists', async()=>{
            gameRepository.findById.mockResolvedValue(null);
            await expect(gameService.endGame({gameId:999, userId:2})).rejects.toMatchObject({
                statusCode: 404
            });
        })

        test('throws a 403 if the user that finishes the game is not the creator', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'in_progress', creatorId: 1});

            await expect(gameService.endGame({gameId: 1, userId: 2})).rejects.toMatchObject({
                statusCode: 403
            });
        });

        test('throws a 400 if the game is not in progress', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'waiting', creatorId: 1});

            await expect(gameService.endGame({gameId: 1, userId: 1})).rejects.toMatchObject({
                statusCode: 400
            });
        });
    });

    describe('getGameState', () => {
        test('retrieves the state of the game', async () => {
            gameRepository.findById.mockResolvedValue({id:1, state:'in_progress'});
            await expect(gameService.getGameState(1)).resolves.toEqual({game_id:1, state:'in_progress'});
        });

        test('throws a 404 if the game doesnt exists', async () => {
            gameRepository.findById.mockResolvedValue(null);
            await expect(gameService.getGameState(999)).rejects.toMatchObject({statusCode: 404});
        });

    });

    describe('getGamePlayers', () => {
        test('retrieves the players of the game', async () => {
            gameRepository.findById.mockResolvedValue({id:1});
            gamePlayerRepository.findByGameId.mockResolvedValue(
                [{User: {username: 'lomark'}}, {User: {username: 'yuev'}}

            ]);

            await expect(gameService.getGamePlayers(1)).resolves.toEqual({
                game_id: 1,
                players: ['lomark', 'yuev']
            });
        });

        test('throws 404 if the game doesnt exists', async()=>{
            gameRepository.findById.mockResolvedValue(null);
            await expect(gameService.getGamePlayers(999)).rejects.toMatchObject({ statusCode: 404 });
        })
    });

    describe('getCurrentPlayer', () => {
        test('retrieves the current player of the game with the turn', async () => {
            gameRepository.findById.mockResolvedValue({id:1, currentPlayerId: 2});
            userRepository.findById.mockResolvedValue({username: 'lomark'});

            await expect(gameService.getCurrentPlayer(1)).resolves.toEqual({
                game_id: 1,
                current_player: 'lomark'
            });
        });

        test('throws 404 if the game doesnt exists', async()=>{
            gameRepository.findById.mockResolvedValue(null);
            await expect(gameService.getGamePlayers(999)).rejects.toMatchObject({ statusCode: 404 });
        })

        test('returns a null if there is no current player', async () => {
            gameRepository.findById.mockResolvedValue({id:1, currentPlayerId: null});
            await expect(gameService.getCurrentPlayer(1)).resolves.toEqual({
                game_id: 1,
                current_player: null
            });
        });
    });

    describe('getTopCard', () => {
        test('retrieves the top card of the game', async () => {
            gameRepository.findById.mockResolvedValue({ id: 1 });
            cardRepository.findTopDiscard.mockResolvedValue({ color: 'red', value: '7' });

            await expect(gameService.getTopCard(1)).resolves.toEqual({game_id:1,top_card: 'red 7'});
        });

        test('throws 404 if the game doesnt exists', async()=>{
            gameRepository.findById.mockResolvedValue(null);
            await expect(gameService.getGamePlayers(999)).rejects.toMatchObject({ statusCode: 404 });
        })

        test('returns null, if the pile of discards is empty', async() =>{
            gameRepository.findById.mockResolvedValue({id:1});
            cardRepository.findTopDiscard.mockResolvedValue(null);

            await expect(gameService.getTopCard(1)).resolves.toEqual({game_id:1,top_card:null});
        });  
    });
    
    describe('getGameScores', ()=>{
        test('returns the score of eachplayer by username', async() =>{
            gameRepository.findById.mockResolvedValue({id: 1});
            gamePlayerRepository.findByGameId.mockResolvedValue([
                {User: {username:'lomark'}, score:20},
                {User: {username: 'yuev'}, score:15},
            ]);

            await expect(gameService.getGameScores(1)).resolves.toEqual({
                game_id: 1,
                scores: { lomark: 20, yuev: 15 },
            });
        });

        test('throws 404 if the game doesnt exists', async()=>{
            gameRepository.findById.mockResolvedValue(null);
            await expect(gameService.getGamePlayers(999)).rejects.toMatchObject({ statusCode: 404 });
        })
    })
});