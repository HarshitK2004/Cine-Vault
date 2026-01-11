import { Router } from 'express';
import { testTMDB, testDatabase, testAll } from '../controllers/testController';

const router = Router();

// Test routes for debugging
router.get('/tmdb', testTMDB);
router.get('/database', testDatabase);
router.get('/all', testAll);

export default router;
