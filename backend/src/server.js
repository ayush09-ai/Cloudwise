// import app from './app.js';
// import config from './config/index.js';
// import { connectDB } from './config/db.js';

// async function startServer() {
//   await connectDB();
//   app.listen(config.port, () => {
//     console.log(`CloudWise backend listening on port ${config.port}`);
//   });
// }

// startServer();


// import dns from 'node:dns';
// import app from './app.js';
// import config from './config/index.js';
// import { connectDB } from './config/db.js';

// // DNS fix for MongoDB Atlas
// dns.setServers(['1.1.1.1', '8.8.8.8']);

// async function startServer() {
//   await connectDB();
//   app.listen(config.port, () => {
//     console.log(`CloudWise backend listening on port ${config.port}`);
//   });
// }

// startServer();

import 'dotenv/config';
import dns from 'node:dns';
import app from './app.js';
import config from './config/index.js';
import { connectDB } from './config/db.js';

dns.setServers(['1.1.1.1', '8.8.8.8']);

async function startServer() {
  await connectDB();
  app.listen(config.port, () => {
    console.log(`CloudWise backend listening on port ${config.port}`);
  });
}

startServer();