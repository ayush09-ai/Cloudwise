import { useEffect, useState } from 'react';
import { getHealth } from './api.js';

export default function App() {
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
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
      <h1>CloudWise</h1>
      <p>{statusText}</p>
    </main>
  );
}
