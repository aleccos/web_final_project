// Routes under /api/claims: send a claim on a found item, list claims, approve or reject.
// Feature 4 Claims (Charbel). The JSON shapes are in docs/wireframes/claims-notes.md.
import express from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Claim } from '../models/Claim.js';
import { Item } from '../models/Item.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// Every claim route needs a logged-in user. requireAuth sets req.userId.
router.use(requireAuth);

// ---------- zod schemas ----------

// POST: the item and the answer. claimantId is not here: it comes from the token,
// and zod drops any field that is not listed.
const createSchema = z.object({
  itemId: z
    .string({ error: 'Choose an item to claim' })
    .refine((id) => mongoose.isValidObjectId(id), { error: 'Invalid item id' }),
  answer: z
    .string({ error: 'Please write an answer' })
    .trim()
    .min(1, { error: 'Please write an answer' })
    .max(500, { error: 'Answer is too long (500 characters at most)' }),
});

// PATCH: the finder approves or rejects. "pending" cannot be sent back.
const decisionSchema = z.object({
  status: z.enum(['approved', 'rejected'], { error: 'Choose approve or reject' }),
});

// ---------- helpers ----------

// Answers 400 when an id is not a MongoDB id. Returns true when it answered.
function refuseBadId(id, res) {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return true;
  }
  return false;
}

// What populate should fill in on a claim's item: its title, type, campus,
// and the finder's name (the item's userId becomes { _id, name }).
// If the item was deleted, populate gives null instead.
const ITEM_WITH_FINDER = {
  path: 'itemId',
  select: 'title type campus userId',
  populate: { path: 'userId', select: 'name' },
};

// ---------- routes ----------

// POST /api/claims: say a found item is yours by answering the finder's question
router.post('/', validate(createSchema), async (req, res) => {
  const { itemId, answer } = req.body;

  const item = await Item.findById(itemId);
  if (!item) return res.status(404).json({ error: 'This item does not exist or was removed' });

  // Only found items have a question to answer, and only while nobody got them back
  if (item.type !== 'found') {
    return res.status(400).json({ error: 'Only found items can be claimed' });
  }
  if (item.status !== 'open') {
    return res.status(400).json({ error: 'This item is no longer open for claims' });
  }

  // The finder cannot claim the item they posted
  if (item.userId.toString() === req.userId) {
    return res.status(403).json({ error: 'You cannot claim an item you posted' });
  }

  // One claim per person per item
  const existing = await Claim.findOne({ itemId, claimantId: req.userId });
  if (existing) return res.status(409).json({ error: 'You already claimed this item' });

  const claim = await Claim.create({ itemId, claimantId: req.userId, answer });
  res.status(201).json(claim);
});

// GET /api/claims             -> my own claims (the dashboard's "My claims" tab)
// GET /api/claims?itemId=...  -> the claims on one of my items (the finder's list)
router.get('/', async (req, res) => {
  const { itemId } = req.query;

  if (itemId !== undefined) {
    if (refuseBadId(itemId, res)) return;

    // Filtering by owner: only the person who posted the item sees its claims
    const item = await Item.findOne({ _id: itemId, userId: req.userId });
    if (!item) return res.status(404).json({ error: 'This item does not exist or was removed' });

    // Newest first, each with the claimant's name: claimantId becomes { _id, name }
    const claims = await Claim.find({ itemId }).sort({ createdAt: -1 }).populate('claimantId', 'name');
    return res.json(claims);
  }

  const claims = await Claim.find({ claimantId: req.userId }).sort({ createdAt: -1 }).populate(ITEM_WITH_FINDER);

  // The dashboard reads the item as "item" (agreed with Selim), so each claim is sent in that shape.
  // item is null when the item was deleted.
  const myClaims = claims.map((claim) => ({
    _id: claim._id,
    status: claim.status,
    answer: claim.answer,
    createdAt: claim.createdAt,
    item: claim.itemId,
  }));
  res.json(myClaims);
});

// GET /api/claims/:id: one claim, for the claim page. Only the claimant and the finder can see it.
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  if (refuseBadId(id, res)) return;

  const claim = await Claim.findById(id).populate(ITEM_WITH_FINDER).populate('claimantId', 'name');
  if (!claim) return res.status(404).json({ error: 'This claim does not exist' });

  // After populate, claimantId and itemId.userId are objects: their _id is the person's id
  const isClaimant = claim.claimantId._id.toString() === req.userId;
  const isFinder = claim.itemId !== null && claim.itemId.userId._id.toString() === req.userId;

  // Someone else's claim answers 404, as if it did not exist
  if (!isClaimant && !isFinder) return res.status(404).json({ error: 'This claim does not exist' });
  res.json(claim);
});

// PATCH /api/claims/:id: the finder approves or rejects a claim.
// Approving also marks the item as "claimed".
router.patch('/:id', validate(decisionSchema), async (req, res) => {
  const { id } = req.params;
  if (refuseBadId(id, res)) return;
  const { status } = req.body;

  const claim = await Claim.findById(id);
  if (!claim) return res.status(404).json({ error: 'This claim does not exist' });

  // Filtering by owner: only the person who posted the item can decide
  const item = await Item.findOne({ _id: claim.itemId, userId: req.userId });
  if (!item) return res.status(404).json({ error: 'This claim does not exist' });

  // A decision is final
  if (claim.status !== 'pending') {
    return res.status(400).json({ error: 'This claim was already approved or rejected' });
  }

  // Only one claim can be approved: after that the item is no longer open
  if (status === 'approved' && item.status !== 'open') {
    return res.status(400).json({ error: 'This item was already given to someone else' });
  }

  claim.status = status;
  await claim.save();

  if (status === 'approved') {
    item.status = 'claimed';
    await item.save();
  }
  res.json(claim);
});

export default router;
