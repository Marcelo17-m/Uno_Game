import { Router } from 'express';
import gameController from '../Controllers/GameController.js';
import authMiddleware from '../../Middleware/authMiddleware.js';

const router = Router();

router.post('/', authMiddleware, gameController.create);
router.get('/', gameController.getAll);
router.get('/:id', gameController.getById);
router.put('/:id', gameController.update);
router.delete('/:id', gameController.delete);

router.post('/join', authMiddleware, gameController.join);
router.post('/start', authMiddleware, gameController.start);
router.post('/leave', authMiddleware, gameController.leave);
router.post('/end', authMiddleware, gameController.end);

router.post('/state', gameController.state);
router.post('/players', gameController.players);
router.post('/current-player', gameController.currentPlayer);
router.post('/top-card', gameController.topCard);
router.post('/scores', gameController.scores);
 
export default router;