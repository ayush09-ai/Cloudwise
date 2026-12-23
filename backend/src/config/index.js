import 'dotenv/config';

const config = {
  port: Number(process.env.PORT) || 5000,
  params: {
    targetUtilisation: 0.7,
    minInstances: 1,
    scaleUpDelayHours: 1,
  },
  rates: {
    iaas: {
      small: { price: 4, capacity: 100 },
      medium: { price: 8, capacity: 200 },
      large: { price: 16, capacity: 400 },
    },
    reservedDiscount: 0.4,
    hoursPerMonth: 720,
    paas: { price: 6, capacity: 150 },
    saasPerUser: 150,
    onPrem: { cost: 240000, months: 36, upkeep: 3000, capacity: 400 },
    storagePerGB: 2,
    transferPerGB: 5,
  },
};

export default config;
