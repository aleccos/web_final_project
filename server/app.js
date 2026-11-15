// The Express app: middleware first, then one router per resource,
// then the 404 answer for any other address.
// server.js starts it. The tests import it without starting a server.
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { CLIENT_ORIGIN } from './config.js';
import authRouter from './routes/auth.js';
import itemsRouter from './routes/items.js';
import uploadsRouter from './routes/uploads.js';
import matchesRouter from './routes/matches.js';
import claimsRouter from './routes/claims.js';
import messagesRouter from './routes/messages.js';
import adminRouter from './routes/admin.js';

const app = express();

// Online, Render sits between the visitor and our API, so every request seems to
// come from Render. 'trust proxy' tells Express to read the visitor's real IP
// address from Render's X-Forwarded-For header, so the rate limits count each
// visitor separately. Only online: on a laptop nobody sits in between.
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Safe HTTP headers
app.use(helmet());

// Only our React app may call the API from a browser
app.use(cors({ origin: CLIENT_ORIGIN }));

// Read JSON request bodies into req.body.
// 10kb is plenty for our forms and refuses huge bodies sent to slow the server.
app.use(express.json({ limit: '10kb' }));

// Rate limits (ch21): how many requests one computer (IP address) may send.
// The whole API: 300 requests every 15 minutes is far more than a person needs.
const apiLimiter = rateLimit({
  windowMs: 15 * 60_000, // 15 minutes
  limit: 300,
  message: { error: 'Too many requests. Try again in a few minutes.' },
});

// Login and signup: 5 failed tries every 15 minutes, so nobody can guess passwords.
// skipSuccessfulRequests: a correct login does not count. This matters on campus,
// where many students share the same Wi-Fi and so the same IP address.
const authLimiter = rateLimit({
  windowMs: 15 * 60_000,
  limit: 5,
  skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Try again in 15 minutes.' },
});

app.use('/api', apiLimiter);
app.use('/api/auth', authLimiter);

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
  // Two mistakes from the client, found by express.json before any route runs
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'The request is too large' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body is not valid JSON' });
  }

  // Anything else is our bug: log it, and do not show the details to the user
  console.error(err);
  res.status(500).json({ error: 'Server error, please try again' });
});

export default app;
