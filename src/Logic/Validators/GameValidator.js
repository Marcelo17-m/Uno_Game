import Result from '../Monads/result.js';

export const createGameValidator = ({ gameRepository, userRepository, gamePlayerRepository }) => {
    const VALID_STATES = ['waiting', 'in_progress', 'finished'];

    const validateIdProvided = async(data) =>{
        if(!data.id){
            return Result.Err({statusCode:400, message:'id is required'});
        }
        return Result.Ok(data);
    };

    const validateGameExists = async (data) =>{
        const game = await gameRepository.findById(data.id);
        if(!game) {
            return Result.Err({statusCode:404, message:'Game not found'});
        }
        return Result.Ok({...data, game});
    };

    const validateStateValidIfProvided = async(data)=>{
        if (data.state !== undefined && !VALID_STATES.includes(data.state)) {
            return Result.Err({statusCode:400, message:`status has to be one of: ${VALID_STATES.join(', ')}` });
        }
        return Result.Ok(data);
    };

    const validateCreateGameFieldsProvided = async (data) => {
        if (!data.name || !data.creatorId) {
            return Result.Err({statusCode: 400, message: 'name and creatorId are mandatory'});
        }
        return Result.Ok(data);
    };

    const validateCreatorExists = async (data) => {
        const creator = await userRepository.findById(data.creatorId);
        if (!creator) {
            return Result.Err({statusCode: 400, message: 'CreatorId doesnt exist'});
        }
        return Result.Ok({...data, creator});
    };

    const validateGameIdProvided = async (data) =>{
        if (!data.gameId) {
            return Result.Err({statusCode: 400, message: 'gameId is required'});
        }
        return Result.Ok(data);
    };

    const validateGameExistsByGameId = async (data) => {
        const game = await gameRepository.findById(data.gameId);
        if(!game) {
            return Result.Err({ statusCode: 404, message: 'Game not found'});
        }
        return Result.Ok({...data, game});
    };

    const validateGameIsWaiting = async (data) => {
        if (data.game.state !== 'waiting') {
            return Result.Err({statusCode: 400, message: 'You cant join the game the game is not waiting anymore'});
        }
        return Result.Ok(data);
    };

    const validateUserNotAlreadyJoined = async (data) => {
        const alredyJoined = await gamePlayerRepository.findByGameAndUser(data.gameId, data.userId);
        if(alredyJoined){
            return Result.Err({statusCode: 400, message: 'You are alredy in this game'});
        }
        return Result.Ok(data);
    };

    const validateIsCreator = async (data) => {
        if (data.game.creatorId !== data.userId) {
            return Result.Err({statusCode: 403, message: 'Only the creator can start the game'});
        }
        return Result.Ok(data);
    };

    const validateGameIsWaitingToStart = async (data) => {
        if (data.game.state !== 'waiting') {
            return Result.Err({ statusCode: 400, message: 'The game has alredy started or finished' });
        }
        return Result.Ok(data);
    };

    const validateEnoughPlayers = async (data) =>{
        const players = await gamePlayerRepository.findByGameId(data.gameId);
        if(players.length <2){
            return Result.Err({ statusCode: 400, message: 'You need atleast 2 players to start' });
        }
        // lo guardamos en data para que el service no lo 
        // vuelva a pedir (players[0] es el que arranca jugando)
        return Result.Ok({...data, players})
    };

    const validateUserIsInGame = async (data) =>{
        const gamePlayer = await gamePlayerRepository.findByGameAndUser(data.gameId, data.userId);
        if(!gamePlayer){
            return Result.Err({statusCode:400, message: 'You are not part of this game'});
        }
        return Result.Ok({...data, gamePlayer});
    };

    const validateIsCreatorToEnd = async (data) => {
        if (data.game.creatorId !== data.userId) {
            return Result.Err({statusCode: 403, message: 'Only the creator can finish the game'});
        }
        return Result.Ok(data);
    };

    const validateGameInProgress = async (data) => {
        if (data.game.state !== 'in_progress') {
            return Result.Err({ statusCode: 400, message: 'El juego no esta en curso' });
        }
        return Result.Ok(data);
    };
    return {
        validateIdProvided, validateGameExists, validateStateValidIfProvided,
        validateCreateGameFieldsProvided, validateCreatorExists, validateGameIdProvided,
        validateGameExistsByGameId, validateGameIsWaiting, validateUserNotAlreadyJoined,
        validateIsCreator, validateGameIsWaitingToStart, validateEnoughPlayers,
        validateUserIsInGame, validateIsCreatorToEnd, validateGameInProgress
    };
};