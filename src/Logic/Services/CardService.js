import cardRepository from '../../Data Access/Repositories/CardRepository.js';
import gameRepository from '../../Data Access/Repositories/GameRepository.js';
import { AppError } from '../../Middleware/errorHandler.js';

const VALID_COLORS = ['red', 'yellow', 'green', 'blue', 'wild'];
const VALID_LOCATIONS = ['deck', 'discard', 'hand'];

const createCard = async ({color, value, gameId, location = 'deck', playedAt = null}) => {
    if (!color || !value || !gameId) {
        throw new AppError('color, value and GameId are mandatory', 400);
    }
    if (!VALID_COLORS.includes(color)) {
        throw new AppError(`color debe ser uno de: ${VALID_COLORS.join(', ')}`, 400);
    }
    if (!VALID_LOCATIONS.includes(location)) {
        throw new AppError(`location debe ser uno de: ${VALID_LOCATIONS.join(', ')}`, 400);
    }

    const game = await gameRepository.findById(gameId);
    if(!game) {
        throw new AppError('the gameId doesnt exist', 400);
    }

    return cardRepository.create({ color, value, gameId, location, playedAt });
};

const getAllCards = async () => {
    return cardRepository.findAll();
};

const getCardById = async (id) => {
    const card = await cardRepository.findById(id);
    if (!card) throw new AppError('Card not found', 404);
    return card;
};

const getCardsByGame = async (gameId) => {
    return cardRepository.findByGameId(gameId);
};

const updateCard = async (id, data) => {
    const card = await cardRepository.update(id, data);
    if (!card) throw new AppError('Card not found', 404);
    return card; //future update manage error when calling for an unexisting gameId
};

const deleteCard = async (id) => {
    const deleted = await cardRepository.delete(id);
    if (!deleted) throw new AppError('Card not found', 404);
    return true;
};

export default {deleteCard, updateCard, getCardById, getAllCards, createCard, getCardsByGame};