// The Express app: middleware first, then one router per resource,
// then the 404 answer for any other address.
// server.js starts it. The tests import it without starting a server.
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { CLIENT_ORIGIN } from './config.js';
import authRouter from './routes/auth.js';
import itemsRouter from './routes/items.js';
import uploadsRouter from './routes/uploads.js';
import matchesRouter from './routes/matches.js';
import claimsRouter from './routes/claims.js';
import messagesRouter from './routes/messages.js';
import adminRouter from './routes/admin.js';

const app = express();

// Safe HTTP headers
app.use(helmet());

// Only our React app may call the API from a browser
app.use(cors({ origin: CLIENT_ORIGIN }));

// Read JSON request bodies into req.body
app.use(express.json());

// Rate limits are added here in feature 9 (hardening)

// Quick check that the API is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// One router per resource
app.use('/api/auth', authRouter);
app.use('/api/items', itemsRouter);
app.use('/api/uploads', uploadsRouter);
app.use('/api/matches', matchesRouter);
app.use('/api/claims', claimsRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/admin', adminRouter);

// Any address that no router answered
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// If a route throws, answer with JSON instead of crashing.
// Express 5 sends errors from async routes here by itself.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error, please try again' });
});

export default app;
