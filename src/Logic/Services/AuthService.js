import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import userRepository from '../../Data Access/Repositories/UserRepository.js';
import { AppError } from '../../Middleware/errorHandler.js';
import { revoke } from '../../Middleware/tokenBlacklist.js';

const salt_rounds = 10; //esto son los datos aleatorios para que las contraseñas
// no sean identicas si se hashean dos veces la misma

const registerUser = async ({username, email, password}) => {
    if (!username || !email || !password){
        throw new AppError("username, email and password are mandatory", 400);
    }

    const existingUsername = await userRepository.findByUsername(username);
    if (existingUsername){
        throw new AppError('User alredy exist', 409);
    }

    const existingEmail = await userRepository.findByEmail(email);
    if (existingEmail){
        throw new AppError('User alredy exist', 409);
    }

    const hashedPassword = await bcrypt.hash(password, salt_rounds);

    await userRepository.create({
        username,
        email,
        password: hashedPassword,
    });

    return { message: 'User created successfully'}
};

const loginUser = async ({username, password}) => {
    if (!username || !password){
        throw new AppError('Username and password are mandatory', 400);
    }

    const user = await userRepository.findByUsername(username);
    if (!user){
        throw new AppError('Invalid Credentials', 401);
    }

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches){
        throw new AppError('Invalid Credentials', 401);
    }
    
    const payload = {sub: user.id, username: user.username};

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    });

    return {accessToken};
};

const logoutUser = async (token) => {
    revoke(token);
    return { message: 'User logged out successfully'};
};

const getProfile = async (userId) => {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    return { username: user.username, email: user.email};
}

export default {registerUser, loginUser, getProfile, logoutUser};