import gameService from '../../Logic/Services/GameService.js';
import gameRepository from '../../Data Access/Repositories/GameRepository.js';
import userRepository from '../../Data Access/Repositories/UserRepository.js';
import gamePlayerRepository from '../../Data Access/Repositories/GameplayerRepository.js';
import cardRepository from '../../Data Access/Repositories/CardRepository.js';
import scoreRepository from '../../Data Access/Repositories/ScoreRepository.js';
import * as gameRules from '../../Logic/Validators/GameValidatorRules.js';
import Result from '../../Logic/Monads/result.js';

jest.mock('../../Data Access/Repositories/GameRepository.js');
jest.mock('../../Data Access/Repositories/UserRepository.js');
jest.mock('../../Data Access/Repositories/GameplayerRepository.js');
jest.mock('../../Data Access/Repositories/CardRepository.js');
jest.mock('../../Data Access/Repositories/ScoreRepository.js');
jest.mock('../../Logic/Validators/GameValidatorRules.js');

describe('GameService Unit Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createGame', () => {
        test('returns Err if the validation fails', async () => {
            gameRules.validateCreateGame.mockResolvedValue(Result.Err({ statusCode: 400, message:'Err'}));
            const result = await gameService.createGame({ name: 'G1' });
            expect(result.isErr()).toBe(true);
            expect(gameRepository.create).not.toHaveBeenCalled();
        });

        test('creates the game on waiting if its Ok', async () => {
            gameRules.validateCreateGame.mockResolvedValue(Result.Ok(true));
            gameRepository.create.mockResolvedValue({ id: 1, name: 'G1', state: 'waiting'});
            
            const result = await gameService.createGame({ name: 'G1', rules: 'clásico', creatorId: 1});
            
            expect(result.isOk()).toBe(true);
            expect(result.value.name).toBe('G1');
            expect(gameRepository.create).toHaveBeenCalledWith({name: 'G1', rules:'clásico', creatorId: 1, state: 'waiting'});
        });
    });

    describe('joinGame', () => {
        test('returns Ok and register the user in the game and updates the turnOrder', async () => {
            gameRules.validateJoinGame.mockResolvedValue(Result.Ok(true));
            // Simulamos que ya hay 2 jugadores, por lo que el turnOrder debe ser 2 (el tercero)
            gamePlayerRepository.findByGameId.mockResolvedValue([{}, {}]);
            
            const result = await gameService.joinGame({ gameId: 1, userId: 5});
            
            expect(result.isOk()).toBe(true);
            expect(gamePlayerRepository.create).toHaveBeenCalledWith({ gameId: 1, userId: 5, turnOrder: 2});
        });
    });

    describe('startGame', () => {
        test('starts the game and assums the current player', async () => {
            // El validador en startGame expone el array de players
            gameRules.validateStartGame.mockResolvedValue(Result.Ok({ players: [{ userId: 10}, { userId: 20}]}));
            
            const result = await gameService.startGame({ gameId: 1, userId: 10});
            
            expect(result.isOk()).toBe(true);
            // Verifica que setea a in_progress y asigna al playerId = 10
            expect(gameRepository.update).toHaveBeenCalledWith(1, { state: 'in_progress', currentPlayerId: 10});
        });
    });

    describe('leaveGame', () => {
        test('returns Err if the validation fails', async () => {
            gameRules.validateLeaveGame.mockResolvedValue(Result.Err({ statusCode: 400 }));
            const result = await gameService.leaveGame({ gameId: 1, userId: 1});
            expect(result.isErr()).toBe(true);
        });

        test('pass the turn to the next to exit', async () => {
            gameRules.validateLeaveGame.mockResolvedValue(Result.Ok({ 
                game: { state: 'in_progress', currentPlayerId: 1 }, 
                gamePlayer: { id: 100 } 
            }));
            
            // Había 2 jugadores: id 1 (el que se va) e id 2
            gamePlayerRepository.findByGameId.mockResolvedValue([{ userId: 1}, { userId: 2}]);
            
            const result = await gameService.leaveGame({ gameId: 1, userId: 1});
            
            expect(result.isOk()).toBe(true);
            // El turno pasa al userId: 2
            expect(gameRepository.update).toHaveBeenCalledWith(1, { currentPlayerId: 2});
            expect(gamePlayerRepository.delete).toHaveBeenCalledWith(100);
        });

        test('eliminates CurrentPlayerId if it was the last player', async () => {
            gameRules.validateLeaveGame.mockResolvedValue(Result.Ok({ 
                game: { state: 'in_progress', currentPlayerId: 1 }, 
                gamePlayer: { id: 100 } 
            }));
            
            // Solo quedaba 1 jugador
            gamePlayerRepository.findByGameId.mockResolvedValue([{ userId: 1}]);
            
            await gameService.leaveGame({ gameId: 1, userId: 1 });
            expect(gameRepository.update).toHaveBeenCalledWith(1, { currentPlayerId: null});
        });
    });

    describe('endGame', () => {
        test('trasnfers to the historic score the actual score', async () => {
            gameRules.validateEndGame.mockResolvedValue(Result.Ok(true));
            // Simulamos 2 jugadores con puntajes
            gamePlayerRepository.findByGameId.mockResolvedValue([
                { userId: 1, score: 50 },
                { userId: 2, score: 30 }
            ]);

            const result = await gameService.endGame({ gameId: 1, userId: 1});

            expect(result.isOk()).toBe(true);
            expect(scoreRepository.create).toHaveBeenCalledWith({playerId: 1, gameId: 1, score: 50});
            expect(scoreRepository.create).toHaveBeenCalledWith({playerId: 2, gameId: 1, score: 30});
            expect(gameRepository.update).toHaveBeenCalledWith(1,{ state: 'finished'});
        });
    });

    // --- Consultas del Game (Queries) ---
    describe('getGameState', () => {
        test('returns the state', async () => {
            gameRules.validateGetGameState.mockResolvedValue(Result.Ok({ game: { id: 1, state: 'waiting'}}));
            const result = await gameService.getGameState(1);
            expect(result.isOk()).toBe(true);
            expect(result.value).toEqual({ game_id: 1, state: 'waiting'});
        });
    });

    describe('getGamePlayers', () => {
        test('retursn the user map in the corresponding gameId', async () => {
            gameRules.validateGetGamePlayers.mockResolvedValue(Result.Ok({ game: { id: 1}}));
            gamePlayerRepository.findByGameId.mockResolvedValue([
                { User: { username: 'alice' } }, 
                { User: { username: 'bob' } }
            ]);

            const result = await gameService.getGamePlayers(1);
            expect(result.value).toEqual({ game_id: 1, players: ['alice', 'bob']});
        });
    });

    describe('getCurrentPlayer', () => {
        test('returns null if nobody has a turn', async () => {
            gameRules.validateGetCurrentPlayer.mockResolvedValue(Result.Ok({ game: { id: 1, currentPlayerId: null}}));
            
            const result = await gameService.getCurrentPlayer(1);
            
            expect(result.value).toEqual({ game_id: 1, current_player: null});
            expect(userRepository.findById).not.toHaveBeenCalled();
        });

        test('returns the username of the actual player', async () => {
            gameRules.validateGetCurrentPlayer.mockResolvedValue(Result.Ok({ game: { id: 1, currentPlayerId: 10}}));
            userRepository.findById.mockResolvedValue({ username: 'charlie'});

            const result = await gameService.getCurrentPlayer(1);
            
            expect(result.value).toEqual({ game_id: 1, current_player: 'charlie' });
        });
    });

    describe('getTopCard', () => {
        test('returns the card of the last played in the pile of discard', async () => {
            gameRules.validateGetTopCard.mockResolvedValue(Result.Ok({ game: { id: 1}}));
            cardRepository.findTopDiscard.mockResolvedValue({ color: 'blue', value: 'skip'});

            const result = await gameService.getTopCard(1);
            expect(result.value).toEqual({ game_id: 1, top_card: 'blue skip'});
        });
    });

    describe('getGameScores', () => {
        test('return a map of the actual players scores', async () => {
            gameRules.validateGetGameScores.mockResolvedValue(Result.Ok({ game: { id: 1 }}));
            gamePlayerRepository.findByGameId.mockResolvedValue([
                { User: { username: 'alice' }, score: 100},
                { User: { username: 'bob' }, score: 50}
            ]);

            const result = await gameService.getGameScores(1);
            expect(result.value).toEqual({ game_id: 1, scores: { alice: 100, bob: 50 }});
        });
    });
    
    describe('getAllGames, getGameById, updateGame, deleteGame', () => {
        test('getAllGames returns a direct array of games', async () => {
            gameRepository.findAll.mockResolvedValue([]);
            const result = await gameService.getAllGames();
            expect(result).toEqual([]);
        });
        
        test('deleteGame return Err if the validator fails', async () => {
            gameRules.validateDeleteGame.mockResolvedValue(Result.Err({ statusCode: 404}));
            const result = await gameService.deleteGame(1);
            expect(result.isErr()).toBe(true);
        });
        
        test('updateGame return Ok if the validator pass', async () => {
            gameRules.validateUpdateGame.mockResolvedValue(Result.Ok(true));
            gameRepository.update.mockResolvedValue({ id: 1, state: 'finished'});
            const result = await gameService.updateGame(1, { state: 'finished'});
            expect(result.isOk()).toBe(true);
        });
    });
});