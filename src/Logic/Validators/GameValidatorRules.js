import { composeAsyncValidators } from '../../Helpers/composeAsyncValidators.js';
import * as gameValidator from './GameValidator.js';

export const validateCreateGame = composeAsyncValidators(
    gameValidator.validateCreateGameFieldsProvided,
    gameValidator.validateCreatorExists
);

export const validateGetGame = composeAsyncValidators(
    gameValidator.validateIdProvided,
    gameValidator.validateGameExists
);

// getGameState, getGamePlayers, getCurrentPlayer, getTopCard y getGameScores
// piden exactamente lo mismo que getGameById el id y que el juego exista, así
// que reusamos la misma regla con otro nombre para que el controller sea mas claro
export const validateGetGameState = validateGetGame;
export const validateGetGamePlayers = validateGetGame;
export const validateGetCurrentPlayer = validateGetGame;
export const validateGetTopCard = validateGetGame;
export const validateGetGameScores = validateGetGame;

export const validateUpdateGame = composeAsyncValidators(
    gameValidator.validateIdProvided,
    gameValidator.validateGameExists,
    gameValidator.validateStateValidIfProvided
);

export const validateDeleteGame = composeAsyncValidators(
    gameValidator.validateIdProvided,
    gameValidator.validateGameExists
);

export const validateJoinGame = composeAsyncValidators(
    gameValidator.validateGameIdProvided,
    gameValidator.validateGameExistsByGameId,
    gameValidator.validateGameIsWaiting,
    gameValidator.validateUserNotAlreadyJoined
);

export const validateStartGame = composeAsyncValidators(
    gameValidator.validateGameIdProvided,
    gameValidator.validateGameExistsByGameId,
    gameValidator.validateIsCreator,
    gameValidator.validateGameIsWaitingToStart,
    gameValidator.validateEnoughPlayers
);

export const validateLeaveGame = composeAsyncValidators(
    gameValidator.validateGameIdProvided,
    gameValidator.validateGameExistsByGameId,
    gameValidator.validateUserIsInGame
);

export const validateEndGame = composeAsyncValidators(
    gameValidator.validateGameIdProvided,
    gameValidator.validateGameExistsByGameId,
    gameValidator.validateIsCreatorToEnd,
    gameValidator.validateGameInProgress
);