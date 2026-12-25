import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getScenario } from '../api.js';
import CostTable from '../components/CostTable.jsx';
import ElasticityChart from '../components/ElasticityChart.jsx';
import Recommendation from '../components/Recommendation.jsx';
import BonusInsights from '../components/BonusInsights.jsx';

export default function ScenarioDetailPage() {
  const { id } = useParams();
  const [scenario, setScenario] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setScenario(null);

    getScenario(id)
      .then((data) => {
        if (!active) return;
        setScenario(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status === 404) {
          setError('Scenario not found');
        } else {
          setError(err.message || 'Failed to load scenario.');
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (loading) {
    return <p className="card">Loading scenario...</p>;
  }

  if (error) {
    return (
      <section className="card">
        <p className="error-box" style={{ marginTop: 0 }}>
          {error}
        </p>
        <Link to="/scenarios">Back to Saved Scenarios</Link>
      </section>
    );
  }

  const { input, recommendation, costs, name, createdAt } = scenario;
  const peakRps = input.traffic?.length ? Math.max(...input.traffic) : 0;
  const avgRps = input.traffic?.length
    ? (input.traffic.reduce((a, b) => a + b, 0) / input.traffic.length).toFixed(1)
    : 0;

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <section className="card">
        <div className="section-header" style={{ marginBottom: '0.5rem' }}>
          <div>
            <h1 style={{ margin: 0 }}>{name}</h1>
            <p className="muted" style={{ margin: '0.25rem 0 0', fontSize: '0.88rem' }}>
              Saved on {new Date(createdAt).toLocaleString()}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }} className="no-print">
            <button type="button" className="btn-secondary" onClick={handleCopyLink}>
              {copied ? 'Copied!' : 'Copy link'}
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => window.print()}
            >
              Export PDF
            </button>
          </div>
        </div>

        <div className="summary-grid">
          <div className="stat-box">
            <div className="stat-label">Users</div>
            <div className="stat-value">{input.users}</div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Storage / Data-out</div>
            <div className="stat-value">
              {input.storageGB} GB / {input.dataOutGB} GB
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Traffic (Avg / Peak)</div>
            <div className="stat-value">
              {avgRps} / {peakRps} rps
            </div>
          </div>
          <div className="stat-box">
            <div className="stat-label">Constraints</div>
            <div style={{ fontSize: '0.88rem', marginTop: '0.25rem' }}>
              {[
                input.osControl && 'OS control',
                input.dataOnCampus && 'On-campus data',
                input.sharedWithColleges && 'Shared with colleges',
              ]
                .filter(Boolean)
                .join(', ') || 'None'}
            </div>
          </div>
        </div>
      </section>

      <Recommendation recommendation={recommendation} />
      <CostTable costs={costs} />
      <ElasticityChart costs={costs} />
      <BonusInsights costs={costs} />
    </div>
  );
}
