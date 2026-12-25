import { useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatHourLabel } from '../templates.js';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

export default function ElasticityChart({ costs }) {
  const [mode, setMode] = useState('iaas');

  if (!costs) return null;

  const selected = mode === 'iaas' ? costs.iaasOnDemand : costs.paas;
  const { scaling, moneySaved } = selected;
  const { needed, running, breachHours, peak, wastePercent } = scaling;

  const breachSet = new Set(breachHours);
  const data = needed.map((neededVal, index) => ({
    hour: formatHourLabel(index),
    needed: neededVal,
    running: running[index],
    fixed: peak,
    isBreach: breachSet.has(index + 1),
  }));

  const breachTimeLabels = breachHours.map((h) => formatHourLabel(h - 1));

  function renderRunningDot(props) {
    const { cx, cy, payload, index } = props;
    if (cx === undefined || cy === undefined) return null;
    if (payload.isBreach) {
      return (
        <circle
          key={`breach-dot-${index}`}
          cx={cx}
          cy={cy}
          r={5}
          fill="#dc2626"
          stroke="#ffffff"
          strokeWidth={1.5}
        />
      );
    }
    return null;
  }

  return (
    <section className="card">
      <div className="section-header">
        <h2 style={{ margin: 0 }}>24-Hour Elasticity</h2>
        <div className="toggle-group" role="group" aria-label="Scaling model toggle">
          <button
            type="button"
            className={`toggle-btn ${mode === 'iaas' ? 'active' : ''}`}
            onClick={() => setMode('iaas')}
          >
            IaaS ({costs.iaasOnDemand.size})
          </button>
          <button
            type="button"
            className={`toggle-btn ${mode === 'paas' ? 'active' : ''}`}
            onClick={() => setMode('paas')}
          >
            PaaS
          </button>
        </div>
      </div>

      <div className="chart-box">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="hour" tick={{ fontSize: 12 }} interval={2} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Legend />
            {breachTimeLabels.map((label) => (
              <ReferenceLine
                key={`breach-line-${label}`}
                x={label}
                stroke="#fca5a5"
                strokeDasharray="3 3"
              />
            ))}
            <Line
              type="stepAfter"
              dataKey="needed"
              name="Needed"
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="stepAfter"
              dataKey="running"
              name="Running"
              stroke="#16a34a"
              strokeWidth={2}
              dot={renderRunningDot}
            />
            <Line
              type="linear"
              dataKey="fixed"
              name="Fixed for peak"
              stroke="#94a3b8"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="summary-grid">
        <div className="stat-box">
          <div className="stat-label">Over-provisioning Waste</div>
          <div className="stat-value">{wastePercent}%</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">Money Saved / Month</div>
          <div className="stat-value">₹{inrFormatter.format(moneySaved)}</div>
        </div>
        <div className="stat-box">
          <div className="stat-label">SLA Breach Hours</div>
          <div
            className="stat-value"
            style={{ color: breachHours.length > 0 ? '#dc2626' : '#065f46' }}
          >
            {breachHours.length}
          </div>
          <div className="muted" style={{ fontSize: '0.82rem', marginTop: '0.25rem' }}>
            {breachTimeLabels.length > 0 ? breachTimeLabels.join(', ') : 'No SLA breach'}
          </div>
        </div>
      </div>
    </section>
  );
}
