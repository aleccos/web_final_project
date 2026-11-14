// Tests for feature 2 Items (Selim).
// vi.spyOn replaces the Item model's database calls for one test, so no database is needed.
import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { Item } from '../models/Item.js';
import { Photo } from '../models/Photo.js';
import { signToken } from '../auth/token.js';

const USER_ID = '6731f0aa0000000000000001';
const ITEM_ID = '6731f0aa00000000000000a1';
const PHOTO_ID = '6731f0aa00000000000000f1';
const token = signToken(USER_ID);

// The path POST /api/uploads answers
const PHOTO = `/api/uploads/${PHOTO_ID}`;

// Yesterday as "YYYY-MM-DD", like a date input sends it
const YESTERDAY = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

// A correct found item. Pass changes to break one field.
function foundItem(changes = {}) {
  return {
    type: 'found',
    title: 'USJ student card',
    category: 'Cards and IDs',
    campus: 'CST',
    location: 'CST library, ground floor',
    date: YESTERDAY,
    photoUrl: PHOTO,
    verifyQuestion: "What is the student's major?",
    ...changes,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('GET /api/items', () => {
  // Item.find(filter).sort(...).limit(...) is a chain, so the fake returns the same chain
  function fakeFind(items) {
    const limit = vi.fn().mockResolvedValue(items);
    const sort = vi.fn().mockReturnValue({ limit });
    return vi.spyOn(Item, 'find').mockReturnValue({ sort });
  }

  it('hides returned items and lists the newest first', async () => {
    const find = fakeFind([]);
    const res = await request(app).get('/api/items');
    expect(res.status).toBe(200);
    expect(find).toHaveBeenCalledWith({ status: { $ne: 'returned' } });
  });

  it('uses only the filter values it knows', async () => {
    const find = fakeFind([]);
    await request(app).get('/api/items?type=found&campus=Paris&category=Keys');
    const filter = find.mock.calls[0][0];
    expect(filter.type).toBe('found');
    expect(filter.category).toBe('Keys');
    expect(filter.campus).toBeUndefined();
  });

  it('searches the text as normal letters, not as a pattern', async () => {
    const find = fakeFind([]);
    await request(app).get('/api/items?search=' + encodeURIComponent('fx.(991'));
    const pattern = find.mock.calls[0][0].$or[0].title;
    expect(pattern.test('Casio fx.(991 calculator')).toBe(true);
    expect(pattern.test('Casio fx-991 calculator')).toBe(false);
  });

  it('keeps items from the whole "to" day', async () => {
    const find = fakeFind([]);
    await request(app).get('/api/items?from=2026-11-01&to=2026-11-10');
    const { date } = find.mock.calls[0][0];
    expect(date.$gte.toISOString()).toBe('2026-11-01T00:00:00.000Z');
    expect(date.$lte.toISOString()).toBe('2026-11-10T23:59:59.999Z');
  });
});

describe('GET /api/items/mine', () => {
  it('answers 401 without a token', async () => {
    const res = await request(app).get('/api/items/mine');
    expect(res.status).toBe(401);
  });

  it('only asks for the logged-in user\'s items', async () => {
    const sort = vi.fn().mockResolvedValue([]);
    const find = vi.spyOn(Item, 'find').mockReturnValue({ sort });
    const res = await request(app).get('/api/items/mine').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(find).toHaveBeenCalledWith({ userId: USER_ID });
  });
});

describe('GET /api/items/:id', () => {
  it('answers 400 for an id that is not a MongoDB id', async () => {
    const res = await request(app).get('/api/items/not-an-id');
    expect(res.status).toBe(400);
  });

  it('answers 404 when the item does not exist', async () => {
    vi.spyOn(Item, 'findById').mockReturnValue({ populate: vi.fn().mockResolvedValue(null) });
    const res = await request(app).get(`/api/items/${ITEM_ID}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('This item does not exist or was removed');
  });
});

describe('POST /api/items', () => {
  it('answers 401 without a token', async () => {
    const res = await request(app).post('/api/items').send(foundItem());
    expect(res.status).toBe(401);
  });

  it('refuses a found item without a photo', async () => {
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send(foundItem({ photoUrl: '' }));
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('A found item needs a photo');
  });

  it('refuses a photo that was not uploaded with our form', async () => {
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send(foundItem({ photoUrl: 'https://example.com/card.jpg' }));
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Upload the photo with the form');
  });

  it('refuses a date in the future', async () => {
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send(foundItem({ date: '2099-01-01' }));
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('The date cannot be in the future');
  });

  it('takes the poster from the token and ignores userId and status in the body', async () => {
    const create = vi.spyOn(Item, 'create').mockImplementation(async (data) => ({ _id: ITEM_ID, ...data }));
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send(foundItem({ userId: '6731f0aa0000000000000999', status: 'returned' }));
    expect(res.status).toBe(201);
    const saved = create.mock.calls[0][0];
    expect(saved.userId).toBe(USER_ID);
    expect(saved.status).toBeUndefined();
  });

  it('does not keep a question on a lost item', async () => {
    const create = vi.spyOn(Item, 'create').mockImplementation(async (data) => data);
    const res = await request(app)
      .post('/api/items')
      .set('Authorization', `Bearer ${token}`)
      .send(foundItem({ type: 'lost', photoUrl: '', verifyQuestion: 'Should be dropped' }));
    expect(res.status).toBe(201);
    expect(create.mock.calls[0][0].verifyQuestion).toBe('');
  });
});

describe('PATCH /api/items/:id', () => {
  it('answers 404 for someone else\'s item', async () => {
    const findOne = vi.spyOn(Item, 'findOne').mockResolvedValue(null);
    const res = await request(app)
      .patch(`/api/items/${ITEM_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'returned' });
    expect(res.status).toBe(404);
    expect(findOne).toHaveBeenCalledWith({ _id: ITEM_ID, userId: USER_ID });
  });

  it('refuses any status other than returned', async () => {
    const res = await request(app)
      .patch(`/api/items/${ITEM_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'claimed' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('You can only mark the item as returned');
  });

  it('refuses to remove the photo of a found item', async () => {
    vi.spyOn(Item, 'findOne').mockResolvedValue({ type: 'found', save: vi.fn() });
    const res = await request(app)
      .patch(`/api/items/${ITEM_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ photoUrl: '' });
    expect(res.status).toBe(400);
  });

  it('marks the poster\'s item as returned', async () => {
    const item = { type: 'lost', status: 'open', save: vi.fn().mockResolvedValue() };
    vi.spyOn(Item, 'findOne').mockResolvedValue(item);
    const res = await request(app)
      .patch(`/api/items/${ITEM_ID}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'returned' });
    expect(res.status).toBe(200);
    expect(item.status).toBe('returned');
    expect(item.save).toHaveBeenCalled();
  });
});

describe('DELETE /api/items/:id', () => {
  it('deletes the poster\'s item and answers 204', async () => {
    const findOneAndDelete = vi.spyOn(Item, 'findOneAndDelete').mockResolvedValue({ _id: ITEM_ID });
    const res = await request(app).delete(`/api/items/${ITEM_ID}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(204);
    expect(findOneAndDelete).toHaveBeenCalledWith({ _id: ITEM_ID, userId: USER_ID });
  });

  it('also deletes the item\'s photo', async () => {
    vi.spyOn(Item, 'findOneAndDelete').mockResolvedValue({ _id: ITEM_ID, photoUrl: PHOTO });
    const deleteOne = vi.spyOn(Photo, 'deleteOne').mockResolvedValue({ deletedCount: 1 });
    const res = await request(app).delete(`/api/items/${ITEM_ID}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(204);
    expect(deleteOne).toHaveBeenCalledWith({ _id: PHOTO_ID, userId: USER_ID });
  });

  it('answers 404 when the item is not the poster\'s', async () => {
    vi.spyOn(Item, 'findOneAndDelete').mockResolvedValue(null);
    const res = await request(app).delete(`/api/items/${ITEM_ID}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
