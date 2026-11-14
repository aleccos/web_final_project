// Routes under /api/uploads: receive an item photo and send it back.
// Feature 2 Items, photo upload (Selim).
// Not in the course slides (approved in docs/PLAN.md), so every step is explained.
//
// How a photo travels:
//   1. The item form sends the photo as "multipart/form-data" (not JSON), in a field called "photo".
//   2. multer reads that request and keeps the file in memory (req.file.buffer).
//   3. We save the bytes in the Photo collection and answer { url: '/api/uploads/<photo id>' }.
//   4. The form then posts the item with photoUrl set to that path.
//   5. Later, <img src=".../api/uploads/<photo id>"> asks GET /api/uploads/:id for the picture.
import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import { Photo } from '../models/Photo.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = express.Router();

// 2 MB, written in bytes
const MAX_PHOTO_SIZE = 2 * 1024 * 1024;

// Only these image types. SVG is left out on purpose: an SVG file can contain code.
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// multer settings: keep the file in memory (it goes to MongoDB, never to a folder on the server),
// refuse files over 2 MB, and refuse anything that is not an allowed image
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PHOTO_SIZE, files: 1 },
  fileFilter(req, file, callback) {
    if (ALLOWED_TYPES.includes(file.mimetype)) {
      callback(null, true); // accept the file
    } else {
      callback(new Error('Choose a JPG, PNG or WebP image'));
    }
  },
});

// Middleware that runs multer and turns its errors into clear 400 answers
// (otherwise they would reach the error handler in app.js and become a 500)
function receivePhoto(req, res, next) {
  upload.single('photo')(req, res, (err) => {
    if (err && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'The photo is larger than 2 MB' });
    }
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Choose a photo to upload' });
    }
    next();
  });
}

// POST /api/uploads: logged-in users only. Answers 201 with { url }.
// requireAuth runs first, so a visitor's file is refused before it is even read.
router.post('/', requireAuth, receivePhoto, async (req, res) => {
  const photo = await Photo.create({
    userId: req.userId,
    data: req.file.buffer,
    contentType: req.file.mimetype,
  });
  res.status(201).json({ url: `/api/uploads/${photo._id}` });
});

// GET /api/uploads/:id: sends the picture itself (not JSON).
// Public on purpose: an <img> tag cannot send our login token, and the item list is public anyway.
router.get('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(404).json({ error: 'Photo not found' });
  }

  const photo = await Photo.findById(id);
  if (!photo) return res.status(404).json({ error: 'Photo not found' });

  // Tell the browser it is an image, for example image/jpeg
  res.set('Content-Type', photo.contentType);
  // helmet blocks images used by another address by default. The React app (port 5173)
  // is on a different address from the API (port 3000), so we allow it for photos.
  res.set('Cross-Origin-Resource-Policy', 'cross-origin');
  // A photo never changes, so the browser can keep it for a year and download it only once
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(photo.data);
});

export default router;
