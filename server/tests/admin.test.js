// Tests for requireAdmin and the admin routes. Feature 7 Admin (Alex).
// vi.spyOn replaces the models' database calls for one test, so no database is needed.
import { describe, it, expect, vi, afterEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import app from '../app.js';
import { User } from '../models/User.js';
import { Item } from '../models/Item.js';
import { Photo } from '../models/Photo.js';
import { Claim } from '../models/Claim.js';
import { Message } from '../models/Message.js';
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

describe('admin routes', () => {
  const ITEM_ID = '6731f0aa00000000000000a1';
  const PHOTO_ID = '6731f0aa00000000000000f1';

  // Pretend the logged-in user has this role
  function loginAs(role) {
    vi.spyOn(User, 'findById').mockResolvedValue({ role });
  }

  it('refuses the item list to a normal user', async () => {
    loginAs('user');
    const find = vi.spyOn(Item, 'find');
    const res = await request(app).get('/api/admin/items').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
    // The database was never asked
    expect(find).not.toHaveBeenCalled();
  });

  it('lists every item for an admin, returned ones included', async () => {
    loginAs('admin');
    // Item.find().sort().limit().populate() is a chain, so the fake returns the same chain
    const populate = vi.fn().mockResolvedValue([{ title: 'USJ student card', status: 'returned' }]);
    const limit = vi.fn().mockReturnValue({ populate });
    const sort = vi.fn().mockReturnValue({ limit });
    const find = vi.spyOn(Item, 'find').mockReturnValue({ sort });

    const res = await request(app).get('/api/admin/items').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    // No filter: unlike the public list, returned items are not hidden
    expect(find).toHaveBeenCalledWith();
    // The password is never sent with the poster
    expect(populate).toHaveBeenCalledWith('userId', 'name email');
  });

  it('deletes any item with its photo, its claims and their messages', async () => {
    loginAs('admin');
    vi.spyOn(Item, 'findByIdAndDelete').mockResolvedValue({ _id: ITEM_ID, photoUrl: `/api/uploads/${PHOTO_ID}` });
    const deletePhoto = vi.spyOn(Photo, 'deleteOne').mockResolvedValue({ deletedCount: 1 });
    // The item has two claims
    vi.spyOn(Claim, 'find').mockResolvedValue([{ _id: 'claim-1' }, { _id: 'claim-2' }]);
    const deleteMessages = vi.spyOn(Message, 'deleteMany').mockResolvedValue({ deletedCount: 3 });
    const deleteClaims = vi.spyOn(Claim, 'deleteMany').mockResolvedValue({ deletedCount: 2 });

    const res = await request(app).delete(`/api/admin/items/${ITEM_ID}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(204);
    expect(deletePhoto).toHaveBeenCalledWith({ _id: PHOTO_ID });
    // The messages of both claims, then the claims of this item
    expect(deleteMessages).toHaveBeenCalledWith({ claimId: { $in: ['claim-1', 'claim-2'] } });
    expect(deleteClaims).toHaveBeenCalledWith({ itemId: ITEM_ID });
  });

  it('answers 404 when the item is already gone', async () => {
    loginAs('admin');
    vi.spyOn(Item, 'findByIdAndDelete').mockResolvedValue(null);
    const res = await request(app).delete(`/api/admin/items/${ITEM_ID}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });

  it('answers 400 for an id that is not a MongoDB id', async () => {
    loginAs('admin');
    const res = await request(app).delete('/api/admin/items/not-an-id').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
  });
});
