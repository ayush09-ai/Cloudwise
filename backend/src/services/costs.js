import config from '../config/index.js';
import { breakEven, findMixedPlan } from './bonus.js';
import { simulateScaling } from './scaling.js';

function round2(value) {
  return Number(value.toFixed(2));
}

function sum(arr) {
  return arr.reduce((acc, val) => acc + val, 0);
}

export function calculateCosts({ users, traffic, storageGB, dataOutGB }) {
  const { rates } = config;
  const daysPerMonth = rates.hoursPerMonth / 24;
  const storage = round2(storageGB * rates.storagePerGB);
  const transfer = round2(dataOutGB * rates.transferPerGB);

  const sizeOrder = ['small', 'medium', 'large'];

  let iaasOnDemand = null;
  let iaasReserved = null;

  for (const size of sizeOrder) {
    const { price, capacity } = rates.iaas[size];
    const scaling = simulateScaling(traffic, capacity);
    const sumRunning = sum(scaling.running);

    const onDemandCompute = round2(daysPerMonth * sumRunning * price);
    const onDemandTotal = round2(onDemandCompute + storage + transfer);
    const moneySaved = round2(
      daysPerMonth * (scaling.peak * traffic.length - sumRunning) * price
    );

    if (!iaasOnDemand || onDemandTotal < iaasOnDemand.total) {
      iaasOnDemand = {
        size,
        scaling,
        moneySaved,
        compute: onDemandCompute,
        storage,
        transfer,
        total: onDemandTotal,
      };
    }

    const reservedCompute = round2(
      scaling.peak * price * (1 - rates.reservedDiscount) * rates.hoursPerMonth
    );
    const reservedTotal = round2(reservedCompute + storage + transfer);

    if (!iaasReserved || reservedTotal < iaasReserved.total) {
      iaasReserved = {
        size,
        compute: reservedCompute,
        storage,
        transfer,
        total: reservedTotal,
      };
    }
  }

  const paasScaling = simulateScaling(traffic, rates.paas.capacity, { maxStep: 1 });
  const paasSumRunning = sum(paasScaling.running);
  const paasCompute = round2(daysPerMonth * paasSumRunning * rates.paas.price);
  const paasMoneySaved = round2(
    daysPerMonth * (paasScaling.peak * traffic.length - paasSumRunning) * rates.paas.price
  );
  const paas = {
    scaling: paasScaling,
    moneySaved: paasMoneySaved,
    compute: paasCompute,
    storage,
    transfer,
    total: round2(paasCompute + storage + transfer),
  };

  const saasCompute = round2(users * rates.saasPerUser);
  const saas = {
    compute: saasCompute,
    storage: 0,
    transfer: 0,
    total: saasCompute,
  };

  const onPremScaling = simulateScaling(traffic, rates.onPrem.capacity);
  const servers = onPremScaling.peak;
  const onPremCompute = round2(
    servers * (rates.onPrem.cost / rates.onPrem.months + rates.onPrem.upkeep)
  );
  const onPrem = {
    servers,
    compute: onPremCompute,
    storage: 0,
    transfer: 0,
    total: onPremCompute,
  };

  const mixedBase = findMixedPlan(traffic);
  const mixed = {
    ...mixedBase,
    storage,
    transfer,
    total: round2(mixedBase.compute + storage + transfer),
  };

  const cloudMonthly = Math.min(iaasOnDemand.total, iaasReserved.total, paas.total);
  const breakEvenResult = breakEven(cloudMonthly, servers);

  return {
    iaasOnDemand,
    iaasReserved,
    paas,
    saas,
    onPrem,
    mixed,
    breakEven: breakEvenResult,
  };
}
