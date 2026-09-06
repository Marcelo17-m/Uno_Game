import { createGameService } from "../../Logic/Services/GameService.js";
import Result from "../../Logic/Monads/result.js";

describe('GameService Unit Tests', () => {
    let gameRepository, userRepository, gamePlayerRepository, 
    cardRepository, scoreRepository, historyRepository, gameRules, helpers, gameService;
    beforeEach(() => {
        gameRepository = {
            create: jest.fn(),
            findAll: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        };

        userRepository = {
            findById: jest.fn(),
        };

        gamePlayerRepository = {
            create: jest.fn(),
            findByGameId: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
        };

        cardRepository = {
            bulkCreate: jest.fn(),
            findTopDiscard: jest.fn(),
            update: jest.fn(),
            findPlayerHand: jest.fn(),
            findNextInDeck: jest.fn(),
        };

        scoreRepository = {
            create: jest.fn(),
        };

        historyRepository ={
            create: jest.fn(),
            findByGameId: jest.fn(),
        }        

        gameRules = {
            validateCreateGame: jest.fn(),
            validateGetGame: jest.fn(),
            validateUpdateGame: jest.fn(),
            validateDeleteGame: jest.fn(),
            validateJoinGame: jest.fn(),
            validateStartGame: jest.fn(),
            validateLeaveGame: jest.fn(),
            validateEndGame: jest.fn(),
            validateGetGameState: jest.fn(),
            validateGetGamePlayers: jest.fn(),
            validateGetCurrentPlayer: jest.fn(),
            validateGetTopCard: jest.fn(),
            validateGetGameScores: jest.fn(),
            validatePlayCard: jest.fn(),
            validateDrawCard: jest.fn(),
            validateSayUno: jest.fn(),
            validateCatchUno: jest.fn(),
            validateGetGameHistory: jest.fn(),
            validateGetOwnHand: jest.fn(),
            validateGetGameStateDetail: jest.fn(), 
            validateSuggestPlayableCard: jest.fn(),
        };

        helpers ={
            generateAndShuffleDeck: jest.fn(),
            distributeCardsRecursively: jest.fn(),
            calculateHandScore: jest.fn(),
            isValidMove: jest.fn(),
        }
        
        gameService = createGameService({gameRepository, userRepository, gamePlayerRepository, 
            cardRepository, scoreRepository, historyRepository, gameRules, helpers});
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
            
            helpers.generateAndShuffleDeck.mockReturnValue([
                {type:'number', color:'red', value:'5'},
                {type:'number', color:'blue', value:'2'}
            ]);
            helpers.distributeCardsRecursively.mockReturnValue(0);

            const result = await gameService.startGame({ gameId: 1, userId: 10});
            
            expect(result.isOk()).toBe(true);
            // Verifica que setea a in_progress y asigna al playerId = 10
            expect(gameRepository.update).toHaveBeenCalledWith(1, expect.objectContaining({ state: 'in_progress', currentPlayerId: 10}));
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

    describe('Game Detail Queries (getGameHistory, getOwnHand, getGameStateDetail)', () => {
        test('getGameHistory maps history arrays correctly', async () => {
            gameRules.validateGetGameHistory.mockResolvedValue(Result.Ok(true));
            historyRepository.findByGameId.mockResolvedValue([
                {player:{username:'alice'}, action:'Played red 5'}
            ]);

            const result = await gameService.getGameHistory(1);
            expect(result.isOk()).toBe(true);
            expect(result.value.history[0]).toEqual({player:'alice',action:'Played red 5'});
        });
        test('getOwnHand maps the current hand correctly', async () => {
            gameRules.validateGetOwnHand.mockResolvedValue(Result.Ok(true));
            cardRepository.findPlayerHand.mockResolvedValue([
                {color:'green',value:'reverse'}
            ]);

            const result = await gameService.getOwnHand({gameId:1, userId:1});
            expect(result.isOk()).toBe(true);
            expect(result.value.hand).toEqual(['green reverse']);
        });
        test('getGameStateDetail returns detailed state parsing actual hand vs rival card counts', async () => {
            gameRules.validateGetGameStateDetail.mockResolvedValue(Result.Ok({
                game:{currentPlayerId:1, currentColor:'green'}
            }));
            gamePlayerRepository.findByGameId.mockResolvedValue([
                {userId:1, User:{username:'moni'}},
                {userId:2, User:{username:'marce'}}
            ]);
            cardRepository.findTopDiscard.mockResolvedValue({
                color:null, type:'wild', value:'wild_draw_four'
            });
            historyRepository.findByGameId.mockResolvedValue([]);
            userRepository.findById.mockResolvedValue({username:'moni'});

            // dinamic simulation: returns the real cards to moni and sinulated array for marce
            cardRepository.findPlayerHand.mockImplementation((gameId, uId) => {
                if (uId === 1) return Promise.resolve([{color:'red', value:'2'}, {color:'blue',value:'4' }]);
                if (uId === 2) return Promise.resolve([{},{},{}]);
            });

            const result = await gameService.getGameStateDetail({gameId:1, userId:1});
            
            expect(result.isOk()).toBe(true);
            expect(result.value.topCard).toBe('green wild_draw_four');
            expect(result.value.currentPlayer).toBe('moni');
            expect(result.value.hands.moni).toEqual(['red 2', 'blue 4']);
            expect(result.value.hands.marce).toEqual({cardCount: 3, userId: 2});
        });
    });

    describe('suggestPlayableCard', () => {
        test('returns the first card that satisfies the game rules', async () => {
            const hand = [
                {type:'number', color:'red', value:'5'},
                {type:'action', color:'blue', value:'skip'},
            ];
            const topCard = {type:'number', color:'blue', value:'2'};
            gameRules.validateSuggestPlayableCard.mockResolvedValue(
                Result.Ok({game:{currentColor:'blue'}})
            );
            cardRepository.findPlayerHand.mockResolvedValue(hand);
            cardRepository.findTopDiscard.mockResolvedValue(topCard);
            helpers.isValidMove.mockImplementation((card) => card.color === 'blue');

            const result = await gameService.suggestPlayableCard({gameId:1, userId:2});

            expect(result.isOk()).toBe(true);
            expect(result.value).toEqual({
                game_id:1,
                suggested_card:'blue skip',
                message:'Playable card found',
            });
            expect(helpers.isValidMove).toHaveBeenCalledWith(hand[0], topCard, 'blue');
            expect(helpers.isValidMove).toHaveBeenCalledWith(hand[1], topCard, 'blue');
        });

        test('returns null when the user has no playable card', async () => {
            gameRules.validateSuggestPlayableCard.mockResolvedValue(
                Result.Ok({game:{currentColor:'yellow'}})
            );
            cardRepository.findPlayerHand.mockResolvedValue([
                {type:'number', color:'red', value:'5'}
            ]);
            cardRepository.findTopDiscard.mockResolvedValue({
                type:'number', color:'blue', value:'2'
            });
            helpers.isValidMove.mockReturnValue(false);

            const result = await gameService.suggestPlayableCard({gameId:1, userId:2});

            expect(result.value.suggested_card).toBeNull();
            expect(result.value.message).toBe('No playable card available');
        });
    });

    describe('In-Play Actions (playCard, drawCard, sayUno, catchUno', ()=>{
        test('playCard plays a card successfully, updateds history and passes the turn', async ()=>{
            const mockGame = {id:1, direction:1, currentPlayerId:1};
            const mockCard = {id:10, type:'number', color: 'red', value:'5'};
            gameRules.validatePlayCard.mockResolvedValue(Result.Ok({ game: mockGame, playedCard: mockCard }));

            gamePlayerRepository.findByGameId.mockResolvedValue([
                {id:100, userId:1, turnOrder:0, score:0},
                {id:101, userId:2, turnOrder:1, score:0}
            ]);
            helpers.calculateHandScore.mockReturnValue(5);
            cardRepository.findPlayerHand.mockResolvedValue([{id:11}]);

            const result = await gameService.playCard({ gameId: 1, userId: 1, cardString: 'red 5', chosenColor: null });
            
            expect(result.isOk()).toBe(true);
            expect(cardRepository.update).toHaveBeenCalledWith(10, expect.objectContaining({ location: 'discard' }));
            expect(historyRepository.create).toHaveBeenCalledWith(expect.objectContaining({ action: 'Played red 5' }));
            expect(gamePlayerRepository.update).toHaveBeenCalledWith(100, { saidUno: false, score: 5 });
            expect(gameRepository.update).toHaveBeenCalledWith(1, expect.objectContaining({ currentPlayerId: 2 }));
        });

        test('playCard finishes the game if hand becomes empty', async()=>{
            const mockGame = {id: 1, direction:1, currentPlayerId:1};
            const mockCard = {id:10, type:'number', color: 'red', value:'5'};
            gameRules.validatePlayCard.mockResolvedValue(Result.Ok({ game: mockGame, playedCard: mockCard }));

            gamePlayerRepository.findByGameId.mockResolvedValue([
                {id:100, userId:1, turnOrder:0, score:0, User:{username:'moni'}},
                {id:101, userId:2, turnOrder:1, score:20, User:{username:'bob'}}
            ]);
            helpers.calculateHandScore.mockReturnValue(5);
            cardRepository.findPlayerHand.mockResolvedValue([]);

            const result = await gameService.playCard({gameId:1, userId:1, cardString:'red 5', chosenColor:null});

            expect(result.isOk()).toBe(true);
            expect(result.value.message).toContain('moni has won');
            expect(scoreRepository.create).toHaveBeenCalledTimes(2);
            expect(gameRepository.update).toHaveBeenCalledWith(1, expect.objectContaining({state:'finished', currentPlayerId:null}));
        });

        test('drawCard updates card location and correctly calculates next turn', async () => {
            gameRules.validateDrawCard.mockResolvedValue(Result.Ok({ 
                game:{direction:1}, 
                gamePlayer:{ id:100} 
            }));
            cardRepository.findNextInDeck.mockResolvedValue([
                {id:20, color:'blue', value:'7'}
            ]);
            
            gamePlayerRepository.findByGameId.mockResolvedValue([
                {id:100, userId:1, turnOrder:0},
                {id:101, userId:2, turnOrder:1}
            ]);

            const result = await gameService.drawCard({gameId:1, userId:1});

            expect(result.isOk()).toBe(true);
            expect(result.value.cardDrawn).toBe('blue 7');
            expect(cardRepository.update).toHaveBeenCalledWith(20, expect.objectContaining({location:'hand', ownerId: 1}));
            expect(gamePlayerRepository.update).toHaveBeenCalledWith(100,{saidUno:false});
            expect(gameRepository.update).toHaveBeenCalledWith(1, {currentPlayerId:2});
        });

        test('sayUno sets the flag and creates history record', async()=>{
            gameRules.validateSayUno.mockResolvedValue(Result.Ok({gamePlayer: {id: 100}}));

            const result = await gameService.sayUno({gameId:1, userId:1});

            expect(result.isOk()).toBe(true);
            expect(gamePlayerRepository.update).toHaveBeenCalledWith(100, {saidUno:true});
            expect(historyRepository.create).toHaveBeenCalledWith(expect.objectContaining({action:'Said UNO'}));
        });
        test('catchUno penalizes target user with 2 cards', async () => {
            gameRules.validateCatchUno.mockResolvedValue(Result.Ok({targetGamePlayer:{id:101}}));
            cardRepository.findNextInDeck.mockResolvedValue([{id:30}, {id:31}]);
            userRepository.findById.mockResolvedValue({username:'bob'});
            
            const result = await gameService.catchUno({gameId:1, userId:1, targetUserId:2});
            
            expect(result.isOk()).toBe(true);
            expect(cardRepository.update).toHaveBeenCalledWith(30, expect.objectContaining({location:'hand', ownerId:2}));
            expect(cardRepository.update).toHaveBeenCalledWith(31, expect.objectContaining({location:'hand', ownerId:2}));
            expect(gamePlayerRepository.update).toHaveBeenCalledWith(101, {saidUno:false});
        });
    })
});
