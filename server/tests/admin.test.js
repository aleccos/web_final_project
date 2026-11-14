// Tests for requireAdmin. Feature 7 Admin (Alex).
// vi.spyOn replaces User.findById for one test, so no database is needed.
import { describe, it, expect, vi, afterEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import { User } from '../models/User.js';
import { signToken } from '../auth/token.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

// A tiny app with one admin-only route, only for this test
const testApp = express();
testApp.get('/admin-only', requireAuth, requireAdmin, (req, res) => {
  res.json({ ok: true });
});

const token = signToken('6731f0aa0000000000000001');

afterEach(() => {
  vi.restoreAllMocks();
});

describe('requireAdmin', () => {
  it('answers 403 for a normal user', async () => {
    vi.spyOn(User, 'findById').mockResolvedValue({ role: 'user' });
    const res = await request(testApp).get('/admin-only').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Only campus security staff can do this');
  });

  it('answers 403 when the user no longer exists', async () => {
    vi.spyOn(User, 'findById').mockResolvedValue(null);
    const res = await request(testApp).get('/admin-only').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('lets an admin through', async () => {
    vi.spyOn(User, 'findById').mockResolvedValue({ role: 'admin' });
    const res = await request(testApp).get('/admin-only').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  it('answers 401 before checking the role when there is no token', async () => {
    const res = await request(testApp).get('/admin-only');
    expect(res.status).toBe(401);
  });
});
