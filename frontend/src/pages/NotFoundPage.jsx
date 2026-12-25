import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="card">
      <h1>Page Not Found</h1>
      <p className="muted">The page you requested does not exist.</p>
      <Link to="/">Go back to New Estimate</Link>
    </section>
  );
}
