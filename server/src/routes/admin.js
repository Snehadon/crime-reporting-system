import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import User from '../models/User.js';
import Report from '../models/Report.js';

const router = Router();

// GET /api/admin/stats
router.get('/stats', requireAuth, requireRole('admin'), async (_req, res) => {
  const totalUsers = await User.countDocuments();
  const totalReports = await Report.countDocuments();
  const byStatus = await Report.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const byCategory = await Report.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  res.json({ totalUsers, totalReports, byStatus, byCategory });
});

// PATCH /api/admin/users/:id/role
router.patch('/users/:id/role', requireAuth, requireRole('admin'), async (req, res) => {
  const { role } = req.body;
  if (!['citizen', 'police', 'admin'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  res.json(user);
});

export default router;
