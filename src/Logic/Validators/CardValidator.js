import Result from '../Monads/result.js';
import cardRepository from '../../Data Access/Repositories/CardRepository.js';
import gameRepository from '../../Data Access/Repositories/GameRepository.js';
 
const VALID_COLORS = ['red', 'yellow', 'green', 'blue', 'wild'];
const VALID_LOCATIONS = ['deck', 'discard', 'hand'];

export const validateIdProvided = async (data) => {
    if (!data.id) {
        return Result.Err({ statusCode: 400, message: 'id is required' });
    }
    return Result.Ok(data);
};

export const validateCardExists = async (data) => {
    const card = await cardRepository.findById(data.id);
    if (!card) {
        return Result.Err({statusCode:404, message: 'Card not found'});
    }
    return Result.Ok({...data, card});
};

export const validateCreateFieldsProvided = async (data) =>{
    const {color, value, gameId} = data;
    if (!color || !value || !gameId) {
        return Result.Err({statusCode:400, message: 'color, value and GameId are mandatory' });
    }
    return Result.Ok(data);
};

export const validateColorValid = async (data) => {
    if (data.color !== undefined && !VALID_COLORS.includes(data.color)) {
        return Result.Err({statusCode:400, message:`color debe ser uno de: ${VALID_COLORS.join(', ')}` });
    }
    return Result.Ok(data);
};

export const validateLocationValid = async(data) =>{
    if (data.location !== undefined && !VALID_LOCATIONS.includes(data.location)){
        return Result.Err({ statusCode: 400, message: `location debe ser uno de: ${VALID_LOCATIONS.join(', ')}` });
    }
    return Result.Ok(data);
};

export const validateGameExistsForCard = async(data) => {
    const game = await gameRepository.findById(data.gameId);
    if(!game) {
        return Result.Err({ statusCode: 400, message: 'the gameId doesnt exist' });
    }
    return Result.Ok({...data, game});
};

export const validateGameExistsIfGameIdProvided = async (data) => {
    if(data.gameId === undefined) return Result.Ok(data);

    const game = await gameRepository.findById(data.gameId);
    if(!game){
        return Result.Err({statusCode:400, message: 'the gameId doesnt exist'});
    }
    return Result.Ok({...data, game});
}