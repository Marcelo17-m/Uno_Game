import authService from '../../Logic/Services/AuthService.js';
import userRepository from '../../Data Access/Repositories/UserRepository.js';
import * as authRules from '../../Logic/Validators/AuthValidatorRules.js';
import { revoke } from '../../Middleware/tokenBlacklist.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Result from '../../Logic/Monads/result.js';

jest.mock('../../Data Access/Repositories/UserRepository.js');
jest.mock('../../Logic/Validators/AuthValidatorRules.js');
jest.mock('../../Middleware/tokenBlacklist.js');
jest.mock('bcrypt');
jest.mock('jsonwebtoken');

describe('AuthService Unit Tests', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('registerUser', () => {
        const payload = {username:'moni', email:'moni@example.com', password:'123'};

        test('should return Err if the validation fails', async()=>{
            const errResult = Result.Err({statusCode:400, message:'Invalid data'});
            authRules.validateRegisterUser.mockResolvedValue(errResult);

            const result = await authService.registerUser(payload);

            expect(result.isErr()).toBe(true);
            expect(result.error).toEqual(errResult.error);
            expect(userRepository.create).not.toHaveBeenCalled();
        });

        test('should register the user if the validation is Ok', async()=> {
            authRules.validateRegisterUser.mockResolvedValue(Result.Ok(true));
            bcrypt.hash.mockResolvedValue('hashed_password');
            userRepository.create.mockResolvedValue({id: 1});

            const result = await authService.registerUser(payload);

            expect(result.isOk()).toBe(true);
            expect(result.value).toEqual({message:'User created successfully'});
            expect(bcrypt.hash).toHaveBeenCalledWith('123', 10);
            expect(userRepository.create).toHaveBeenCalledWith({
                username: 'moni',
                email: 'moni@example.com',
                password: 'hashed_password'
            });
        });
    });

    describe('loginUser', ()=> {
        const payload = {username:'moni', password: '123'};

        test('should return Err if the validation fails', async ()=> {
            authRules.validateLoginUser.mockResolvedValue(Result.Err({statusCode:401, message:'Invalid'}));

            const result = await authService.loginUser(payload);

            expect(result.isErr()).toBe(true);
            expect(jwt.sign).not.toHaveBeenCalled();
        });

        test('should generate and return a token if the validation is Ok', async () => {
            // El validador devuelve el usuario en el Result.Ok
            authRules.validateLoginUser.mockResolvedValue(Result.Ok({user:{id:1, username:'moni'}}));
            jwt.sign.mockReturnValue('mocked.jwt.token');
            process.env.JWT_SECRET = 'secret';
            process.env.JWT_EXPIRES_IN = '1h';

            const result = await authService.loginUser(payload);

            expect(result.isOk()).toBe(true);
            expect(result.value).toEqual({accessToken: 'mocked.jwt.token'});
            expect(jwt.sign).toHaveBeenCalledWith(
                { sub:1, username:'moni'},
                'secret',
                { expiresIn:'1h'}
            );
        });
    });

    describe('logoutUser', () => {
        test('should revoke the token if its Ok', async () => {
            authRules.validateLogoutUser.mockResolvedValue(Result.Ok(true));

            const result = await authService.logoutUser('fake-token');

            expect(result.isOk()).toBe(true);
            expect(result.value).toEqual({message: 'User logged out successfully'});
            expect(revoke).toHaveBeenCalledWith('fake-token');
        });

        test('returns Err if the logout validation is Err', async () => {
            authRules.validateLogoutUser.mockResolvedValue(Result.Err({statusCode: 401, message: 'Invalid token'}));

            const result = await authService.logoutUser('invalid-token');

            expect(result.isErr()).toBe(true);
            expect(revoke).not.toHaveBeenCalled();
        });
    });

    describe('getProfile', () => {
        test('should return the profile if the validation is Ok', async () => {
            authRules.validateGetProfile.mockResolvedValue(
                Result.Ok({ user: {username: 'moni', email:'moni@example.com'}})
            );

            const result = await authService.getProfile(10);

            expect(result.isOk()).toBe(true);
            expect(result.value).toEqual({username:'moni',email:'moni@example.com'});
        });
    });
});