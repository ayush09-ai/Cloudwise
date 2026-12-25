import { Router } from 'express';
import { estimateWorkload, getRules } from '../controllers/estimateController.js';
import { createScenario } from '../controllers/scenarioController.js';

const router = Router();

router.post('/estimate', estimateWorkload);
router.get('/rules', getRules);
router.post('/scenarios', createScenario);

export default router;
