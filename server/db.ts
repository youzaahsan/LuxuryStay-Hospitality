import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer: MongoMemoryServer | null = null;

export async function connectDB(): Promise<void> {
  const uri = process.env.MONGODB_URI;

  if (uri && uri !== 'mongodb://localhost:27017/luxurystay') {
    try {
      console.log('Connecting to provided MONGODB_URI...');
      await mongoose.connect(uri);
      console.log('Connected to MongoDB via MONGODB_URI successfully.');
      return;
    } catch (err) {
      console.warn('Failed to connect to MONGODB_URI, falling back to embedded MongoMemoryServer:', err);
    }
  }

  try {
    console.log('Starting in-memory MongoDB server...');
    mongoMemoryServer = await MongoMemoryServer.create();
    const mongoUri = mongoMemoryServer.getUri();
    await mongoose.connect(mongoUri);
    console.log('Connected to embedded MongoDB Memory Server successfully at:', mongoUri);
  } catch (err) {
    console.error('Error starting MongoDB Memory Server:', err);
    throw err;
  }
}
