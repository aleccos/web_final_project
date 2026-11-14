// Tests for feature 3 Match suggestions (Selim).
// vi.spyOn replaces the Item model's database calls, so no database is needed.
import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { Item } from '../models/Item.js';
import { signToken } from '../auth/token.js';

const USER_ID = '6731f0aa0000000000000001';
const ITEM_ID = '6731f0aa00000000000000a1';
const token = signToken(USER_ID);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('GET /api/matches/:itemId', () => {
  it('answers 401 without a token', async () => {
    const res = await request(app).get(`/api/matches/${ITEM_ID}`);
    expect(res.status).toBe(401);
  });

  it('answers 404 when the item is not the user\'s', async () => {
    const findOne = vi.spyOn(Item, 'findOne').mockResolvedValue(null);
    const res = await request(app).get(`/api/matches/${ITEM_ID}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
    expect(findOne).toHaveBeenCalledWith({ _id: ITEM_ID, userId: USER_ID });
  });

  it('answers 400 for a found item', async () => {
    vi.spyOn(Item, 'findOne').mockResolvedValue({ type: 'found' });
    const res = await request(app).get(`/api/matches/${ITEM_ID}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Matches are only for lost items');
  });

  it('looks for open found items, same category and campus, 7 days around the date', async () => {
    vi.spyOn(Item, 'findOne').mockResolvedValue({
      type: 'lost',
      category: 'Electronics',
      campus: 'CST',
      date: new Date('2026-11-11T00:00:00.000Z'),
    });
    const sort = vi.fn().mockResolvedValue([]);
    const find = vi.spyOn(Item, 'find').mockReturnValue({ sort });

    const res = await request(app).get(`/api/matches/${ITEM_ID}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    const filter = find.mock.calls[0][0];
    expect(filter).toMatchObject({ type: 'found', status: 'open', category: 'Electronics', campus: 'CST' });
    expect(filter.date.$gte.toISOString()).toBe('2026-11-04T00:00:00.000Z');
    expect(filter.date.$lte.toISOString()).toBe('2026-11-18T00:00:00.000Z');
  });
});
