import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userRepository from '../../Data Access/Repositories/UserRepository.js';
import { revoke } from '../../Middleware/tokenBlacklist.js';
import * as authRules from '../Validators/AuthValidatorRules.js';

const salt_rounds = 10; //esto son los datos aleatorios para que las contraseñas
// no sean identicas si se hashean dos veces la misma

const registerUser = async ({username, email, password}) => {
    const result = await authRules.validateRegisterUser({username, email, password});
    if (result.isErr()) return result;

    const hashedPassword = await bcrypt.hash(password, salt_rounds);
    await userRepository.create({username, email, password: hashedPassword});

    return result.map(() => ({message: 'User created successfully'}));
};

const loginUser = async ({username, password}) => {
    const result = await authRules.validateLoginUser({username, password});
    if (result.isErr()) return result;

    //el mismo validador ya nos esta validadndo la contraseña 
    const {user} = result.value;
    const payload = {sub: user.id, username: user.username};

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });

    return result.map(() => ({accessToken}));
};

const logoutUser = async (token) => {
    const result = await authRules.validateLogoutUser({token});
    if (result.isErr()) return result;

    revoke(token);
    return result.map(() => ({ message: 'User logged out successfully' }));
};

const getProfile = async (userId) => {
    const result = await authRules.validateGetProfile({id: userId});
    if (result.isErr()) return result;

    return result.map(({ user }) => ({ username: user.username, email: user.email }));
};

export default {registerUser, loginUser, getProfile, logoutUser};