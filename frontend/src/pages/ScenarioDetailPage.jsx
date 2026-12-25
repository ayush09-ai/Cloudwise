import { useParams } from 'react-router-dom';

export default function ScenarioDetailPage() {
  const { id } = useParams();
  return (
    <section className="card">
      <h1>Scenario Details</h1>
      <p className="muted">Scenario ID: {id}</p>
    </section>
  );
}
