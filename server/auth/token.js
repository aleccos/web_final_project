// Creates and checks the login tokens (JWT). Feature 1 Auth (Alex).
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config.js';

// The token holds the user's id in "sub" and stops working after 1 hour
export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, JWT_SECRET, { expiresIn: '1h' });
}

// Returns what is inside the token, or throws if it is fake or expired
export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}
