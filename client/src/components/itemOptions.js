// Lists and small helpers shared by the item pages and components.
// Feature 2 Items (Selim).
// The server has the same lists in server/models/Item.js: change both together.

export const CATEGORIES = ['Cards and IDs', 'Keys', 'Electronics', 'Bags', 'Clothing', 'Books and notes', 'Other'];
export const CAMPUSES = ['CST', 'CSH', 'CSM'];

// The filters of the items list. Every filter empty means "show everything".
export const NO_FILTERS = { type: '', category: '', campus: '', search: '', from: '', to: '' };

// "2026-11-12T00:00:00.000Z" -> "12 November 2026"
// timeZone UTC: the date is stored as midnight UTC, so it must be read in UTC too,
// or a user in another time zone would see the day before.
export function formatDate(isoText) {
  return new Date(isoText).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

// Today as "YYYY-MM-DD", the format of a date input (used as its max value)
export function todayText() {
  return new Date().toLocaleDateString('en-CA');
}

// The address to put in <img src>. A saved photo is a path on our API, like
// "/api/uploads/<photo id>", so the API's address goes in front of it.
// The preview of a photo not uploaded yet ("blob:...") is already a full address.
export function photoSrc(photoUrl) {
  if (photoUrl.startsWith('/api/')) return `${import.meta.env.VITE_API_URL}${photoUrl}`;
  return photoUrl;
}
