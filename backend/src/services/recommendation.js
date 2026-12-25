export const DECISION_RULES = [
  {
    category: 'Service Model',
    condition: 'OS control is needed',
    outcome: 'IaaS',
    description: 'If OS control is needed, recommend IaaS so you can manage the operating system directly.',
  },
  {
    category: 'Service Model',
    condition: 'Data need not stay on campus and SaaS monthly cost < PaaS monthly cost',
    outcome: 'SaaS',
    description: 'Else if data does not need to stay on campus and SaaS costs less per month than PaaS, recommend SaaS.',
  },
  {
    category: 'Service Model',
    condition: 'Default',
    outcome: 'PaaS',
    description: 'Otherwise, recommend PaaS so you can deploy your app without managing servers.',
  },
  {
    category: 'Deployment Model',
    condition: 'Data must stay on campus and peak / average traffic >= 2',
    outcome: 'Hybrid',
    description: 'If data must stay on campus and peak traffic is at least 2x the average traffic, recommend Hybrid to keep data on campus while bursting spikes to the cloud.',
  },
  {
    category: 'Deployment Model',
    condition: 'Data must stay on campus',
    outcome: 'Private',
    description: 'Else if data must stay on campus with steady traffic, recommend Private.',
  },
  {
    category: 'Deployment Model',
    condition: 'Shared with other colleges',
    outcome: 'Community',
    description: 'Else if the workload is shared with other colleges, recommend Community.',
  },
  {
    category: 'Deployment Model',
    condition: 'Default',
    outcome: 'Public',
    description: 'Otherwise, recommend Public cloud.',
  },
];

export function recommend(input, costs) {
  const {
    users = 0,
    traffic = [],
    osControl = false,
    dataOnCampus = false,
    sharedWithColleges = false,
  } = input;

  const peakTraffic = traffic.length > 0 ? Math.max(...traffic) : 0;
  const avgTraffic =
    traffic.length > 0
      ? traffic.reduce((sum, val) => sum + val, 0) / traffic.length
      : 0;
  const burstRatio = avgTraffic > 0 ? peakTraffic / avgTraffic : 0;

  let serviceModel;
  let serviceReason;

  if (osControl) {
    serviceModel = 'IaaS';
    serviceReason = `IaaS was chosen because OS control is required (estimated at ₹${costs.iaasOnDemand.total}/month on-demand).`;
  } else if (!dataOnCampus && costs.saas.total < costs.paas.total) {
    serviceModel = 'SaaS';
    serviceReason = `SaaS was chosen because data does not need to stay on campus and SaaS for ${users} users (₹${costs.saas.total}/month) is cheaper than PaaS (₹${costs.paas.total}/month).`;
  } else {
    serviceModel = 'PaaS';
    if (dataOnCampus) {
      serviceReason = `PaaS was chosen because OS control is not required and data must stay on campus (₹${costs.paas.total}/month).`;
    } else {
      serviceReason = `PaaS was chosen because OS control is not required and PaaS (₹${costs.paas.total}/month) is cheaper than or equal to SaaS for ${users} users (₹${costs.saas.total}/month).`;
    }
  }

  let deploymentModel;
  let deploymentReason;

  if (dataOnCampus && burstRatio >= 2) {
    deploymentModel = 'Hybrid';
    deploymentReason = `Hybrid was chosen because data must stay on campus and peak traffic (${peakTraffic} rps) is ${burstRatio.toFixed(2)}x the average (${avgTraffic.toFixed(2)} rps), which is at least 2x.`;
  } else if (dataOnCampus) {
    deploymentModel = 'Private';
    deploymentReason = `Private was chosen because data must stay on campus and peak traffic (${peakTraffic} rps) is ${burstRatio.toFixed(2)}x the average (${avgTraffic.toFixed(2)} rps), below the 2x threshold.`;
  } else if (sharedWithColleges) {
    deploymentModel = 'Community';
    deploymentReason = 'Community was chosen because data does not need to stay on campus and the system is shared with other colleges.';
  } else {
    deploymentModel = 'Public';
    deploymentReason = 'Public was chosen because data does not need to stay on campus and is not shared with other colleges.';
  }

  return {
    serviceModel,
    deploymentModel,
    reasons: [serviceReason, deploymentReason],
  };
}
