import gameRepository from '../../Data Access/Repositories/GameRepository.js';
import userRepository from '../../Data Access/Repositories/UserRepository.js';
import gamePlayerRepository from '../../Data Access/Repositories/GameplayerRepository.js';
import cardRepository from '../../Data Access/Repositories/CardRepository.js';
import scoreRepository from '../../Data Access/Repositories/ScoreRepository.js';
import { AppError } from '../../Middleware/errorHandler.js';

const VALID_STATES = ['waiting', 'in_progress', 'finished'];

const createGame = async ({name, rules, creatorId}) => {
    if (!name || !creatorId) {
        throw new AppError('name and creatorId are mandatory', 400);
    }

    const creator = await userRepository.findById(creatorId);
    if (!creator) throw new AppError('CreatorId doesnt exist', 400);

    return gameRepository.create({ name, rules, creatorId, state: 'waiting' });
};

const getAllGames = async () => {
    return gameRepository.findAll();
};

const getGameById = async (id) => {
    const game = await gameRepository.findById(id);
    if (!game) throw new AppError('Game not found', 404);
    return game;
};

const updateGame = async (id, data) => {
    if (data.state && !VALID_STATES.includes(data.state)){
        throw new AppError(`status has to be one of: ${VALID_STATES.join(', ')}`, 400);
    }
    const game = await gameRepository.update(id, data);
    if (!game) throw new AppError('Game not found', 404);
    return game;
};

const deleteGame = async (id) => {
    const deleted = await gameRepository.delete(id);
    if (!deleted) throw new AppError('Game not found', 404);
    return true;
};

const joinGame = async ({gameId, userId}) => {
    const game = await gameRepository.findById(gameId);
    if (!game) throw new AppError('Game not found', 404);

    if (game.state !== 'waiting') {
        throw new AppError('You cant join the game the game is not waiting anymore', 400);
    }

    const alredyJoined = await gamePlayerRepository.findByGameAndUser(gameId, userId);
    if (alredyJoined) {
        throw new AppError('You are alredy in this game', 400)
    } 

    const currentPlayers = await gamePlayerRepository.findByGameId(gameId);
    await gamePlayerRepository.create({
        gameId, userId, turnOrder: currentPlayers.length,
    });

    return { message: 'User joined the game successfully'};
};

const startGame = async ({gameId, userId}) => {
    const game = await gameRepository.findById(gameId);
    if (!game) throw new AppError('Game not found', 404);

    if(game.creatorId !== userId) {
        throw new AppError('Only the creator can start the game', 403);
    }
    if(game.state !== 'waiting') {
        throw new AppError('The game has alredy started or finished', 400);
    }

    const players = await gamePlayerRepository.findByGameId(gameId);
    if (players.length < 2){
        throw new AppError('You need atleast 2 players to start',400);
    }

    await gameRepository.update(gameId, {
        state: 'in_progress',
        currentPlayerId: players[0].userId,
    });

    return { message: 'Game started successfully'};
};

const leaveGame = async ({gameId, userId}) => {
    const game = await gameRepository.findById(gameId);
    if (!game) throw new AppError('The game doesnt exist', 404);

    const gamePlayer = await gamePlayerRepository.findByGameAndUser(gameId, userId);
    if (!gamePlayer) throw new AppError('You are not part of this game', 400);

    // Si le tocaba el turno justo al que se va, se lo pasamos al
    // siguiente ANTES de sacarlo de la lista.
    if (game.state === 'in_progress' && game.currentPlayerId === userId){
        const players = await gamePlayerRepository.findByGameId(gameId);
        const currentIndex = players.findIndex((p) => p.userId === userId);

        const remaining = players.filter((p) => p.userId !== userId);

        if (remaining.length > 0){
            const next = players[(currentIndex +1) % players.length];
            await gameRepository.update(gameId, {currentPlayerId:next.userId});
        } else {
            await gameRepository.update(gameId, {currentPlayerId: null});
        }
    }

    await gamePlayerRepository.delete(gamePlayer.id);
    return {message: 'User left the game successfully'};
};

const endGame = async ({gameId, userId}) => {
    const game = await gameRepository.findById(gameId);
    if(!game) throw new AppError('The game doesnt exist', 404);

    if(game.creatorId !== userId) {
        throw new AppError('Only the creator can finish the game', 403);
    }
    if(game.state !== 'in_progress') {
        throw new AppError('El juego no esta en curso', 400);
    }

    // Volcamos el score en vivo de cada jugador (GamePlayer.score) al
    // histórico (tabla Score), antes de cerrar el juego.
    const players = await gamePlayerRepository.findByGameId(gameId);
    for (const gamePlayer of players) {
        await scoreRepository.create({
            playerId: gamePlayer.userId, gameId, score: gamePlayer.score,
        });
    }

    await gameRepository.update(gameId, { state: 'finished' });
    return { message: 'Game ended successfully' };
};

const getGameState = async (gameId) => {
    const game = await gameRepository.findById(gameId);
    if (!game) throw new AppError('The game doesnt exist', 404);
    return {game_id: game.id, state: game.state};
};

const getGamePlayers = async (gameId) => {
    const game = await gameRepository.findById(gameId);
    if(!game) throw new AppError('The game doesnt exist', 404);

    const gamePlayers = await gamePlayerRepository.findByGameId(gameId);
    return {
        game_id: game.id,
        players: gamePlayers.map((gp) => gp.User.username),
    };
};

const getCurrentPlayer = async (gameId) => {
    const game = await gameRepository.findById(gameId);
    if (!game) throw new AppError('The game doesnt exist', 404);

    if(!game.currentPlayerId){
        return {game_id: game.id, current_player: null };
    }

    const user = await userRepository.findById(game.currentPlayerId);
    return {game_id: game.id, current_player: user?.username ?? null};
};

const getTopCard = async (gameId) => {
    const game = await gameRepository.findById(gameId);
    if (!game) throw new AppError('The game doesnt exist', 404);

    const topCard = await cardRepository.findTopDiscard(gameId);
    if(!topCard){
        return {game_id: game.id, top_card: null};
    }

    return {game_id: game.id, top_card: `${topCard.color} ${topCard.value}`};
};

const getGameScores = async (gameId) => {
    const game = await gameRepository.findById(gameId);
    if (!game) throw new AppError('The game doesnt exist', 404);

    const gamePlayers = await gamePlayerRepository.findByGameId(gameId);
    const scores = {};
    gamePlayers.forEach((gp) => {
        scores[gp.User.username] = gp.score;
    });

    return {game_id: game.id, scores};
}

export default {createGame, getAllGames, getGameById, updateGame, deleteGame, joinGame, startGame,
    leaveGame, endGame, getGameState, getGamePlayers, getCurrentPlayer, getTopCard, getGameScores,
};