import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { postEstimate, saveScenario } from '../api.js';
import CostTable from '../components/CostTable.jsx';
import ElasticityChart from '../components/ElasticityChart.jsx';
import Recommendation from '../components/Recommendation.jsx';
import BonusInsights from '../components/BonusInsights.jsx';
import { formatHourLabel, TRAFFIC_TEMPLATES } from '../templates.js';

function parseStrictNumber(raw) {
  if (typeof raw !== 'string' || raw.trim() === '') return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
}

export default function NewEstimatePage() {
  const navigate = useNavigate();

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
  const [isDirty, setIsDirty] = useState(false);

  const [scenarioName, setScenarioName] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  function markDirty() {
    if (result) {
      setIsDirty(true);
    }
  }

  function handleTemplateChange(e) {
    const key = e.target.value;
    setTemplateKey(key);
    if (TRAFFIC_TEMPLATES[key]) {
      setTraffic(TRAFFIC_TEMPLATES[key].values.map(String));
    }
    markDirty();
  }

  function handleHourChange(index, value) {
    setTemplateKey('custom');
    setTraffic((prev) => prev.map((item, i) => (i === index ? value : item)));
    markDirty();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaveError('');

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
      setIsDirty(false);
    } catch (err) {
      setResult(null);
      setError(err.message || 'Failed to calculate estimate.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!result || isDirty || saving) return;

    setSaveError('');
    const trimmed = scenarioName.trim();
    if (!trimmed) {
      setSaveError('Please enter a scenario name.');
      return;
    }
    if (trimmed.length > 60) {
      setSaveError('Scenario name must be at most 60 characters.');
      return;
    }

    setSaving(true);
    try {
      const saved = await saveScenario({
        ...result.input,
        name: trimmed,
      });
      navigate(`/scenario/${saved.id}`);
    } catch (err) {
      setSaveError(err.message || 'Failed to save scenario.');
      setSaving(false);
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
                onChange={(e) => {
                  setUsers(e.target.value);
                  markDirty();
                }}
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
                onChange={(e) => {
                  setStorageGB(e.target.value);
                  markDirty();
                }}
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
                onChange={(e) => {
                  setDataOutGB(e.target.value);
                  markDirty();
                }}
              />
            </div>
          </div>

          <div className="checkbox-row">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={osControl}
                onChange={(e) => {
                  setOsControl(e.target.checked);
                  markDirty();
                }}
              />
              OS-level control needed
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={dataOnCampus}
                onChange={(e) => {
                  setDataOnCampus(e.target.checked);
                  markDirty();
                }}
              />
              Data must stay on campus
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={sharedWithColleges}
                onChange={(e) => {
                  setSharedWithColleges(e.target.checked);
                  markDirty();
                }}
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
        <>
          <Recommendation recommendation={result.recommendation} />
          <CostTable costs={result.costs} />
          <ElasticityChart costs={result.costs} />
          <BonusInsights costs={result.costs} />

          <section className="card">
            <h2 style={{ marginTop: 0 }}>Save This Scenario</h2>
            <form onSubmit={handleSave} noValidate>
              <div className="save-row">
                <div className="field">
                  <label htmlFor="scenario-name">Scenario name</label>
                  <input
                    id="scenario-name"
                    type="text"
                    maxLength={60}
                    placeholder="e.g. College ERP - Peak Semester"
                    value={scenarioName}
                    onChange={(e) => setScenarioName(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving || isDirty}
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>

              {isDirty && (
                <p className="muted" style={{ marginBottom: 0, marginTop: '0.6rem' }}>
                  Inputs changed — click Get Estimate to recalculate before saving.
                </p>
              )}

              {saveError && (
                <p className="error-box" style={{ marginBottom: 0, marginTop: '0.75rem' }}>
                  {saveError}
                </p>
              )}
            </form>
          </section>
        </>
      )}
    </div>
  );
}
