// Routes under /api/matches: found items that could be the one someone lost.
// Feature 3 Match suggestions (Selim).
import express from 'express';
import mongoose from 'mongoose';
import { Item } from '../models/Item.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

// How far apart the two dates may be
const MATCH_DAYS = 7;
const ONE_DAY = 24 * 60 * 60 * 1000; // in milliseconds

// GET /api/matches/:itemId
// Only for a lost item, and only for the person who posted it.
// Answers the open found items with the same category and campus,
// dated up to 7 days before or after the lost date.
router.get('/:itemId', requireAuth, async (req, res) => {
  const { itemId } = req.params;
  if (!mongoose.isValidObjectId(itemId)) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  // Filtering by owner: someone else's item answers 404
  const lostItem = await Item.findOne({ _id: itemId, userId: req.userId });
  if (!lostItem) return res.status(404).json({ error: 'This item does not exist or was removed' });
  if (lostItem.type !== 'lost') {
    return res.status(400).json({ error: 'Matches are only for lost items' });
  }

  const lostTime = lostItem.date.getTime();
  const matches = await Item.find({
    type: 'found',
    status: 'open',
    category: lostItem.category,
    campus: lostItem.campus,
    date: {
      $gte: new Date(lostTime - MATCH_DAYS * ONE_DAY),
      $lte: new Date(lostTime + MATCH_DAYS * ONE_DAY),
    },
  }).sort({ date: 1 });

  res.json(matches);
});

export default router;
