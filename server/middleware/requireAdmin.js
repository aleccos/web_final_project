// Lets the request through only when the logged-in user is an admin
// (campus security staff). Feature 7 Admin (Alex).
// Always put it after requireAuth, which sets req.userId:
//   router.delete('/items/:id', requireAuth, requireAdmin, async (req, res) => { ... });
import { User } from '../models/User.js';

export async function requireAdmin(req, res, next) {
  // Look the user up each time, so removing someone's admin role works at once
  const user = await User.findById(req.userId);

  // 403 = we know who you are, but you are not allowed to do this
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: 'Only campus security staff can do this' });
  }
  next();
}
