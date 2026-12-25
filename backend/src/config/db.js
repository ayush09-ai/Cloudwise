// import mongoose from 'mongoose';

// export async function connectDB() {
//   const uri = process.env.MONGODB_URI;
//   if (!uri) {
//     console.error('MongoDB connection failed: MONGODB_URI is not set.');
//     process.exit(1);
//   }

//   try {
//     await mongoose.connect(uri);
//     console.log('MongoDB connected');
//   } catch (err) {
//     console.error('MongoDB connection failed:', err.message);
//     process.exit(1);
//   }
// }


import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('MONGODB_URI is not set.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('Error name:', err.name);

    if (err.reason?.servers) {
      for (const [host, server] of err.reason.servers) {
        const cause = server.error?.cause;

        console.error('Host:', host);
        console.error('Error type:', server.error?.name);
        console.error('Cause:', cause?.name);
        console.error('Code:', cause?.code);
      }
    }

    process.exit(1);
  }
}