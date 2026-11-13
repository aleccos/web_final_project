// Tests for feature 1 Auth (Alex).
// None of these reach the database: the bad requests are refused before it.
import { describe, it, expect } from 'vitest';
import express from 'express';
import request from 'supertest';
import app from '../app.js';
import { signToken, verifyToken } from '../auth/token.js';
import { requireAuth } from '../middleware/requireAuth.js';

describe('auth/token.js', () => {
  it('puts the user id in the token and reads it back', () => {
    const token = signToken('abc123');
    expect(verifyToken(token).sub).toBe('abc123');
  });

  it('refuses a fake token', () => {
    expect(() => verifyToken('not-a-real-token')).toThrow();
  });
});

describe('requireAuth', () => {
  // A tiny app with one protected route, only for this test
  const testApp = express();
  testApp.get('/private', requireAuth, (req, res) => {
    res.json({ userId: req.userId });
  });

  it('answers 401 without a token', async () => {
    const res = await request(testApp).get('/private');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Please log in first');
  });

  it('answers 401 with a fake token', async () => {
    const res = await request(testApp).get('/private').set('Authorization', 'Bearer fake');
    expect(res.status).toBe(401);
  });

  it('lets a valid token through and sets req.userId', async () => {
    const token = signToken('abc123');
    const res = await request(testApp).get('/private').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ userId: 'abc123' });
  });
});

describe('POST /api/auth/signup', () => {
  it('refuses an email that is not a USJ email', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ name: 'Rita Khoury', email: 'rita@gmail.com', password: 'longenough' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch('USJ email');
  });

  it('refuses a password shorter than 8 characters', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({ name: 'Rita Khoury', email: 'rita.khoury@net.usj.edu.lb', password: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Password must be at least 8 characters');
  });
});

describe('POST /api/auth/login', () => {
  it('refuses a request without a password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'rita.khoury@net.usj.edu.lb' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Password is required');
  });
});
