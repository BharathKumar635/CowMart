import dns from 'dns';
import mongoose from 'mongoose';

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in server/.env');
  }

  // Keep dbName explicit so Atlas URIs without a trailing database name still target 'dairynest'
  const options = { dbName: 'dairynest' };

  try {
    await mongoose.connect(mongoUri, options);
  } catch (err) {
    // Some local DNS resolvers refuse SRV record lookups for mongodb+srv:// URIs
    const isSrvLookupFailure =
      mongoUri.startsWith('mongodb+srv://') &&
      (err.syscall === 'querySrv' || err.code === 'ECONNREFUSED');

    if (!isSrvLookupFailure) {
      throw err;
    }

    dns.setServers(['8.8.8.8', '1.1.1.1']);
    await mongoose.connect(mongoUri, options);
  }

  console.log(`MongoDB connected: ${mongoose.connection.name}`);
}
