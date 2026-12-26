import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';

const PORT = process.env.PORT || 5001;

const MONGO_URI =
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/todo-mini';

async function start() {
  while (true) {
    try {
      await mongoose.connect(MONGO_URI, {
        serverSelectionTimeoutMS: 5001
      });

      console.log('MongoDB connected');
      break;
    } catch (error) {
      console.error('Waiting for MongoDB:', error.message);
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend running on port ${PORT}`);
  });

  process.on('SIGTERM', () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  });
}

start();
