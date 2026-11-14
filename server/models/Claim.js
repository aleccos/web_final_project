// A request from someone who says a found item is theirs.
// Feature 4 Claims (Charbel).
import mongoose from 'mongoose';

const claimSchema = new mongoose.Schema(
  {
    // The found item being claimed
    itemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    // Who claims it. Set from the login token in the route, never from the request body
    claimantId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // The claimant's answer to the item's verifyQuestion: spaces at the ends removed, 500 characters at most
    answer: { type: String, required: true, trim: true, maxlength: 500 },
    // pending until the finder approves or rejects it
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  // Adds createdAt and updatedAt
  { timestamps: true }
);

export const Claim = mongoose.model('Claim', claimSchema);
