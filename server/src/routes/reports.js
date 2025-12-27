import { Router } from 'express';
import Report from '../models/Report.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { upload } from '../utils/uploader.js';
import { ioEmit } from '../realtime/io.js';

const router = Router();

// POST /api/reports (citizen create)
router.post('/', requireAuth, requireRole('citizen'), upload.array('evidence', 5), async (req, res) => {
  try {
    const { title, description, category, location, dateOfIncident } = req.body;
    const evidenceFiles = (req.files || []).map(f => `/uploads/${f.filename}`);
    const report = await Report.create({
      title, description, category, location,
      dateOfIncident: new Date(dateOfIncident),
      evidenceFiles,
      citizen: req.user._id
    });
    ioEmit(req.app, 'report:new', { id: report._id, title: report.title, category: report.category });
    res.json(report);
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/reports/my (citizen list own)
router.get('/my', requireAuth, requireRole('citizen'), async (req, res) => {
  const reports = await Report.find({ citizen: req.user._id }).sort({ createdAt: -1 });
  res.json(reports);
});

// GET /api/reports (police/admin list all)
router.get('/', requireAuth, requireRole('police', 'admin'), async (_req, res) => {
  const reports = await Report.find().populate('citizen', 'name email').populate('assignedTo', 'name email').sort({ createdAt: -1 });
  res.json(reports);
});

// PATCH /api/reports/:id/status (police update)
router.patch('/:id/status', requireAuth, requireRole('police', 'admin'), async (req, res) => {
  try {
    const { status, assignedTo } = req.body; // status transitions
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Not found' });
    if (status) report.status = status;
    if (assignedTo) report.assignedTo = assignedTo;
    await report.save();
    ioEmit(req.app, 'report:status', { id: report._id, status: report.status, assignedTo: report.assignedTo });
    res.json(report);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/reports/:id/notes (police add note)
router.post('/:id/notes', requireAuth, requireRole('police', 'admin'), async (req, res) => {
  try {
    const { message } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Not found' });
    report.notes.push({ author: req.user._id, message });
    await report.save();
    res.json(report);
  } catch {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
