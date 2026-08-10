import authService from '../../Logic/Services/AuthService.js';
import { handleResult } from '../../Middleware/handleResult.js';  

export const register = async (req, res, next) => {
    const result = await authService.registerUser(req.body);
    handleResult(res, result, 201);
};

export const login = async (req, res, next) => {
    const result = await authService.loginUser(req.body);
    handleResult(res, result);
};

export const logout = async (req, res, next) => {
    const result = await authService.logoutUser(req.token);
    handleResult(res, result);
}

export const profile = async (req, res, next) => {
    const result = await authService.getProfile(req.user.id);
    handleResult(res, result);
};
