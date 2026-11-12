// Reads server/.env and stops the server at startup if a value is missing,
// so we get one clear message instead of a strange error later.
import 'dotenv/config';

const REQUIRED = [
  'PORT',
  'MONGODB_URI',
  'JWT_SECRET',
  'CLIENT_ORIGIN',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];

// Names of the values that are empty or not in the file
const missing = REQUIRED.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(`Missing values in server/.env: ${missing.join(', ')}`);
  console.error('Copy server/.env.example to server/.env and fill them in.');
  process.exit(1);
}

export const PORT = process.env.PORT;
export const MONGODB_URI = process.env.MONGODB_URI;
export const JWT_SECRET = process.env.JWT_SECRET;
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN;
export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;
