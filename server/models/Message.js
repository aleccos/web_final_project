// A message sent between the finder and the owner once a claim is approved.
// Feature 5 Messages (Charbel).
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    // The claim this message belongs to (the conversation)
    claimId: { type: mongoose.Schema.Types.ObjectId, ref: 'Claim', required: true },
    // Who wrote it. Set from the login token in the route, never from the request body
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // The message itself: spaces at the ends removed, 1000 characters at most
    text: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  // Adds createdAt and updatedAt; createdAt is the time shown next to the message
  { timestamps: true }
);

export const Message = mongoose.model('Message', messageSchema);
