/**
 * Single source of truth for all CloudWise fixed parameters and INR rate cards.
 */
const PRICING_CONFIG = {
  currency: 'INR',
  hoursPerDay: 24,
  daysPerMonth: 30,
  hoursPerMonth: 720,

  scaling: {
    targetUtilisation: 0.70,
    minInstances: 1,
    scaleUpDelayHours: 1,
  },

  iaas: {
    sizes: {
      small: { name: 'Small', hourlyRate: 4, capacityRps: 100 },
      medium: { name: 'Medium', hourlyRate: 8, capacityRps: 200 },
      large: { name: 'Large', hourlyRate: 16, capacityRps: 400 },
    },
    reserved: {
      discountRate: 0.40,
      billedHoursPerMonth: 720,
    },
  },

  paas: {
    hourlyRate: 6,
    capacityRps: 150,
    scaleStepInstances: 1,
  },

  saas: {
    monthlyRatePerUser: 150,
  },

  onPremise: {
    hardwareCost: 240000,
    amortizationMonths: 36,
    monthlyMaintenance: 3000,
    capacityRps: 400,
  },

  usage: {
    storagePerGbMonth: 2,
    dataTransferOutPerGb: 5,
  },
};

module.exports = PRICING_CONFIG;
