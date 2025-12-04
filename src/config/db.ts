import mongoose from 'mongoose';
import { config } from './env';

const connectDB = async () => {
  try {
    await mongoose.connect(config.mongodb.uri);
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    process.exit(1);
  }
};

export default connectDB;

mongoose.connection.on('connected', () => {
  console.log('📡 Mongoose connected to DB');
});

mongoose.connection.on('error', (err) => {
  console.error(`❌ Mongoose connection error: ${err}`);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️ Mongoose disconnected');
});

// Only set up process handlers in non-serverless environments
if (config.env !== 'production' || process.env.VERCEL !== '1') {
  process.on('SIGINT', async () => {
    await mongoose.connection.close();
    console.log('🔌 Mongoose connection closed due to app termination');
    process.exit(0);
  });
}
