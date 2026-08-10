import { composeAsyncValidators } from '../../Helpers/composeAsyncValidators.js';
import * as authValidator from './AuthValidator.js';

export const validateRegisterUser = composeAsyncValidators(
    authValidator.validateRegisterFieldsProvided,
    authValidator.validateUsernameNotTaken,
    authValidator.validateEmailNotTaken
);

export const validateLoginUser = composeAsyncValidators(
    authValidator.validateLoginFieldsProvided,
    authValidator.validateUserExistsForLogin,
    authValidator.validatePasswordMatches
);

export const validateGetProfile = composeAsyncValidators(
    authValidator.validateIdProvided,
    authValidator.validateUserExists
);

export const validateLogoutUser = composeAsyncValidators(
    authValidator.validateTokenProvided
);