import gameService from '../../Logic/Services/GameService.js';

class GameController {
    async create(req, res, next) {
        try {
            const {name, rules} = req.body;
            const game = await gameService.createGame({name, rules, creatorId: req.user.id});
            res.status(201).json({message: 'Game created successfully', game_id: game.id});
        } catch (err){
            next(err);
        }
    }

    async getAll(req, res, next){
        try {
            const games = await gameService.getAllGames();
            res.json(games);
        } catch (err){
            next(err);
        }
    }

    async getById(req, res, next){
        try {
            const game = await gameService.getGameById(req.params.id);
            res.json(game);
        } catch (err){
            next(err);
        }
    }

    async update(req, res, next){
        try {
            const game = await gameService.updateGame(req.params.id, req.body);
            res.json(game);
        } catch (err){
            next(err);
        }
    }

    async delete(req, res, next){
        try {
            await gameService.deleteGame(req.params.id);
            res.status(204).send();
        } catch(err){
            next(err);
        }
    }

    async join(req, res, next){
        try {
            const result = await gameService.joinGame({gameId: req.body.game_id, userId: req.user.id});
            res.json(result);
        } catch (err) {
            next(err);
        }
    }

    async start(req,res,next){
        try {
            const result = await gameService.startGame({gameId: req.body.game_id, userId: req.user.id});
            res.json(result);
        } catch(err){
            next(err);
        }
    }

    async leave(req, res, next){
        try {
            const result = await gameService.leaveGame({gameId: req.body.game_id, userId: req.user.id});
            res.json(result);
        } catch(err){
            next(err);
        }
    }

    async end(req, res, next){
        try {
            const result = await gameService.endGame({gameId: req.body.game_id, userId: req.user.id});
            res.json(result);
        } catch(err){
            next(err);
        }
    }

    async state(req, res, next){
        try {
            const result = await gameService.getGameState(req.body.game_id);
            res.json(result);
        } catch (err){
            next(err);
        }
    }

    async players(req, res, next){
        try {
            const result = await gameService.getGamePlayers(req.body.game_id);
            res.json(result);
        } catch (err){
            next(err);
        }
    }

    async currentPlayer(req, res, next){
        try {
            const result = await gameService.getCurrentPlayer(req.body.game_id);
            res.json(result);
        } catch(err){
            next(err);
        }
    }

    async topCard(req, res, next){
        try {
            const result = await gameService.getTopCard(req.body.game_id);
            res.json(result);
        } catch(err){
            next(err);
        }
    }

    async scores(req, res, next){
        try {
            const result = await gameService.getGameScores(req.body.game_id);
            res.json(result);
        } catch(err){
            next(err);
        }
    }
}

export default new GameController();