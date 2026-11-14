// The picture of an item, saved in MongoDB. Feature 2 Items, photo upload (Selim).
// Photos have their own collection, so loading the list of items never loads the image bytes.
// An item points to its photo with photoUrl, like "/api/uploads/<photo id>".
import mongoose from 'mongoose';

const photoSchema = new mongoose.Schema(
  {
    // Who uploaded it. Set from the login token in the route, never from the request body
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // The image itself, as bytes (2 MB at most, checked by multer in routes/uploads.js)
    data: { type: Buffer, required: true },
    // The kind of image, for example "image/jpeg". Sent back so the browser knows how to show it
    contentType: { type: String, required: true },
  },
  { timestamps: true }
);

export const Photo = mongoose.model('Photo', photoSchema);
