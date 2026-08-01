import authService from '../../Logic/Services/AuthService.js';

class AuthController {
    async register(req, res, next){
        try {
            const result = await authService.registerUser(req.body);
            res.status(201).json(result);
        } catch (err){
            next(err);
        }
    }

    async login(req, res, next){
        try {
            const result = await authService.loginUser(req.body);
            res.json(result);
        } catch(err){
            next(err);
        }
    }

    async logout(req, res, next){
        try {
            const result = await authService.logoutUser(req.token);
            res.json(result);
        } catch (err) {
            next(err);
        }
    }

    async profile(req, res, next) {
        try {
            const result = await authService.getProfile(req.user.id);
            res.json(result);
        } catch (err) {
            next(err);
        }
    } 
}

export default new AuthController();