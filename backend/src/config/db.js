import mongoose from 'mongoose';

let isConnected = false;

export const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.includes('YOUR_MONGODB')) {
    console.warn('⚠️ [MongoDB] MONGODB_URI is not configured. NEXORA AI will run in transient session mode.');
    isConnected = false;
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    console.log(`✅ [MongoDB] Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`❌ [MongoDB] Connection error: ${error.message}`);
    isConnected = false;
    return false;
  }
};

export const getDBStatus = () => ({
  connected: isConnected,
  host: isConnected ? mongoose.connection.host : null,
  name: isConnected ? mongoose.connection.name : null,
});

