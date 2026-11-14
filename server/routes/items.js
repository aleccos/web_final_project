// Routes under /api/items: list, read, post, edit and delete items.
// Feature 2 Items (Selim).
import express from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Item, ITEM_TYPES, CATEGORIES, CAMPUSES } from '../models/Item.js';
import { Photo } from '../models/Photo.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

// A photo must be one of ours, uploaded with POST /api/uploads: "/api/uploads/" and a
// MongoDB id (24 characters, 0-9 and a-f). So nobody can put a link to any website in an item.
const PHOTO_PATH = /^\/api\/uploads\/[0-9a-f]{24}$/;

// The most items the list sends at once
const LIST_LIMIT = 100;

// ---------- zod schemas ----------

// The fields a user can send. userId and status are not here:
// zod drops any field that is not listed, so nobody can send them.
const itemFields = {
  type: z.enum(ITEM_TYPES, { error: 'Choose lost or found' }),
  title: z
    .string({ error: 'Title is required' })
    .trim()
    .min(1, { error: 'Title is required' })
    .max(100, { error: 'Title is too long (100 characters at most)' }),
  category: z.enum(CATEGORIES, { error: 'Choose a category' }),
  description: z.string().trim().max(1000, { error: 'Description is too long (1000 characters at most)' }).optional(),
  // Empty means "no photo"
  photoUrl: z
    .string()
    .refine((url) => url === '' || PHOTO_PATH.test(url), { error: 'Upload the photo with the form' })
    .optional(),
  campus: z.enum(CAMPUSES, { error: 'Choose a campus' }),
  location: z
    .string({ error: 'Write where it was lost or found' })
    .trim()
    .min(1, { error: 'Write where it was lost or found' })
    .max(150, { error: 'Place is too long (150 characters at most)' }),
  // z.coerce.date turns the text "2026-11-12" from the form into a Date
  date: z.coerce
    .date({ error: 'Choose a valid date' })
    .refine((date) => date <= new Date(), { error: 'The date cannot be in the future' }),
  verifyQuestion: z.string().trim().max(200, { error: 'Question is too long (200 characters at most)' }).optional(),
};

// POST: all fields, and a found item also needs a photo and a question
const createSchema = z
  .object(itemFields)
  .refine((item) => item.type === 'lost' || item.photoUrl, {
    error: 'A found item needs a photo',
  })
  .refine((item) => item.type === 'lost' || item.verifyQuestion, {
    error: 'Write a question for the owner',
  });

// PATCH: every field is optional, the type cannot change,
// and the poster can set the status to "returned" (and only that)
const updateSchema = z
  .object(itemFields)
  .omit({ type: true })
  .partial()
  .extend({
    status: z.literal('returned', { error: 'You can only mark the item as returned' }).optional(),
  });

// ---------- helpers ----------

// Turns "2026-11-12" into a Date, or null when the text is not a date
function toDate(text) {
  if (typeof text !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

// The search box text is used inside a regular expression.
// A backslash goes in front of special characters such as . * ( so they are
// searched as normal letters and cannot break or slow down the search.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Removes an item's old photo from the Photo collection, so unused pictures
// do not fill the database. "/api/uploads/<id>" -> the last part is the photo's id.
async function deletePhoto(photoUrl, userId) {
  if (!photoUrl) return;
  const photoId = photoUrl.split('/').pop();
  await Photo.deleteOne({ _id: photoId, userId });
}

// Answers 400 when :id is not a MongoDB id. Returns true when it answered.
function refuseBadId(id, res) {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: 'Invalid id' });
    return true;
  }
  return false;
}

// ---------- routes ----------

// GET /api/items?type=found&category=Keys&campus=CST&search=card&from=2026-11-01&to=2026-11-14
// The public list. Every filter is optional. Returned items are never listed.
router.get('/', async (req, res) => {
  const { type, category, campus, search, from, to } = req.query;

  const filter = { status: { $ne: 'returned' } };

  // A filter is only used when its value is one of the allowed ones
  if (ITEM_TYPES.includes(type)) filter.type = type;
  if (CATEGORIES.includes(category)) filter.category = category;
  if (CAMPUSES.includes(campus)) filter.campus = campus;

  // The search looks in the title and in the place, without caring about capitals
  if (typeof search === 'string' && search.trim() !== '') {
    const pattern = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: pattern }, { location: pattern }];
  }

  // Date range: from the start of "from" to the end of "to"
  const fromDate = toDate(from);
  const toDateValue = toDate(to);
  if (fromDate || toDateValue) {
    filter.date = {};
    if (fromDate) filter.date.$gte = fromDate;
    if (toDateValue) filter.date.$lte = new Date(toDateValue.getTime() + 24 * 60 * 60 * 1000 - 1);
  }

  const items = await Item.find(filter).sort({ createdAt: -1 }).limit(LIST_LIMIT);
  res.json(items);
});

// GET /api/items/mine: the logged-in user's own posts, every status (for the dashboard).
// It must come before '/:id', or Express would read "mine" as an id.
router.get('/mine', requireAuth, async (req, res) => {
  const items = await Item.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(items);
});

// GET /api/items/:id: one item, with the name of the person who posted it
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  if (refuseBadId(id, res)) return;

  // populate replaces userId with { _id, name } from the users collection (never the email or password)
  const item = await Item.findById(id).populate('userId', 'name');
  if (!item) return res.status(404).json({ error: 'This item does not exist or was removed' });
  res.json(item);
});

// POST /api/items: post a lost or found item
router.post('/', requireAuth, validate(createSchema), async (req, res) => {
  const data = { ...req.body, userId: req.userId };

  // Only found items have a question
  if (data.type === 'lost') data.verifyQuestion = '';

  const item = await Item.create(data);
  res.status(201).json(item);
});

// PATCH /api/items/:id: edit an item, or mark it as returned. Only the poster can.
router.patch('/:id', requireAuth, validate(updateSchema), async (req, res) => {
  const { id } = req.params;
  if (refuseBadId(id, res)) return;

  // Filtering by owner: someone else's item answers 404, as if it did not exist
  const item = await Item.findOne({ _id: id, userId: req.userId });
  if (!item) return res.status(404).json({ error: 'This item does not exist or was removed' });

  // A found item must keep its photo and its question
  if (item.type === 'found' && (req.body.photoUrl === '' || req.body.verifyQuestion === '')) {
    return res.status(400).json({ error: 'A found item needs a photo and a question' });
  }

  // Remember the old photo, in case the edit replaces it
  const oldPhotoUrl = item.photoUrl;

  // Copy the new values onto the item, then save. save() checks the model's rules again.
  Object.assign(item, req.body);
  await item.save();

  if (oldPhotoUrl !== item.photoUrl) {
    await deletePhoto(oldPhotoUrl, req.userId);
  }
  res.json(item);
});

// DELETE /api/items/:id: delete an item. Only the poster can.
router.delete('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;
  if (refuseBadId(id, res)) return;

  const item = await Item.findOneAndDelete({ _id: id, userId: req.userId });
  if (!item) return res.status(404).json({ error: 'This item does not exist or was removed' });

  // The photo is not needed any more
  await deletePhoto(item.photoUrl, req.userId);
  res.status(204).end();
});

export default router;
