import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getScenarios } from '../api.js';

export default function SavedScenariosPage() {
  const [scenarios, setScenarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getScenarios()
      .then((data) => {
        if (!active) return;
        setScenarios(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Failed to load scenarios.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <div className="section-header">
        <h1 style={{ margin: 0 }}>Saved Scenarios</h1>
        <Link to="/" className="text-link">
          + New Estimate
        </Link>
      </div>

      {loading && <p className="card">Loading saved scenarios...</p>}
      {error && <p className="error-box">{error}</p>}

      {!loading && !error && scenarios.length === 0 && (
        <div className="card">
          <p className="muted" style={{ marginTop: 0 }}>
            No saved scenarios yet.
          </p>
          <Link to="/">Create your first estimate</Link>
        </div>
      )}

      {!loading && !error && scenarios.length > 0 && (
        <div className="scenario-list">
          {scenarios.map((scenario) => (
            <Link
              key={scenario.id}
              to={`/scenario/${scenario.id}`}
              className="scenario-item"
            >
              <strong>{scenario.name}</strong>
              <span className="muted" style={{ fontSize: '0.88rem' }}>
                {new Date(scenario.createdAt).toLocaleString()}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
