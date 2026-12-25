import config from '../config/index.js';

export function simulateScaling(rps, capacity, { maxStep = Infinity } = {}) {
  const { targetUtilisation, minInstances } = config.params;
  const n = rps.length;

  if (n === 0) {
    return { needed: [], running: [], breachHours: [], peak: 0, wastePercent: 0 };
  }

  const effectiveCapacity = capacity * targetUtilisation;
  const needed = rps.map((value) =>
    Math.max(minInstances, Math.ceil(value / effectiveCapacity - 1e-9))
  );

  const running = [needed[0]];
  for (let i = 1; i < n; i += 1) {
    const prevRunning = running[i - 1];
    const target = needed[i - 1];
    const diff = target - prevRunning;

    let step = 0;
    if (diff > 0) {
      step = Math.min(diff, maxStep);
    } else if (diff < 0) {
      step = -Math.min(-diff, maxStep);
    }

    running.push(prevRunning + step);
  }

  const breachHours = [];
  for (let i = 0; i < n; i += 1) {
    if (running[i] < needed[i]) {
      breachHours.push(i + 1);
    }
  }

  const peak = Math.max(...needed);
  const sumNeeded = needed.reduce((acc, val) => acc + val, 0);
  const totalFixed = peak * n;
  const wastePercent = Number((((totalFixed - sumNeeded) / totalFixed) * 100).toFixed(2));

  return { needed, running, breachHours, peak, wastePercent };
}
