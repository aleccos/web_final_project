// Lets the request through only when it has a valid login token.
// Use it like this: router.post('/', requireAuth, async (req, res) => { ... });
// After it runs, req.userId is the id of the logged-in user. Feature 1 Auth (Alex).
import { verifyToken } from '../auth/token.js';

export function requireAuth(req, res, next) {
  // The header looks like this: "Authorization: Bearer <token>"
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please log in first' });
  }

  const token = header.slice('Bearer '.length);
  try {
    const payload = verifyToken(token);
    req.userId = payload.sub;
    next();
  } catch (err) {
    // jwt.verify throws when the token is fake or expired
    console.log('Token refused:', err.message);
    return res.status(401).json({ error: 'Your session has expired, please log in again' });
  }
}
