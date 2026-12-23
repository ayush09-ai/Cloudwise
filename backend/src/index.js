require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

/**
 * Health check endpoint returning student roll number, problem number, and git commit.
 */
app.get('/health', (req, res) => {
  res.json({
    roll_no: process.env.ROLL_NO || 'NOT_SET',
    problem: 2,
    commit: process.env.RENDER_GIT_COMMIT || process.env.GIT_COMMIT || 'local',
  });
});

app.listen(PORT, () => {
  console.log(`CloudWise backend listening on port ${PORT}`);
});
