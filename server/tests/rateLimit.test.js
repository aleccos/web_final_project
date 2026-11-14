// Brute force check from the ch21 lab: many wrong logins in a row get refused.
// Feature 9 Hardening (Alex).
// Each test file gets a fresh copy of the app, so the counter starts at 0 here.
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('login rate limit', () => {
  it('answers 429 after 5 failed tries', async () => {
    // A login without a password fails with 400 and counts as a failed try.
    // It is refused before the database, so no database is needed.
    const badLogin = { email: 'rita.khoury@net.usj.edu.lb' };

    for (let i = 0; i < 5; i += 1) {
      const res = await request(app).post('/api/auth/login').send(badLogin);
      expect(res.status).toBe(400);
    }

    const res = await request(app).post('/api/auth/login').send(badLogin);
    expect(res.status).toBe(429);
    expect(res.body.error).toBe('Too many attempts. Try again in 15 minutes.');
  });

  it('does not limit the other routes as strictly', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });
});
