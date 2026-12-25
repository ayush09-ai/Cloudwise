import { useState } from 'react';
import { postEstimate } from '../api.js';
import { formatHourLabel, TRAFFIC_TEMPLATES } from '../templates.js';

function parseStrictNumber(raw) {
  if (typeof raw !== 'string' || raw.trim() === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

export default function NewEstimatePage() {
  const [users, setUsers] = useState('200');
  const [storageGB, setStorageGB] = useState('100');
  const [dataOutGB, setDataOutGB] = useState('50');
  const [osControl, setOsControl] = useState(false);
  const [dataOnCampus, setDataOnCampus] = useState(false);
  const [sharedWithColleges, setSharedWithColleges] = useState(false);
  const [templateKey, setTemplateKey] = useState('erp');
  const [traffic, setTraffic] = useState(
    TRAFFIC_TEMPLATES.erp.values.map(String)
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  function handleTemplateChange(e) {
    const key = e.target.value;
    setTemplateKey(key);
    if (TRAFFIC_TEMPLATES[key]) {
      setTraffic(TRAFFIC_TEMPLATES[key].values.map(String));
    }
  }

  function handleHourChange(index, value) {
    setTemplateKey('custom');
    setTraffic((prev) => prev.map((item, i) => (i === index ? value : item)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const parsedUsers = parseStrictNumber(users);
    if (parsedUsers === null || !Number.isInteger(parsedUsers) || parsedUsers < 1) {
      setError('Users must be a whole number of at least 1.');
      return;
    }

    const parsedStorage = parseStrictNumber(storageGB);
    if (parsedStorage === null || parsedStorage < 0) {
      setError('Storage (GB) must be a number 0 or greater.');
      return;
    }

    const parsedDataOut = parseStrictNumber(dataOutGB);
    if (parsedDataOut === null || parsedDataOut < 0) {
      setError('Data-out (GB) must be a number 0 or greater.');
      return;
    }

    const parsedTraffic = [];
    for (let i = 0; i < 24; i += 1) {
      const val = parseStrictNumber(traffic[i]);
      if (val === null || val < 0) {
        setError(`Traffic at ${formatHourLabel(i)} must be a number 0 or greater.`);
        return;
      }
      parsedTraffic.push(val);
    }

    setLoading(true);
    try {
      const data = await postEstimate({
        users: parsedUsers,
        storageGB: parsedStorage,
        dataOutGB: parsedDataOut,
        osControl,
        dataOnCampus,
        sharedWithColleges,
        traffic: parsedTraffic,
      });
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err.message || 'Failed to calculate estimate.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <section className="card">
        <h1 style={{ marginTop: 0 }}>New Workload Estimate</h1>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="users">Users</label>
              <input
                id="users"
                type="number"
                min="1"
                step="1"
                value={users}
                onChange={(e) => setUsers(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="storageGB">Storage (GB)</label>
              <input
                id="storageGB"
                type="number"
                min="0"
                step="any"
                value={storageGB}
                onChange={(e) => setStorageGB(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="dataOutGB">Data-out (GB)</label>
              <input
                id="dataOutGB"
                type="number"
                min="0"
                step="any"
                value={dataOutGB}
                onChange={(e) => setDataOutGB(e.target.value)}
              />
            </div>
          </div>

          <div className="checkbox-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={osControl}
                onChange={(e) => setOsControl(e.target.checked)}
              />
              OS-level control needed
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={dataOnCampus}
                onChange={(e) => setDataOnCampus(e.target.checked)}
              />
              Data must stay on campus
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={sharedWithColleges}
                onChange={(e) => setSharedWithColleges(e.target.checked)}
              />
              Shared with other colleges
            </label>
          </div>

          <div className="traffic-header">
            <strong>24-Hour Traffic Curve (requests/sec)</strong>
            <div className="field" style={{ flexDirection: 'row', alignItems: 'center' }}>
              <label htmlFor="template">Template:</label>
              <select id="template" value={templateKey} onChange={handleTemplateChange}>
                <option value="erp">{TRAFFIC_TEMPLATES.erp.label}</option>
                <option value="food">{TRAFFIC_TEMPLATES.food.label}</option>
                <option value="flat">{TRAFFIC_TEMPLATES.flat.label}</option>
                <option value="custom">Custom</option>
              </select>
            </div>
          </div>

          <div className="traffic-grid">
            {traffic.map((val, index) => (
              <div key={index} className="hour-cell">
                <label htmlFor={`hour-${index}`}>{formatHourLabel(index)}</label>
                <input
                  id={`hour-${index}`}
                  type="number"
                  min="0"
                  step="any"
                  value={val}
                  onChange={(e) => handleHourChange(index, e.target.value)}
                />
              </div>
            ))}
          </div>

          {error && (
            <p className="error-box" style={{ marginBottom: '1rem' }}>
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Estimating...' : 'Get Estimate'}
          </button>

          {loading && (
            <p className="muted" style={{ marginTop: '0.6rem' }}>
              Calculating estimate... (server may take a minute to wake up)
            </p>
          )}
        </form>
      </section>

      {result && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Recommendation & 30-Day Totals</h2>
          <p>
            <strong>Service Model:</strong> {result.recommendation.serviceModel}
            {' | '}
            <strong>Deployment Model:</strong> {result.recommendation.deploymentModel}
          </p>

          <div className="summary-grid">
            <div className="stat-box">
              <div className="stat-label">
                On-demand IaaS ({result.costs.iaasOnDemand.size})
              </div>
              <div className="stat-value">₹{result.costs.iaasOnDemand.total}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">
                Reserved IaaS ({result.costs.iaasReserved.size})
              </div>
              <div className="stat-value">₹{result.costs.iaasReserved.total}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">PaaS</div>
              <div className="stat-value">₹{result.costs.paas.total}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">SaaS</div>
              <div className="stat-value">₹{result.costs.saas.total}</div>
            </div>
            <div className="stat-box">
              <div className="stat-label">On-premise</div>
              <div className="stat-value">₹{result.costs.onPrem.total}</div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
