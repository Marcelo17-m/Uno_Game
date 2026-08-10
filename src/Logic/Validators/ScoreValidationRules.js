import { composeAsyncValidators } from "../../Helpers/composeAsyncValidators.js";
import * as scoreValidator from './ScoreValidator.js';

export const validateCreateScore = composeAsyncValidators(
    scoreValidator.validateCreateFieldsProvided,
    scoreValidator.validateGameExistsForScore,
    scoreValidator.validatePlayerExistsForScore
);
 
export const validateGetScore = composeAsyncValidators(
    scoreValidator.validateIdProvided,
    scoreValidator.validateScoreExists
);
 
export const validateUpdateScore = composeAsyncValidators(
    scoreValidator.validateIdProvided,
    scoreValidator.validateScoreExists
);
 
export const validateDeleteScore = composeAsyncValidators(
    scoreValidator.validateIdProvided,
    scoreValidator.validateScoreExists
);