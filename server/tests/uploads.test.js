// Tests for the photo upload, /api/uploads. Feature 2 Items (Selim).
// vi.spyOn replaces the Photo model's database calls, so no database is needed.
import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { Photo } from '../models/Photo.js';
import { signToken } from '../auth/token.js';

const USER_ID = '6731f0aa0000000000000001';
const PHOTO_ID = '6731f0aa00000000000000f1';
const token = signToken(USER_ID);

// A few bytes are enough: only the type and the size are checked
const SMALL_JPG = Buffer.from('fake jpg content');

afterEach(() => {
  vi.restoreAllMocks();
});

describe('POST /api/uploads', () => {
  it('answers 401 without a token', async () => {
    const res = await request(app).post('/api/uploads').attach('photo', SMALL_JPG, 'card.jpg');
    expect(res.status).toBe(401);
  });

  it('answers 400 when no photo is sent', async () => {
    const res = await request(app).post('/api/uploads').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Choose a photo to upload');
  });

  it('refuses a file that is not an image', async () => {
    const res = await request(app)
      .post('/api/uploads')
      .set('Authorization', `Bearer ${token}`)
      .attach('photo', Buffer.from('hello'), { filename: 'notes.txt', contentType: 'text/plain' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Choose a JPG, PNG or WebP image');
  });

  it('refuses a photo larger than 2 MB', async () => {
    const bigPhoto = Buffer.alloc(2 * 1024 * 1024 + 1);
    const res = await request(app)
      .post('/api/uploads')
      .set('Authorization', `Bearer ${token}`)
      .attach('photo', bigPhoto, { filename: 'big.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('The photo is larger than 2 MB');
  });

  it('saves the photo for the logged-in user and answers its path', async () => {
    const create = vi.spyOn(Photo, 'create').mockResolvedValue({ _id: PHOTO_ID });
    const res = await request(app)
      .post('/api/uploads')
      .set('Authorization', `Bearer ${token}`)
      .attach('photo', SMALL_JPG, { filename: 'card.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(201);
    expect(res.body).toEqual({ url: `/api/uploads/${PHOTO_ID}` });

    const saved = create.mock.calls[0][0];
    expect(saved.userId).toBe(USER_ID);
    expect(saved.contentType).toBe('image/jpeg');
    expect(saved.data.toString()).toBe('fake jpg content');
  });
});

describe('GET /api/uploads/:id', () => {
  it('sends the picture to anyone, with its type and the cache headers', async () => {
    vi.spyOn(Photo, 'findById').mockResolvedValue({ data: SMALL_JPG, contentType: 'image/jpeg' });
    const res = await request(app).get(`/api/uploads/${PHOTO_ID}`);
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toBe('image/jpeg');
    expect(res.headers['cross-origin-resource-policy']).toBe('cross-origin');
    expect(res.headers['cache-control']).toBe('public, max-age=31536000, immutable');
    expect(res.body.toString()).toBe('fake jpg content');
  });

  it('answers 404 for an unknown photo', async () => {
    vi.spyOn(Photo, 'findById').mockResolvedValue(null);
    const res = await request(app).get(`/api/uploads/${PHOTO_ID}`);
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Photo not found');
  });

  it('answers 404 for an id that is not a MongoDB id', async () => {
    const res = await request(app).get('/api/uploads/not-an-id');
    expect(res.status).toBe(404);
  });
});
