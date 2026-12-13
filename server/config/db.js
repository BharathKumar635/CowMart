import dns from 'dns';
import mongoose from 'mongoose';

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in server/.env');
  }

  try {
    await mongoose.connect(mongoUri, {
      dbName: 'dairynest',
    });
  } catch (err) {
    const isSrvLookupFailure =
      mongoUri.startsWith('mongodb+srv://') &&
      (err.syscall === 'querySrv' || err.code === 'ECONNREFUSED');

    if (!isSrvLookupFailure) {
      throw err;
    }

    dns.setServers(['8.8.8.8', '1.1.1.1']);
    await mongoose.connect(mongoUri, {
      dbName: 'dairynest',
    });
  }

  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}
