import mongoose from 'mongoose';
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

export async function listScenarios(req, res) {
  try {
    const docs = await Scenario.find({}, 'name createdAt')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const scenarios = docs.map((doc) => ({
      id: String(doc._id),
      name: doc.name,
      createdAt: doc.createdAt,
    }));

    return res.json(scenarios);
  } catch {
    return res.status(500).json({ error: 'Failed to fetch scenarios.' });
  }
}

export async function getScenarioById(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(404).json({ error: 'Scenario not found' });
  }

  try {
    const doc = await Scenario.findById(id).lean();
    if (!doc) {
      return res.status(404).json({ error: 'Scenario not found' });
    }

    return res.json({
      id: String(doc._id),
      name: doc.name,
      input: doc.input,
      recommendation: doc.recommendation,
      costs: doc.costs,
      createdAt: doc.createdAt,
    });
  } catch {
    return res.status(500).json({ error: 'Failed to fetch scenario.' });
  }
}
