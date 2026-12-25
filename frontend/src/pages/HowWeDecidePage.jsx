import { useEffect, useState } from 'react';
import { getRules } from '../api.js';

export default function HowWeDecidePage() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getRules()
      .then((data) => {
        if (!active) return;
        setRules(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || 'Could not load decision rules.');
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <h1>How we decide</h1>
      <p className="muted">
        CloudWise checks these rules in order to recommend a service model and a deployment model.
      </p>

      {loading && <p className="card">Loading decision rules...</p>}
      {error && <p className="error-box">{error}</p>}

      {!loading && !error && (
        <div className="rule-list">
          {rules.map((rule, index) => (
            <article key={`${rule.category}-${rule.outcome}-${index}`} className="rule-item">
              <div className="rule-meta">
                <span className="badge">{rule.category}</span>
                <strong>
                  {index + 1}. {rule.outcome}
                </strong>
              </div>
              <p style={{ margin: '0.25rem 0 0' }}>{rule.description}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
