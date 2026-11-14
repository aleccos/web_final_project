// Routes under /api/messages: the messages between the finder and the claimant of one claim.
// Feature 5 Messages (Charbel). No live chat: the page reloads the list after sending.
import express from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Message } from '../models/Message.js';
import { Claim } from '../models/Claim.js';
import { Item } from '../models/Item.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// Every message route needs a logged-in user. requireAuth sets req.userId.
router.use(requireAuth);

// POST: only the text. senderId comes from the token, claimId from the address.
const messageSchema = z.object({
  text: z
    .string({ error: 'Please write a message' })
    .trim()
    .min(1, { error: 'Please write a message' })
    .max(1000, { error: 'Message is too long (1000 characters at most)' }),
});

// Finds a claim and checks that the user is one of its two people:
// the claimant, or the finder (the person who posted the item).
// Returns null when the claim does not exist or the user is someone else.
async function findClaimForUser(claimId, userId) {
  const claim = await Claim.findById(claimId);
  if (!claim) return null;

  // The item can be null if it was deleted: then only the claimant can still read
  const item = await Item.findById(claim.itemId);
  const isClaimant = claim.claimantId.toString() === userId;
  const isFinder = item !== null && item.userId.toString() === userId;

  return isClaimant || isFinder ? claim : null;
}

// GET /api/messages/:claimId: the messages of a claim, oldest first
router.get('/:claimId', async (req, res) => {
  const { claimId } = req.params;
  if (!mongoose.isValidObjectId(claimId)) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  // Someone else's claim answers 404, as if it did not exist
  const claim = await findClaimForUser(claimId, req.userId);
  if (!claim) return res.status(404).json({ error: 'This claim does not exist' });

  // Each message with the sender's name: senderId becomes { _id, name }
  const messages = await Message.find({ claimId }).sort({ createdAt: 1 }).populate('senderId', 'name');
  res.json(messages);
});

// POST /api/messages/:claimId: send a message. Only once the finder approved the claim.
router.post('/:claimId', validate(messageSchema), async (req, res) => {
  const { claimId } = req.params;
  if (!mongoose.isValidObjectId(claimId)) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  const claim = await findClaimForUser(claimId, req.userId);
  if (!claim) return res.status(404).json({ error: 'This claim does not exist' });

  if (claim.status !== 'approved') {
    return res.status(403).json({ error: 'You can send messages once the finder approves the claim' });
  }

  const message = await Message.create({ claimId, senderId: req.userId, text: req.body.text });
  res.status(201).json(message);
});

export default router;
