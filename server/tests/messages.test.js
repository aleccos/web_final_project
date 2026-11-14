// Tests for feature 5 Messages (Charbel).
// vi.spyOn replaces the models' database calls for one test, so no database is needed.
import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { Message } from '../models/Message.js';
import { Claim } from '../models/Claim.js';
import { Item } from '../models/Item.js';
import { signToken } from '../auth/token.js';

const CLAIMANT_ID = '6731f0aa0000000000000002';
const FINDER_ID = '6731f0aa0000000000000001';
const STRANGER_ID = '6731f0aa0000000000000009';
const ITEM_ID = '6731f0aa00000000000000a1';
const CLAIM_ID = '6731f0aa00000000000000c1';

const claimantToken = signToken(CLAIMANT_ID);
const finderToken = signToken(FINDER_ID);
const strangerToken = signToken(STRANGER_ID);

// Makes the claim and its item exist for one test
function fakeClaim(status) {
  vi.spyOn(Claim, 'findById').mockResolvedValue({ _id: CLAIM_ID, itemId: ITEM_ID, claimantId: CLAIMANT_ID, status });
  vi.spyOn(Item, 'findById').mockResolvedValue({ _id: ITEM_ID, userId: FINDER_ID });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('GET /api/messages/:claimId', () => {
  it('answers 401 without a token', async () => {
    const res = await request(app).get(`/api/messages/${CLAIM_ID}`);
    expect(res.status).toBe(401);
  });

  it('answers 404 to someone who is not part of the claim', async () => {
    fakeClaim('approved');
    const res = await request(app).get(`/api/messages/${CLAIM_ID}`).set('Authorization', `Bearer ${strangerToken}`);
    expect(res.status).toBe(404);
  });

  it('sends the messages oldest first to the finder', async () => {
    fakeClaim('approved');
    // Message.find(...).sort(...).populate(...) is a chain
    const sort = vi.fn().mockReturnValue({ populate: vi.fn().mockResolvedValue([]) });
    vi.spyOn(Message, 'find').mockReturnValue({ sort });

    const res = await request(app).get(`/api/messages/${CLAIM_ID}`).set('Authorization', `Bearer ${finderToken}`);
    expect(res.status).toBe(200);
    expect(sort).toHaveBeenCalledWith({ createdAt: 1 });
  });
});

describe('POST /api/messages/:claimId', () => {
  it('refuses a message before the claim is approved', async () => {
    fakeClaim('pending');
    const create = vi.spyOn(Message, 'create');
    const res = await request(app)
      .post(`/api/messages/${CLAIM_ID}`)
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({ text: 'Where can I pick them up?' });
    expect(res.status).toBe(403);
    expect(create).not.toHaveBeenCalled();
  });

  it('refuses an empty message', async () => {
    const res = await request(app)
      .post(`/api/messages/${CLAIM_ID}`)
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({ text: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Please write a message');
  });

  it('saves the message with the sender from the token', async () => {
    fakeClaim('approved');
    const create = vi.spyOn(Message, 'create').mockResolvedValue({ _id: 'm1' });
    const res = await request(app)
      .post(`/api/messages/${CLAIM_ID}`)
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({ text: 'I will pick them up after my 12:30 class.', senderId: STRANGER_ID });
    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith({
      claimId: CLAIM_ID,
      senderId: CLAIMANT_ID,
      text: 'I will pick them up after my 12:30 class.',
    });
  });
});
