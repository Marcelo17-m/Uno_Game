// Cada función corre primero su validador compuesto. Si da Err, se corta ahí
// mismo devolviendo el propio result (el controller lo manda a handleResult)
// Si da Ok, sigue con la lógica real de siempre, y al final envuelve la
// respuesta con result.map(...) para que el controller siempre reciba un Result
export const createGameService = ({ 
    gameRepository, userRepository, gamePlayerRepository, 
    cardRepository, scoreRepository, gameRules, helpers }) => {
        
    const createGame = async ({name, rules, creatorId}) => {
        const result = await gameRules.validateCreateGame({name, rules, creatorId});
        if (result.isErr()) return result;

        const game = await gameRepository.create({name, rules, creatorId, state: 'waiting'});
        return result.map(() => game);
    };

    const getAllGames = async () => {
        return gameRepository.findAll();
    };

    const getGameById = async (id) => {
        const result = await gameRules.validateGetGame({id});
        if (result.isErr()) return result;
    
        return result.map(({ game }) => game);
    };

    const updateGame = async (id, data) => {
        const result = await gameRules.validateUpdateGame({ id, ...data });
        if (result.isErr()) return result;
    
        const game = await gameRepository.update(id, data);
        return result.map(() => game);
    };

    const deleteGame = async (id) => {
        const result = await gameRules.validateDeleteGame({id});
        if(result.isErr()) return result;

        await gameRepository.delete(id);
        return result.map(()=> true);
    };

    const joinGame = async ({gameId, userId}) => {
        const result = await gameRules.validateJoinGame({gameId, userId});
        if (result.isErr()) return result;

        const currentPlayer = await gamePlayerRepository.findByGameId(gameId);
        await gamePlayerRepository.create({gameId, userId, turnOrder: currentPlayer.length,});

        return result.map(()=>({message: 'User joined the game successfully' }));
    };

    const startGame = async ({gameId, userId}) => {
        const result = await gameRules.validateStartGame({gameId, userId});
        if(result.isErr()) return result;

        // players is alredy calculated in validateEnoughPlayers, no need to ask for it again
        const {players} = result.value;

        const deck = helpers.generateAndShuffleDeck(gameId);//posibilidad de cambiarlo al container

        const cardsPerPlayer = 7;
        let nextAvailableCardIndex = helpers.distributeCardsRecursively(deck, players, cardsPerPlayer);

        while (deck[nextAvailableCardIndex].type === 'wild'){
            nextAvailableCardIndex++; //this prevents the game to start with a wild card
        }
        deck[nextAvailableCardIndex].location = 'discard';
        deck[nextAvailableCardIndex].playedAt = new Date();

        //save everything massively
        await cardRepository.bulkCreate(deck);

        await gameRepository.update(gameId, {
            state: 'in_progress',
            currentPlayerId: players[0].userId, 
            direction: 1,
            currentColor: deck[nextAvailableCardIndex].color //save the initial color
        });

        return result.map(()=> ({message: 'Game started successfully'}));
    };

    const leaveGame = async ({gameId, userId}) => {
        const result = await gameRules.validateLeaveGame({ gameId, userId });
        if (result.isErr()) return result;
    
        const {game, gamePlayer} = result.value;

        // Si le tocaba el turno justo al que se va, se lo pasamos al
        // siguiente ANTES de sacarlo de la lista. 
        if (game.state === 'in_progress' && game.currentPlayerId === userId) {
            const players = await gamePlayerRepository.findByGameId(gameId);
            const currentIndex = players.findIndex((p) => p.userId === userId);
            const remaining = players.filter((p) => p.userId !== userId);
    
            if (remaining.length > 0) {
                const next = players[(currentIndex + 1) % players.length];
                await gameRepository.update(gameId, { currentPlayerId: next.userId });
            } else {
                await gameRepository.update(gameId, { currentPlayerId: null });
            }
        }

        await gamePlayerRepository.delete(gamePlayer.id);
        return result.map(() => ({ message: 'User left the game successfully' }));
    };

    const endGame = async ({gameId, userId}) => {
        const result = await gameRules.validateEndGame({gameId, userId});
        if(result.isErr()) return result;

        //Pasamos el score actual de cada jugador al score historico de la tabla Score
        //antes de cerrar el juego
        const players = await gamePlayerRepository.findByGameId(gameId);
        for (const gamePlayer of players) {
            await scoreRepository.create({playerId: gamePlayer.userId, gameId, score: gamePlayer.score,});
        }

        await gameRepository.update(gameId, {state: 'finished'});
        return result.map(()=> ({message: 'Game ended successfully'}));
    };

    const getGameState = async (gameId) => {
        const result = await gameRules.validateGetGameState({id: gameId});
        if (result.isErr()) return result;

        return result.map(({game})=> ({game_id: game.id, state: game.state}));
    };

    const getGamePlayers = async (gameId) => {
        const result = await gameRules.validateGetGamePlayers({id: gameId});
        if(result.isErr()) return result;

        const {game} = result.value;
        const gamePlayers = await gamePlayerRepository.findByGameId(game.id);

        return result.map(()=> ({game_id: game.id, players: gamePlayers.map((gp) => gp.User.username)}));
    };

    const getCurrentPlayer = async (gameId) => {
        const result = await gameRules.validateGetCurrentPlayer({ id: gameId });
        if (result.isErr()) return result;
    
        const { game } = result.value;
    
        //esto no es una validacion todavia cuenta como logica ya que todavia nadie tiene turno.
        if (!game.currentPlayerId) {
            return result.map(() => ({ game_id: game.id, current_player: null }));
        }

        const user = await userRepository.findById(game.currentPlayerId);
        return result.map(() => ({ game_id: game.id, current_player: user?.username ?? null }));
    };

    const getTopCard = async (gameId) => {
        const result = await gameRules.validateGetTopCard({id:gameId});
        if(result.isErr()) return result;

        const {game} = result.value;
        const topCard = await cardRepository.findTopDiscard(game.id);
        if(!topCard) {
            return result.map(() => ({ game_id: game.id, top_card: null }));
        }

        return result.map(()=> ({game_id: game.id, top_card: `${topCard.color} ${topCard.value}` }));
    };

    const getGameScores = async (gameId) => {
        const result = await gameRules.validateGetGameScores({id: gameId});
        if(result.isErr()) return result;

        const { game } = result.value;
        const gamePlayers = await gamePlayerRepository.findByGameId(game.id);
        const scores = {};
        gamePlayers.forEach((gp) => {
            scores[gp.User.username] = gp.score;
        });
    
        return result.map(() => ({ game_id: game.id, scores }));
    }

    const playCard = async ({gameId, userId, cardString, chosenColor}) => {
        const result = await gameRules.validatePlayCard({gameId, userId, cardString, chosenColor});
        if(result.isErr()) return result;

        const {game, playedCard} = result.value;

        //move the card to discard
        await cardRepository.update(playedCard.id, {
            location: 'discard',
            ownerId: null,
            playedAt: new Date()
        });

        //logic for the next turn
        const players = await gamePlayerRepository.findByGameId(gameId);
        players.sort((a, b) => a.turnOrder - b.turnOrder);

        const currentIndex = players.findIndex((p) => p.userId === userId);

        let step = 1;
        let newDirection = game.direction;
        let drawCount = 0;

        if (playedCard.value === 'reverse') {
            newDirection = newDirection === 1 ? -1 : 1;
            if (players.length ===2) step = 2;
        } else if (playedCard.value === 'skip') {
            step = 2;
        } else if (playedCard.value === 'draw_two') {
            step = 2;
            drawCard = 2;
        } else if (playedCard.value === 'wild_draw_four') {
        step = 2;
        drawCount = 4;
        }

        const totalPlayers = players.length;
        //who draws the cards is always the same person in the new direction no matter what
        if (drawCount > 0){
            const immediateNextIndex = (currentIndex + newDirection + totalPlayers) % totalPlayers;
            const affectedPlayerId = players[immediateNextIndex].userId;

            const drawnCards = await cardRepository.findNextInDeck(gameId, drawCount);
            for (const card of drawnCards){
                await cardRepository.update(card.id, { location: 'hand', ownerId: affectedPlayerId });
            }
        }
        //we sum totalPlayers before applying the remainder to avoid negative indices
        const nextIndex = (currentIndex + (step * newDirection % totalPlayers) + totalPlayers) % totalPlayers;
        const nextPlayerId = players[nextIndex].userId;

        //we update the color if it's a wild card
        const newCurrentColor = playedCard.type === 'wild' ? chosenColor : playedCard.color;

        //update the db
        await gameRepository.update(gameId, {
            currentPlayerId: nextPlayerId,
            direction: newDirection,
            currentColor: newCurrentColor
        });

        return result.map(() => ({ 
            message: 'Card played successfully',
            nextPlayerTurn: nextPlayerId
        }));
    }

    const drawCard = async ({gameId, userId}) =>{
        const result = await gameRules.validateDrawCard({ gameId, userId });
        if (result.isErr()) return result;

        const {deckCard} = result.value;

        await cardRepository.update(deckCard.id, {
            location: 'hand',
            ownerId: userId,
        });

        return result.map(() => ({
        message: 'Card drawn successfully',
        cardDrawn: `${deckCard.color ? deckCard.color + ' ' : ''}${deckCard.value}`
    }));
    }

    return {createGame, getAllGames, getGameById, updateGame, deleteGame, joinGame, startGame,
        leaveGame, endGame, getGameState, getGamePlayers, getCurrentPlayer, getTopCard, getGameScores,
        playCard, drawCard
    };
};