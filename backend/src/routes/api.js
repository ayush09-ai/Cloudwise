import { Router } from 'express';
import { estimateWorkload, getRules } from '../controllers/estimateController.js';

const router = Router();

router.post('/estimate', estimateWorkload);
router.get('/rules', getRules);

export default router;
