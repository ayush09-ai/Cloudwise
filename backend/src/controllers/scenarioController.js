import Scenario from '../models/Scenario.js';
import { calculateCosts } from '../services/costs.js';
import { recommend } from '../services/recommendation.js';
import { validateWorkloadInput } from '../services/validateWorkload.js';

export async function createScenario(req, res) {
  const result = validateWorkloadInput(req.body);
  if (!result.ok) {
    return res.status(400).json({ error: result.error });
  }

  const rawName = req.body?.name;
  if (typeof rawName !== 'string') {
    return res.status(400).json({ error: 'name must be a string.' });
  }

  const name = rawName.trim();
  if (!name || name.length > 60) {
    return res
      .status(400)
      .json({ error: 'name is required and must be at most 60 characters.' });
  }

  const costs = calculateCosts(result.input);
  const recommendation = recommend(result.input, costs);

  try {
    const scenario = await Scenario.create({
      name,
      input: result.input,
      recommendation,
      costs,
    });
    return res.status(201).json({ id: String(scenario._id) });
  } catch {
    return res.status(500).json({ error: 'Failed to save scenario.' });
  }
}
