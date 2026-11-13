// A person who can log in. Feature 1 Auth (Alex).
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // unique: MongoDB refuses a second account with the same email
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Only the bcrypt hash is stored, never the password itself
    passwordHash: { type: String, required: true },
    // 'admin' is set by hand in the database (see docs/PLAN.md)
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
