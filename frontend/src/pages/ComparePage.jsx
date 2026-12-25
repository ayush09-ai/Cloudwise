import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getScenario, getScenarios } from '../api.js';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 2,
});

function formatINR(amount) {
  return `₹${inrFormatter.format(amount)}`;
}

function formatDiff(diff) {
  if (diff === 0) return '₹0';
  const sign = diff > 0 ? '+' : '-';
  return `${sign}₹${inrFormatter.format(Math.abs(diff))}`;
}

function summarizeInput(input) {
  const peak = input.traffic?.length ? Math.max(...input.traffic) : 0;
  const avg = input.traffic?.length
    ? (input.traffic.reduce((sum, v) => sum + v, 0) / input.traffic.length).toFixed(1)
    : 0;
  const flags = [
    input.osControl && 'OS control',
    input.dataOnCampus && 'On-campus',
    input.sharedWithColleges && 'Shared',
  ]
    .filter(Boolean)
    .join(', ');

  return { peak, avg, flags: flags || 'None' };
}

export default function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const idA = searchParams.get('a') || '';
  const idB = searchParams.get('b') || '';

  const [scenarios, setScenarios] = useState([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState('');

  const [scenarioA, setScenarioA] = useState(null);
  const [scenarioB, setScenarioB] = useState(null);
  const [pairLoading, setPairLoading] = useState(false);
  const [pairError, setPairError] = useState('');

  useEffect(() => {
    let active = true;
    getScenarios()
      .then((data) => {
        if (!active) return;
        setScenarios(Array.isArray(data) ? data : []);
        setListLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setListError(err.message || 'Failed to load saved scenarios.');
        setListLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!idA || !idB || idA === idB) {
      setScenarioA(null);
      setScenarioB(null);
      setPairError('');
      setPairLoading(false);
      return;
    }

    let active = true;
    setPairLoading(true);
    setPairError('');

    Promise.all([getScenario(idA), getScenario(idB)])
      .then(([a, b]) => {
        if (!active) return;
        setScenarioA(a);
        setScenarioB(b);
        setPairLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setScenarioA(null);
        setScenarioB(null);
        if (err.status === 404) {
          setPairError('One or both selected scenarios were not found.');
        } else {
          setPairError(err.message || 'Failed to load selected scenarios.');
        }
        setPairLoading(false);
      });

    return () => {
      active = false;
    };
  }, [idA, idB]);

  function updateSelection(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  }

  if (listLoading) {
    return <p className="card">Loading saved scenarios...</p>;
  }

  if (listError) {
    return <p className="error-box">{listError}</p>;
  }

  if (scenarios.length < 2) {
    return (
      <section className="card">
        <h1 style={{ marginTop: 0 }}>Compare Scenarios</h1>
        <p className="muted">
          You need at least 2 saved scenarios to compare. Currently saved: {scenarios.length}.
        </p>
        <Link to="/">Create an estimate and save it</Link>
      </section>
    );
  }

  const sameSelected = Boolean(idA && idB && idA === idB);

  const costRows =
    scenarioA && scenarioB
      ? [
          {
            label: 'On-demand IaaS',
            a: scenarioA.costs.iaasOnDemand.total,
            b: scenarioB.costs.iaasOnDemand.total,
          },
          {
            label: 'Reserved IaaS',
            a: scenarioA.costs.iaasReserved.total,
            b: scenarioB.costs.iaasReserved.total,
          },
          {
            label: 'PaaS',
            a: scenarioA.costs.paas.total,
            b: scenarioB.costs.paas.total,
          },
          {
            label: 'SaaS',
            a: scenarioA.costs.saas.total,
            b: scenarioB.costs.saas.total,
          },
          {
            label: 'On-premise',
            a: scenarioA.costs.onPrem.total,
            b: scenarioB.costs.onPrem.total,
          },
        ]
      : [];

  const summaryA = scenarioA ? summarizeInput(scenarioA.input) : null;
  const summaryB = scenarioB ? summarizeInput(scenarioB.input) : null;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <section className="card">
        <h1 style={{ marginTop: 0 }}>Compare Scenarios</h1>
        <div className="form-grid" style={{ marginBottom: 0 }}>
          <div className="field">
            <label htmlFor="select-a">Scenario A</label>
            <select
              id="select-a"
              value={idA}
              onChange={(e) => updateSelection('a', e.target.value)}
            >
              <option value="">-- Select Scenario A --</option>
              {scenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="select-b">Scenario B</label>
            <select
              id="select-b"
              value={idB}
              onChange={(e) => updateSelection('b', e.target.value)}
            >
              <option value="">-- Select Scenario B --</option>
              {scenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {sameSelected && (
          <p className="error-box" style={{ marginTop: '1rem', marginBottom: 0 }}>
            Please select two different scenarios to compare.
          </p>
        )}
      </section>

      {pairLoading && <p className="card">Loading comparison...</p>}
      {pairError && <p className="error-box">{pairError}</p>}

      {scenarioA && scenarioB && !pairLoading && !pairError && (
        <>
          <section className="card">
            <h2 style={{ marginTop: 0 }}>Inputs, Recommendation & Elasticity</h2>
            <div className="table-scroll">
              <table className="cost-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    <th>{scenarioA.name} (A)</th>
                    <th>{scenarioB.name} (B)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Users</td>
                    <td>{scenarioA.input.users}</td>
                    <td>{scenarioB.input.users}</td>
                  </tr>
                  <tr>
                    <td>Storage / Data-out</td>
                    <td>
                      {scenarioA.input.storageGB} GB / {scenarioA.input.dataOutGB} GB
                    </td>
                    <td>
                      {scenarioB.input.storageGB} GB / {scenarioB.input.dataOutGB} GB
                    </td>
                  </tr>
                  <tr>
                    <td>Traffic (Avg / Peak rps)</td>
                    <td>
                      {summaryA.avg} / {summaryA.peak}
                    </td>
                    <td>
                      {summaryB.avg} / {summaryB.peak}
                    </td>
                  </tr>
                  <tr>
                    <td>Constraints</td>
                    <td>{summaryA.flags}</td>
                    <td>{summaryB.flags}</td>
                  </tr>
                  <tr>
                    <td>Service Model</td>
                    <td>
                      <strong>{scenarioA.recommendation.serviceModel}</strong>
                    </td>
                    <td>
                      <strong>{scenarioB.recommendation.serviceModel}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>Deployment Model</td>
                    <td>
                      <strong>{scenarioA.recommendation.deploymentModel}</strong>
                    </td>
                    <td>
                      <strong>{scenarioB.recommendation.deploymentModel}</strong>
                    </td>
                  </tr>
                  <tr>
                    <td>IaaS Waste % / Saved / Breaches</td>
                    <td>
                      {scenarioA.costs.iaasOnDemand.scaling.wastePercent}% /{' '}
                      {formatINR(scenarioA.costs.iaasOnDemand.moneySaved)} /{' '}
                      {scenarioA.costs.iaasOnDemand.scaling.breachHours.length} hrs
                    </td>
                    <td>
                      {scenarioB.costs.iaasOnDemand.scaling.wastePercent}% /{' '}
                      {formatINR(scenarioB.costs.iaasOnDemand.moneySaved)} /{' '}
                      {scenarioB.costs.iaasOnDemand.scaling.breachHours.length} hrs
                    </td>
                  </tr>
                  <tr>
                    <td>PaaS Waste % / Saved / Breaches</td>
                    <td>
                      {scenarioA.costs.paas.scaling.wastePercent}% /{' '}
                      {formatINR(scenarioA.costs.paas.moneySaved)} /{' '}
                      {scenarioA.costs.paas.scaling.breachHours.length} hrs
                    </td>
                    <td>
                      {scenarioB.costs.paas.scaling.wastePercent}% /{' '}
                      {formatINR(scenarioB.costs.paas.moneySaved)} /{' '}
                      {scenarioB.costs.paas.scaling.breachHours.length} hrs
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h2 style={{ marginTop: 0 }}>30-Day Cost Comparison (B - A)</h2>
            <div className="table-scroll">
              <table className="cost-table">
                <thead>
                  <tr>
                    <th>Model</th>
                    <th>A: {scenarioA.name}</th>
                    <th>B: {scenarioB.name}</th>
                    <th>Diff (B - A)</th>
                    <th>Cheaper</th>
                  </tr>
                </thead>
                <tbody>
                  {costRows.map((row) => {
                    const diff = Number((row.b - row.a).toFixed(2));
                    let cheaper = 'Same';
                    if (diff < 0) cheaper = 'B cheaper';
                    else if (diff > 0) cheaper = 'A cheaper';

                    return (
                      <tr key={row.label}>
                        <td>{row.label}</td>
                        <td>{formatINR(row.a)}</td>
                        <td>{formatINR(row.b)}</td>
                        <td>{formatDiff(diff)}</td>
                        <td>
                          <strong>{cheaper}</strong>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
