import bcrypt from 'bcrypt';
import Result from '../Monads/result.js';
import userRepository from '../../Data Access/Repositories/UserRepository.js';

export const validateRegisterFieldsProvided = async (data) => {
    const {username, email, password} = data;
    if (!username || !email || !password) {
        return Result.Err({ statusCode: 400, message: 'username, email and password are mandatory' });
    }
    return Result.Ok(data);
};

export const validateUsernameNotTaken = async (data) => {
    const existingUsername = await userRepository.findByUsername(data.username);
    if (existingUsername) {
        return Result.Err({statusCode: 409, message: 'User already exist'});
    }
    return Result.Ok(data);
};

export const validateEmailNotTaken = async (data) => {
    const existingEmail = await userRepository.findByEmail(data.email);
    if (existingEmail) {
        return Result.Err({ statusCode: 409, message: 'User alredy exist'});
    }
    return Result.Ok(data);
};

export const validateLoginFieldsProvided = async (data) => {
    if (!data.username || !data.password) {
        return Result.Err({ statusCode: 400, message: 'Username and password are mandatory' });
    }
    return Result.Ok(data);
};

export const validateUserExistsForLogin = async (data) => {
    const user = await userRepository.findByUsername(data.username);
    if (!user) {
        return Result.Err({ statusCode: 401, message: 'Invalid Credentials' });
    }
    return Result.Ok({ ...data, user });
};
 
export const validatePasswordMatches = async (data) => {
    const passwordMatches = await bcrypt.compare(data.password, data.user.password);
    if (!passwordMatches) {
        return Result.Err({ statusCode: 401, message: 'Invalid Credentials' });
    }
    return Result.Ok(data);
};

export const validateIdProvided = async (data) => {
    if (!data.id) {
        return Result.Err({ statusCode: 400, message: 'id is required' });
    }
    return Result.Ok(data);
};
 
export const validateUserExists = async (data) => {
    const user = await userRepository.findById(data.id);
    if (!user) {
        return Result.Err({ statusCode: 404, message: 'User not found' });
    }
    return Result.Ok({ ...data, user });
};

export const validateTokenProvided = async (data) =>{
    if (!data.token) {
        return Result.Err({ statusCode: 400, message: 'token is required' });
    }
    return Result.Ok(data);
}