import { composeAsyncValidators } from '../../Helpers/composeAsyncValidators.js';
import * as cardValidator from './CardValidator.js';

export const validateCreateCard = composeAsyncValidators(
    cardValidator.validateCreateFieldsProvided,
    cardValidator.validateColorValid,
    cardValidator.validateLocationValid,
    cardValidator.validateGameExistsForCard
);
 
export const validateGetCard = composeAsyncValidators(
    cardValidator.validateIdProvided,
    cardValidator.validateCardExists
);
 
export const validateUpdateCard = composeAsyncValidators(
    cardValidator.validateIdProvided,
    cardValidator.validateCardExists,
    cardValidator.validateColorValid,
    cardValidator.validateLocationValid,
    cardValidator.validateGameExistsIfGameIdProvided
);
 
export const validateDeleteCard = composeAsyncValidators(
    cardValidator.validateIdProvided,
    cardValidator.validateCardExists
);