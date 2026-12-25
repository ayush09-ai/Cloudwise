export const TRAFFIC_TEMPLATES = {
  erp: {
    label: 'College ERP',
    values: [
      15, 10, 10, 10, 12, 20, 45, 90, 180, 260, 280, 240,
      200, 250, 270, 240, 180, 110, 70, 50, 40, 30, 25, 20,
    ],
  },
  food: {
    label: 'Food delivery',
    values: [
      30, 20, 15, 10, 10, 15, 30, 60, 90, 110, 150, 240,
      320, 290, 160, 110, 120, 170, 260, 360, 380, 310, 180, 80,
    ],
  },
  flat: {
    label: 'Flat',
    values: Array(24).fill(120),
  },
};

export function formatHourLabel(hourIndex) {
  return `${String(hourIndex).padStart(2, '0')}:00`;
}
