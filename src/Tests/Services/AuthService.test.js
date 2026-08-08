import authService from '../../Logic/Services/AuthService.js';
import userRepository from '../../Data Access/Repositories/UserRepository.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { revoke } from '../../Middleware/tokenBlacklist.js';

jest.mock('../../Data Access/Repositories/UserRepository.js');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('../../Middleware/tokenBlacklist.js');

describe('AuthService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('registerUser Register a new user', () => {
        test('should register a new user with the password hashed and valid data', async () => {
            userRepository.findByUsername.mockResolvedValue(null);
            userRepository.findByEmail.mockResolvedValue(null);
            bcrypt.hash.mockResolvedValue('hashedPassword');
            userRepository.create.mockResolvedValue({ id: 1, username: 'moni'});

            const result = await authService.registerUser({
                username: 'moni',
                email: 'moni@example.com',
                password: 'password123',
            });

            expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
            expect(userRepository.create).toHaveBeenCalledWith({
                username: 'moni',
                email: 'moni@example.com',
                password: 'hashedPassword',
            });
            expect(result).toEqual({message: 'User created successfully'});
        });

        test('Throws 400 if the are missing mandatory fields', async () => {
            await expect(authService.registerUser({ username: 'moni' })).rejects.toMatchObject({
                statusCode: 400
            });
        });

        test('Throws 409 if the username is already taken', async () => {
            userRepository.findByUsername.mockResolvedValue({ id: 1});

            await expect(
                authService.registerUser({username: 'moni', email: 'mo@.com', password: '123'})
            ).rejects.toMatchObject({statusCode: 409, message: 'User alredy exist'});
        });

        test('Throws 409 if the email already exists', async () => {
            userRepository.findByUsername.mockResolvedValue(null);
            userRepository.findByEmail.mockResolvedValue({ id: 2});

            await expect(
                authService.registerUser({username: 'Adriana', email: 'mo@.com', password: '123'})
            ).rejects.toMatchObject({statusCode: 409});
        });
    });

    describe('loginUser', () => {
        test('should return a access_token when credentials are valid', async () => {
            userRepository.findByUsername.mockResolvedValue({
                id: 1,
                username: 'moni',
                password: 'hashedPassword',
            });
            bcrypt.compare.mockResolvedValue(true);
            jwt.sign.mockReturnValue('fake.jwt.token');

            const result = await authService.loginUser({username:'moni', password: 'password123'});

            expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedPassword');
            expect(result).toEqual({ accessToken: 'fake.jwt.token'});
        });
        
        test('should throw 401 if the user doesnt exist', async () => {
            userRepository.findByUsername.mockResolvedValue(null);

            await expect(authService.loginUser({username:'ghost', password: '123'})).rejects.toMatchObject({
                statusCode: 401,
                message: 'Invalid Credentials'
            });
        });

        test('should throw 401 if the passsword is invalid', async () => {
            userRepository.findByUsername.mockResolvedValue({id: 1, password: 'hashed'});
            bcrypt.compare.mockResolvedValue(false);

            await expect(authService.loginUser({username:'moni', password: 'wrongPassword'})).rejects.toMatchObject({
                statusCode: 401,
            });
        });

        test('should throw 400 when user or password are null', async()=> {
            await expect(authService.loginUser({})).rejects.toMatchObject({
                statusCode: 400, message: 'Username and password are mandatory'
            }); 
        });
    });

    describe('logoutUser', () => {
        test('should revoke the token and return a success message', async () => {
            const result = await authService.logoutUser('some.jwt.token');

            expect(revoke).toHaveBeenCalledWith('some.jwt.token');
            expect(result).toEqual({ message: 'User logged out successfully' });
        });
    });

    describe('getProfile', () => {
        test('should return the username and email not the password', async () => {
            userRepository.findById.mockResolvedValue({
                id: 1,
                username: 'moni',
                email: 'moni@example.com',
                password: 'hashed',
            });

            const result = await authService.getProfile(1);

            expect(result).toEqual({ username: 'moni', email:'moni@example.com' });
            expect(result.password).toBeUndefined();
        });

        test('throws 404 if the user does not exist', async () => {
            userRepository.findById.mockResolvedValue(null);

            await expect(authService.getProfile(999)).rejects.toMatchObject({
                statusCode: 404,
            });
        });
    });
});


