// Checks that the app answers, without starting a server or a database.
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../app.js';

describe('GET /api/health', () => {
  it('answers 200 with status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('bad request bodies', () => {
  it('answers 400 for broken JSON', async () => {
    const res = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"name": ');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'The request body is not valid JSON' });
  });

  it('answers 413 for a body over 10kb', async () => {
    const res = await request(app)
      .post('/api/health')
      .send({ text: 'a'.repeat(20000) });
    expect(res.status).toBe(413);
    expect(res.body).toEqual({ error: 'The request is too large' });
  });
});

describe('unknown address', () => {
  it('answers 404 with an error message', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Route not found' });
  });
});
