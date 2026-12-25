import { calculateCosts } from '../services/costs.js';
import { DECISION_RULES, recommend } from '../services/recommendation.js';
import { validateWorkloadInput } from '../services/validateWorkload.js';

export function estimateWorkload(req, res) {
  const result = validateWorkloadInput(req.body);
  if (!result.ok) {
    return res.status(400).json({ error: result.error });
  }

  const costs = calculateCosts(result.input);
  const recommendation = recommend(result.input, costs);

  return res.json({ input: result.input, recommendation, costs });
}

export function getRules(req, res) {
  return res.json(DECISION_RULES);
}
