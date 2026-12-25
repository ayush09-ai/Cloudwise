const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

export async function getHealth() {
  const response = await fetch(`${API_BASE_URL}/health`);
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return response.json();
}

export async function getRules() {
  const response = await fetch(`${API_BASE_URL}/api/rules`);
  if (!response.ok) {
    throw new Error(`Failed to load decision rules (${response.status})`);
  }
  return response.json();
}

export async function postEstimate(payload) {
  const response = await fetch(`${API_BASE_URL}/api/estimate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || `Estimate failed (${response.status})`);
  }
  return data;
}

export async function saveScenario(payload) {
  const response = await fetch(`${API_BASE_URL}/api/scenarios`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || `Failed to save scenario (${response.status})`);
  }
  return data;
}

export async function getScenarios() {
  const response = await fetch(`${API_BASE_URL}/api/scenarios`);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || `Failed to load scenarios (${response.status})`);
  }
  return data;
}

export async function getScenario(id) {
  const response = await fetch(`${API_BASE_URL}/api/scenarios/${encodeURIComponent(id)}`);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const err = new Error(data?.error || `Failed to load scenario (${response.status})`);
    err.status = response.status;
    throw err;
  }
  return data;
}
