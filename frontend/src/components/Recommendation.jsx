import { Link } from 'react-router-dom';

export default function Recommendation({ recommendation }) {
  if (!recommendation) return null;

  const { serviceModel, deploymentModel, reasons = [] } = recommendation;

  return (
    <section className="card">
      <div className="section-header">
        <h2 style={{ margin: 0 }}>Recommendation</h2>
        <Link to="/how-we-decide" className="text-link">
          How we decide &rarr;
        </Link>
      </div>

      <div className="rec-grid">
        <article className="rec-card">
          <div className="stat-label">Service Model</div>
          <div className="rec-title">{serviceModel}</div>
          <p className="rec-reason">{reasons[0]}</p>
        </article>

        <article className="rec-card">
          <div className="stat-label">Deployment Model</div>
          <div className="rec-title">{deploymentModel}</div>
          <p className="rec-reason">{reasons[1]}</p>
        </article>
      </div>
    </section>
  );
}
