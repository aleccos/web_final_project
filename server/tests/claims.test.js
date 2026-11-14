// Tests for feature 4 Claims (Charbel).
// The model rules are checked with validate(), and the routes with supertest.
// vi.spyOn replaces the models' database calls for one test, so no database is needed.
import { describe, it, expect, vi, afterEach } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import { Claim } from '../models/Claim.js';
import { Item } from '../models/Item.js';
import { signToken } from '../auth/token.js';

// Made-up ids, in the format MongoDB uses
const CLAIMANT_ID = '6731f0aa0000000000000002';
const FINDER_ID = '6731f0aa0000000000000001';
const STRANGER_ID = '6731f0aa0000000000000009';
const ITEM_ID = '6731f0aa00000000000000a1';
const CLAIM_ID = '6731f0aa00000000000000c1';

// A login token for each person
const claimantToken = signToken(CLAIMANT_ID);
const finderToken = signToken(FINDER_ID);
const strangerToken = signToken(STRANGER_ID);

// An open found item posted by the finder. Pass changes to break one field.
function foundItem(changes = {}) {
  return { _id: ITEM_ID, userId: FINDER_ID, type: 'found', status: 'open', save: vi.fn(), ...changes };
}

// A pending claim sent by the claimant
function pendingClaim(changes = {}) {
  return { _id: CLAIM_ID, itemId: ITEM_ID, claimantId: CLAIMANT_ID, status: 'pending', save: vi.fn(), ...changes };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Claim model', () => {
  const itemId = new mongoose.Types.ObjectId();
  const claimantId = new mongoose.Types.ObjectId();

  it('accepts a full claim and starts it as pending', async () => {
    const claim = new Claim({ itemId, claimantId, answer: 'USJ Ingenieurs' });
    // validate() finishes without an error when every rule is met
    await expect(claim.validate()).resolves.toBeUndefined();
    expect(claim.status).toBe('pending');
  });

  it('refuses a claim without an answer', async () => {
    // trim turns '   ' into '', which counts as missing
    const claim = new Claim({ itemId, claimantId, answer: '   ' });
    await expect(claim.validate()).rejects.toThrow('answer');
  });

  it('refuses a status that is not pending, approved or rejected', async () => {
    const claim = new Claim({ itemId, claimantId, answer: 'Blue', status: 'returned' });
    await expect(claim.validate()).rejects.toThrow('status');
  });
});

describe('POST /api/claims', () => {
  it('answers 401 without a token', async () => {
    const res = await request(app).post('/api/claims').send({ itemId: ITEM_ID, answer: 'Blue' });
    expect(res.status).toBe(401);
  });

  it('refuses an empty answer before reaching the database', async () => {
    const findItem = vi.spyOn(Item, 'findById');
    const res = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({ itemId: ITEM_ID, answer: '  ' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Please write an answer');
    expect(findItem).not.toHaveBeenCalled();
  });

  it('refuses a claim on your own item', async () => {
    vi.spyOn(Item, 'findById').mockResolvedValue(foundItem());
    const res = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${finderToken}`)
      .send({ itemId: ITEM_ID, answer: 'Blue' });
    expect(res.status).toBe(403);
  });

  it('refuses a claim on a lost item', async () => {
    vi.spyOn(Item, 'findById').mockResolvedValue(foundItem({ type: 'lost' }));
    const res = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({ itemId: ITEM_ID, answer: 'Blue' });
    expect(res.status).toBe(400);
  });

  it('answers 409 when the same person claims the item twice', async () => {
    vi.spyOn(Item, 'findById').mockResolvedValue(foundItem());
    vi.spyOn(Claim, 'findOne').mockResolvedValue(pendingClaim());
    const res = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({ itemId: ITEM_ID, answer: 'Blue' });
    expect(res.status).toBe(409);
    expect(res.body.error).toBe('You already claimed this item');
  });

  it('saves the claim with the claimant from the token, never from the body', async () => {
    vi.spyOn(Item, 'findById').mockResolvedValue(foundItem());
    vi.spyOn(Claim, 'findOne').mockResolvedValue(null);
    const create = vi.spyOn(Claim, 'create').mockResolvedValue(pendingClaim());
    const res = await request(app)
      .post('/api/claims')
      .set('Authorization', `Bearer ${claimantToken}`)
      // claimantId in the body is an attempt to claim in someone else's name
      .send({ itemId: ITEM_ID, answer: 'USJ Ingenieurs', claimantId: STRANGER_ID });
    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledWith({ itemId: ITEM_ID, claimantId: CLAIMANT_ID, answer: 'USJ Ingenieurs' });
  });
});

describe('GET /api/claims', () => {
  it('sends my claims with the item under "item", and null for a deleted item', async () => {
    const item = { _id: ITEM_ID, title: 'Keys with a blue keychain', type: 'found', campus: 'CST' };
    const claims = [
      { _id: 'c1', status: 'approved', answer: 'Blue', createdAt: '2026-11-11T09:30:00.000Z', itemId: item },
      { _id: 'c2', status: 'pending', answer: 'Red', createdAt: '2026-11-10T09:30:00.000Z', itemId: null },
    ];
    // Claim.find(...).sort(...).populate(...) is a chain, so the fake returns the same chain
    const populate = vi.fn().mockResolvedValue(claims);
    const find = vi.spyOn(Claim, 'find').mockReturnValue({ sort: () => ({ populate }) });

    const res = await request(app).get('/api/claims').set('Authorization', `Bearer ${claimantToken}`);

    expect(res.status).toBe(200);
    expect(find).toHaveBeenCalledWith({ claimantId: CLAIMANT_ID });
    expect(res.body[0].item.title).toBe('Keys with a blue keychain');
    expect(res.body[1].item).toBeNull();
  });

  it('answers 404 when someone else asks for the claims on an item', async () => {
    // The owner filter finds nothing: the item is not the stranger's
    const findOne = vi.spyOn(Item, 'findOne').mockResolvedValue(null);
    const res = await request(app)
      .get(`/api/claims?itemId=${ITEM_ID}`)
      .set('Authorization', `Bearer ${strangerToken}`);
    expect(res.status).toBe(404);
    expect(findOne).toHaveBeenCalledWith({ _id: ITEM_ID, userId: STRANGER_ID });
  });
});

describe('GET /api/claims/:id', () => {
  it('answers 404 to someone who is neither the claimant nor the finder', async () => {
    const claim = {
      _id: CLAIM_ID,
      claimantId: { _id: CLAIMANT_ID, name: 'Karim Nassar' },
      itemId: { _id: ITEM_ID, title: 'Keys', userId: { _id: FINDER_ID, name: 'Rita Haddad' } },
    };
    // Claim.findById(...).populate(...).populate(...) is a chain
    vi.spyOn(Claim, 'findById').mockReturnValue({ populate: () => ({ populate: vi.fn().mockResolvedValue(claim) }) });

    const res = await request(app).get(`/api/claims/${CLAIM_ID}`).set('Authorization', `Bearer ${strangerToken}`);
    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/claims/:id', () => {
  it('lets the finder approve, and marks the item as claimed', async () => {
    const claim = pendingClaim();
    const item = foundItem();
    vi.spyOn(Claim, 'findById').mockResolvedValue(claim);
    vi.spyOn(Item, 'findOne').mockResolvedValue(item);

    const res = await request(app)
      .patch(`/api/claims/${CLAIM_ID}`)
      .set('Authorization', `Bearer ${finderToken}`)
      .send({ status: 'approved' });

    expect(res.status).toBe(200);
    expect(claim.status).toBe('approved');
    expect(claim.save).toHaveBeenCalled();
    expect(item.status).toBe('claimed');
    expect(item.save).toHaveBeenCalled();
  });

  it('answers 404 when the claimant tries to approve their own claim', async () => {
    vi.spyOn(Claim, 'findById').mockResolvedValue(pendingClaim());
    // The owner filter finds nothing: the item is not the claimant's
    vi.spyOn(Item, 'findOne').mockResolvedValue(null);
    const res = await request(app)
      .patch(`/api/claims/${CLAIM_ID}`)
      .set('Authorization', `Bearer ${claimantToken}`)
      .send({ status: 'approved' });
    expect(res.status).toBe(404);
  });

  it('refuses to change a claim that was already decided', async () => {
    vi.spyOn(Claim, 'findById').mockResolvedValue(pendingClaim({ status: 'rejected' }));
    vi.spyOn(Item, 'findOne').mockResolvedValue(foundItem());
    const res = await request(app)
      .patch(`/api/claims/${CLAIM_ID}`)
      .set('Authorization', `Bearer ${finderToken}`)
      .send({ status: 'approved' });
    expect(res.status).toBe(400);
  });

  it('refuses a second approval once the item is claimed', async () => {
    vi.spyOn(Claim, 'findById').mockResolvedValue(pendingClaim());
    vi.spyOn(Item, 'findOne').mockResolvedValue(foundItem({ status: 'claimed' }));
    const res = await request(app)
      .patch(`/api/claims/${CLAIM_ID}`)
      .set('Authorization', `Bearer ${finderToken}`)
      .send({ status: 'approved' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('This item was already given to someone else');
  });

  it('refuses a status other than approved or rejected', async () => {
    const res = await request(app)
      .patch(`/api/claims/${CLAIM_ID}`)
      .set('Authorization', `Bearer ${finderToken}`)
      .send({ status: 'pending' });
    expect(res.status).toBe(400);
  });
});
