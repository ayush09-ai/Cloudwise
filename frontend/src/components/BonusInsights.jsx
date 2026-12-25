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

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

function formatINR(amount) {
  return `₹${inrFormatter.format(amount)}`;
}

export default function BonusInsights({ costs }) {
  if (!costs) return null;

  const { mixed, breakEven, iaasOnDemand, iaasReserved } = costs;
  if (!mixed && !breakEven) return null;

  const cheaperIaas =
    iaasOnDemand && iaasReserved
      ? Math.min(iaasOnDemand.total, iaasReserved.total)
      : null;
  const mixedSaving =
    mixed && cheaperIaas !== null
      ? Number((cheaperIaas - mixed.total).toFixed(2))
      : null;

  return (
    <>
      {mixed && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Mixed Plan (Reserved + On-Demand IaaS)</h2>
          <div className="summary-grid" style={{ marginTop: 0 }}>
            <div className="stat-box">
              <div className="stat-label">Best VM Size</div>
              <div className="stat-value" style={{ textTransform: 'capitalize' }}>
                {mixed.size}
              </div>
            </div>
            <div className="stat-box">
              <div className="stat-label">Reserved Instances</div>
              <div className="stat-value">{mixed.reserved}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">30-Day Total</div>
              <div className="stat-value">{formatINR(mixed.total)}</div>
            </div>
            {mixedSaving !== null && (
              <div className="stat-box">
                <div className="stat-label">Saving vs Cheapest IaaS</div>
                <div className="stat-value" style={{ color: '#065f46' }}>
                  {formatINR(mixedSaving)}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {breakEven && Array.isArray(breakEven.series) && (
        <section className="card">
          <div className="section-header">
            <h2 style={{ margin: 0 }}>On-Premise Break-Even (120 Months)</h2>
            <span className="badge">
              {breakEven.month
                ? `Break-even at Month ${breakEven.month}`
                : 'Not within 120 months'}
            </span>
          </div>

          <div className="chart-box">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={breakEven.series}
                margin={{ top: 10, right: 16, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis
                  tick={{ fontSize: 12 }}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip formatter={(value) => formatINR(value)} />
                <Legend />
                {breakEven.month && (
                  <ReferenceLine
                    x={breakEven.month}
                    stroke="#16a34a"
                    strokeDasharray="4 4"
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="cloud"
                  name="Cheapest Cloud (Cumulative)"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="onPrem"
                  name="On-Premise (Cumulative)"
                  stroke="#dc2626"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </>
  );
}
