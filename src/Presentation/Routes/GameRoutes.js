import { Router } from 'express';
import * as gameController from '../Controllers/GameController.js';
import authMiddleware from '../../Middleware/authMiddleware.js';

const router = Router();

router.post('/', authMiddleware, gameController.create);
router.get('/', authMiddleware, gameController.getAll);
router.get('/:id', authMiddleware, gameController.getById);
router.put('/:id', authMiddleware, gameController.update);
router.delete('/:id', authMiddleware, gameController.deleteG);

router.post('/join', authMiddleware, gameController.join);
router.post('/start', authMiddleware, gameController.start);
router.post('/leave', authMiddleware, gameController.leave);
router.post('/end', authMiddleware, gameController.end);

router.post('/state', authMiddleware, gameController.getState);
router.post('/players', authMiddleware, gameController.getPlayers);
router.post('/current-player', authMiddleware, gameController.getCurrentPlayer);
router.post('/top-card', authMiddleware, gameController.getTopCard);
router.post('/scores', authMiddleware, gameController.getScores);

router.post('/play-card', authMiddleware, gameController.playCard);
router.post('/draw-card', authMiddleware, gameController.drawCard);
router.post('/say-uno', authMiddleware, gameController.sayUno);
router.post('/catch-uno', authMiddleware, gameController.catchUno);
router.post('/hand', authMiddleware, gameController.getOwnHand);
router.post('/history', authMiddleware, gameController.getHistory);
router.post('/state-detail', authMiddleware, gameController.getStateDetail);
 
export default router;