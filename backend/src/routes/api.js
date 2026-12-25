import { Router } from 'express';
import { estimateWorkload, getRules } from '../controllers/estimateController.js';
import {
  createScenario,
  getScenarioById,
  listScenarios,
} from '../controllers/scenarioController.js';

const router = Router();

router.post('/estimate', estimateWorkload);
router.get('/rules', getRules);
router.post('/scenarios', createScenario);
router.get('/scenarios', listScenarios);
router.get('/scenarios/:id', getScenarioById);

export default router;
