// Routes under /api/admin: the admin panel for campus security staff.
// Feature 7 Admin panel (Alex).
// Every route here needs a login (requireAuth) AND the admin role (requireAdmin).
import express from 'express';
import mongoose from 'mongoose';
import { Item } from '../models/Item.js';
import { Photo } from '../models/Photo.js';
import { Claim } from '../models/Claim.js';
import { Message } from '../models/Message.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = express.Router();

// The most items the admin list sends at once
const LIST_LIMIT = 200;

// Run the two checks before every route of this router, in this order:
// first "who are you?" (401), then "are you staff?" (403)
router.use(requireAuth, requireAdmin);

// GET /api/admin/items: every item, whatever its status, newest first.
// Unlike the public list, returned items are included, and the poster's email is shown
// so staff can contact them.
router.get('/items', async (req, res) => {
  // populate replaces userId with { _id, name, email } from the users collection (never the password)
  const items = await Item.find().sort({ createdAt: -1 }).limit(LIST_LIMIT).populate('userId', 'name email');
  res.json(items);
});

// DELETE /api/admin/items/:id: remove any item (spam, fake or offensive posts),
// with everything that belongs to it: its photo, its claims and their messages.
// Not filtered by owner like Selim's delete route: staff can remove anyone's post.
router.delete('/items/:id', async (req, res) => {
  const { id } = req.params;

  // A wrong id would make Mongoose throw, so answer 400 first
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid id' });
  }

  const item = await Item.findByIdAndDelete(id);
  if (!item) {
    return res.status(404).json({ error: 'This item does not exist or was already removed' });
  }

  // Also delete its photo, or it would stay in the photos collection for nothing.
  // photoUrl looks like "/api/uploads/<photo id>": the last part is the photo's id.
  if (item.photoUrl) {
    const photoId = item.photoUrl.split('/').pop();
    await Photo.deleteOne({ _id: photoId });
  }

  // A spam post's claims and messages are spam too, so they go as well.
  // Messages point to a claim, not to the item, so first find the item's claims...
  const claims = await Claim.find({ itemId: item._id });
  const claimIds = claims.map((claim) => claim._id);
  // ...then delete the messages of those claims ($in: "any of these ids"), then the claims
  await Message.deleteMany({ claimId: { $in: claimIds } });
  await Claim.deleteMany({ itemId: item._id });

  // 204: done, nothing to send back
  res.status(204).end();
});

export default router;
