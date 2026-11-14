// Tests for feature 4 Claims (Charbel).
// These check the Claim model's rules with validate(), which does not need the database.
// The route tests come with routes/claims.js.
import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';
import { Claim } from '../models/Claim.js';

// Two made-up ids, in the format MongoDB uses
const ITEM_ID = new mongoose.Types.ObjectId();
const USER_ID = new mongoose.Types.ObjectId();

describe('Claim model', () => {
  it('accepts a full claim and starts it as pending', async () => {
    const claim = new Claim({ itemId: ITEM_ID, claimantId: USER_ID, answer: 'USJ Ingenieurs' });
    // validate() finishes without an error when every rule is met
    await expect(claim.validate()).resolves.toBeUndefined();
    expect(claim.status).toBe('pending');
  });

  it('refuses a claim without an answer', async () => {
    // trim turns '   ' into '', which counts as missing
    const claim = new Claim({ itemId: ITEM_ID, claimantId: USER_ID, answer: '   ' });
    await expect(claim.validate()).rejects.toThrow('answer');
  });

  it('refuses a status that is not pending, approved or rejected', async () => {
    const claim = new Claim({ itemId: ITEM_ID, claimantId: USER_ID, answer: 'Blue', status: 'returned' });
    await expect(claim.validate()).rejects.toThrow('status');
  });
});
