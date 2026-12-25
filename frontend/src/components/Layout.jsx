import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { getHealth } from '../api.js';

export default function Layout() {
  const [status, setStatus] = useState('checking');
  const [commit, setCommit] = useState('');

  useEffect(() => {
    let active = true;
    getHealth()
      .then((data) => {
        if (!active) return;
        setCommit(data?.commit || 'unknown');
        setStatus('connected');
      })
      .catch(() => {
        if (!active) return;
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  let statusText = 'Backend: checking...';
  if (status === 'connected') {
    statusText = `Backend: connected (commit ${commit})`;
  } else if (status === 'error') {
    statusText = 'Backend: not reachable';
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <Link to="/" className="brand">
            CloudWise
          </Link>
          <nav className="nav-links" aria-label="Main navigation">
            <NavLink to="/" end className="nav-link">
              New Estimate
            </NavLink>
            <NavLink to="/scenarios" className="nav-link">
              Saved Scenarios
            </NavLink>
            <NavLink to="/compare" className="nav-link">
              Compare
            </NavLink>
            <NavLink to="/how-we-decide" className="nav-link">
              How we decide
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span>CloudWise Advisor</span>
          <span>{statusText}</span>
        </div>
      </footer>
    </div>
  );
}
