// Routes under /api/auth: sign up and log in. Feature 1 Auth (Alex).
import express from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { User } from '../models/User.js';
import { signToken } from '../auth/token.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const USJ_DOMAIN = '@net.usj.edu.lb';

// What the signup form must send
const signupSchema = z.object({
  name: z.string({ error: 'Name is required' }).trim().min(1, { error: 'Name is required' }).max(100, { error: 'Name is too long' }),
  email: z
    .string({ error: 'Email is required' })
    .trim()
    .toLowerCase()
    .email({ error: 'Enter a valid email address' })
    .endsWith(USJ_DOMAIN, { error: `Use your USJ email (ending with ${USJ_DOMAIN})` }),
  // bcrypt only reads the first 72 characters, so longer passwords are refused
  password: z
    .string({ error: 'Password is required' })
    .min(8, { error: 'Password must be at least 8 characters' })
    .max(72, { error: 'Password must be at most 72 characters' }),
});

// What the login form must send
const loginSchema = z.object({
  email: z.string({ error: 'Email is required' }).trim().toLowerCase(),
  password: z.string({ error: 'Password is required' }),
});

// The user fields that are safe to send back (never passwordHash)
function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

// POST /api/auth/signup: create an account, then log the person in
router.post('/signup', validate(signupSchema), async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });

  res.status(201).json({ token: signToken(user._id), user: publicUser(user) });
});

// POST /api/auth/login: check the email and password, then send a token
router.post('/login', validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  // Same message whether the email or the password is wrong,
  // so nobody can find out which emails have an account
  const passwordOk = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!passwordOk) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  res.json({ token: signToken(user._id), user: publicUser(user) });
});

export default router;
