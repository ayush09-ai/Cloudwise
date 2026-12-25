const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

function formatINR(amount) {
  return `₹${inrFormatter.format(amount)}`;
}

export default function CostTable({ costs }) {
  if (!costs) return null;

  const rows = [
    {
      key: 'iaasOnDemand',
      label: `On-demand IaaS (${costs.iaasOnDemand.size})`,
      data: costs.iaasOnDemand,
    },
    {
      key: 'iaasReserved',
      label: `Reserved IaaS (${costs.iaasReserved.size})`,
      data: costs.iaasReserved,
    },
    {
      key: 'paas',
      label: 'PaaS',
      data: costs.paas,
    },
    {
      key: 'saas',
      label: 'SaaS',
      data: costs.saas,
    },
    {
      key: 'onPrem',
      label: `On-premise (${costs.onPrem.servers} ${
        costs.onPrem.servers === 1 ? 'server' : 'servers'
      })`,
      data: costs.onPrem,
    },
  ];

  const minTotal = Math.min(...rows.map((r) => r.data.total));

  return (
    <section className="card">
      <h2 style={{ marginTop: 0 }}>30-Day Cost Comparison</h2>
      <div className="table-scroll">
        <table className="cost-table">
          <thead>
            <tr>
              <th>Model</th>
              <th>Compute</th>
              <th>Storage</th>
              <th>Transfer</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isCheapest = row.data.total === minTotal;
              return (
                <tr key={row.key} className={isCheapest ? 'row-cheapest' : ''}>
                  <td>
                    <span>{row.label}</span>
                    {isCheapest && <span className="cheapest-badge">Cheapest</span>}
                  </td>
                  <td>{formatINR(row.data.compute)}</td>
                  <td>{formatINR(row.data.storage)}</td>
                  <td>{formatINR(row.data.transfer)}</td>
                  <td>
                    <strong>{formatINR(row.data.total)}</strong>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ marginBottom: 0, marginTop: '0.75rem', fontSize: '0.88rem' }}>
        Note: The recommendation follows our rules and may differ from the cheapest option.
      </p>
    </section>
  );
}
