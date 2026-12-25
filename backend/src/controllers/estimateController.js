import { calculateCosts } from '../services/costs.js';
import { DECISION_RULES, recommend } from '../services/recommendation.js';

function isFiniteNonNegativeNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function parseOptionalBoolean(value, fieldName) {
  if (value === undefined) {
    return { ok: true, value: false };
  }
  if (typeof value !== 'boolean') {
    return { ok: false, error: `${fieldName} must be a boolean.` };
  }
  return { ok: true, value };
}

export function estimateWorkload(req, res) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return res.status(400).json({ error: 'Request body must be a JSON object.' });
  }

  const { users, traffic, storageGB, dataOutGB } = body;

  if (typeof users !== 'number' || !Number.isInteger(users) || users < 1) {
    return res.status(400).json({ error: 'users must be an integer >= 1.' });
  }

  if (
    !Array.isArray(traffic) ||
    traffic.length !== 24 ||
    !traffic.every(isFiniteNonNegativeNumber)
  ) {
    return res.status(400).json({
      error: 'traffic must be an array of exactly 24 numbers >= 0.',
    });
  }

  if (!isFiniteNonNegativeNumber(storageGB)) {
    return res.status(400).json({ error: 'storageGB must be a number >= 0.' });
  }

  if (!isFiniteNonNegativeNumber(dataOutGB)) {
    return res.status(400).json({ error: 'dataOutGB must be a number >= 0.' });
  }

  const osControlCheck = parseOptionalBoolean(body.osControl, 'osControl');
  if (!osControlCheck.ok) {
    return res.status(400).json({ error: osControlCheck.error });
  }

  const dataOnCampusCheck = parseOptionalBoolean(body.dataOnCampus, 'dataOnCampus');
  if (!dataOnCampusCheck.ok) {
    return res.status(400).json({ error: dataOnCampusCheck.error });
  }

  const sharedCheck = parseOptionalBoolean(
    body.sharedWithColleges,
    'sharedWithColleges'
  );
  if (!sharedCheck.ok) {
    return res.status(400).json({ error: sharedCheck.error });
  }

  const input = {
    users,
    traffic,
    storageGB,
    dataOutGB,
    osControl: osControlCheck.value,
    dataOnCampus: dataOnCampusCheck.value,
    sharedWithColleges: sharedCheck.value,
  };

  const costs = calculateCosts(input);
  const recommendation = recommend(input, costs);

  return res.json({ input, recommendation, costs });
}

export function getRules(req, res) {
  return res.json(DECISION_RULES);
}
