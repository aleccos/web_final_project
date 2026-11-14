// A lost or found item posted by a user. Feature 2 Items (Selim).
import mongoose from 'mongoose';

// The fixed lists, also used by the zod schemas in routes/items.js.
// The React app has the same lists in client/src/components/itemOptions.js.
export const ITEM_TYPES = ['lost', 'found'];
export const CATEGORIES = ['Cards and IDs', 'Keys', 'Electronics', 'Bags', 'Clothing', 'Books and notes', 'Other'];
export const CAMPUSES = ['CST', 'CSH', 'CSM'];
export const STATUSES = ['open', 'claimed', 'returned'];

const itemSchema = new mongoose.Schema(
  {
    // Who posted it. Set from the login token in the route, never from the request body
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ITEM_TYPES, required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    category: { type: String, enum: CATEGORIES, required: true },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    // Path of the photo, like "/api/uploads/<photo id>", from POST /api/uploads. Empty when there is no photo
    photoUrl: { type: String, default: '' },
    campus: { type: String, enum: CAMPUSES, required: true },
    // Free text: faculty, building, room. For example "ESIB library, 2nd floor"
    location: { type: String, required: true, trim: true, maxlength: 150 },
    // When it was lost or found
    date: { type: Date, required: true },
    // open: waiting. claimed: a claim was approved (Charbel's route). returned: done
    status: { type: String, enum: STATUSES, default: 'open' },
    // Only on found items: the question a person must answer to claim it
    verifyQuestion: { type: String, trim: true, maxlength: 200, default: '' },
  },
  // Adds createdAt and updatedAt. createdAt is used to show the newest items first
  { timestamps: true }
);

export const Item = mongoose.model('Item', itemSchema);
