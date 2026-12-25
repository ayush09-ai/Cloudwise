import config from '../config/index.js';
import { simulateScaling } from './scaling.js';

function round2(value) {
  return Number(value.toFixed(2));
}

export function breakEven(cloudMonthly, servers, months = 120) {
  const { onPrem } = config.rates;
  const series = [];
  let breakEvenMonth = null;

  for (let m = 1; m <= months; m += 1) {
    const cloud = round2(cloudMonthly * m);
    const onPremCost = round2(servers * (onPrem.cost + onPrem.upkeep * m));
    series.push({ month: m, cloud, onPrem: onPremCost });

    if (breakEvenMonth === null && onPremCost < cloud) {
      breakEvenMonth = m;
    }
  }

  return { month: breakEvenMonth, series };
}

export function findMixedPlan(traffic) {
  const { iaas, reservedDiscount, hoursPerMonth } = config.rates;
  const daysPerMonth = hoursPerMonth / 24;
  const sizeOrder = ['small', 'medium', 'large'];

  let best = null;

  for (const size of sizeOrder) {
    const { price, capacity } = iaas[size];
    const { running, peak } = simulateScaling(traffic, capacity);

    for (let r = 0; r <= peak; r += 1) {
      const reservedPart = r * price * (1 - reservedDiscount) * hoursPerMonth;
      const onDemandHours = running.reduce(
        (acc, inst) => acc + Math.max(0, inst - r),
        0
      );
      const onDemandPart = daysPerMonth * onDemandHours * price;
      const compute = round2(reservedPart + onDemandPart);

      if (!best || compute < best.compute) {
        best = { size, reserved: r, compute };
      }
    }
  }

  return best;
}
