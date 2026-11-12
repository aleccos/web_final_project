// Starts the API: connects to MongoDB first, then listens for requests.
import mongoose from 'mongoose';
import app from './app.js';
import { PORT, MONGODB_URI } from './config.js';

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    process.exit(1);
  }
}

start();
