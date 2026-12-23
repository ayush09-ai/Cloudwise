import { Router } from 'express';
import { execSync } from 'node:child_process';

function resolveCommitHash() {
  if (process.env.RENDER_GIT_COMMIT) {
    return process.env.RENDER_GIT_COMMIT.slice(0, 7);
  }
  try {
    return execSync('git rev-parse --short=7 HEAD', { encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

const commitHash = resolveCommitHash();
const router = Router();

router.get('/', (req, res) => {
  res.json({
    roll_no: String(process.env.ROLL_NO || ''),
    problem: 2,
    commit: commitHash,
  });
});

export default router;
