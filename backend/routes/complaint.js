const express = require('express');
const router = express.Router();
const Complaint = require('../models/Complaint');
const { auth, wardenOnly } = require('../middleware/auth');

// ─── Student: Raise complaint ──────────────────────────────────────────────────
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Students only.' });
    const { category, title, description, priority } = req.body;
    if (!category || !title || !description) return res.status(400).json({ message: 'All fields required.' });

    const complaint = new Complaint({
      student: req.user._id,
      studentName: req.user.name,
      rollNumber: req.user.rollNumber,
      roomNumber: req.user.roomNumber,
      category, title, description,
      priority: priority || 'medium',
    });
    await complaint.save();
    res.status(201).json({ message: 'Complaint submitted.', complaint });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Student: Get my complaints ────────────────────────────────────────────────
router.get('/my', auth, async (req, res) => {
  try {
    const complaints = await Complaint.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Student: Edit complaint (only if pending) ─────────────────────────────────
router.put('/:id', auth, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    if (complaint.student.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized.' });
    if (complaint.status !== 'pending') return res.status(400).json({ message: 'Cannot edit after review.' });

    const { category, title, description, priority } = req.body;
    if (category) complaint.category = category;
    if (title) complaint.title = title;
    if (description) complaint.description = description;
    if (priority) complaint.priority = priority;
    await complaint.save();
    res.json({ message: 'Complaint updated.', complaint });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Student: Delete complaint (only if pending) ───────────────────────────────
router.delete('/:id', auth, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    if (complaint.student.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized.' });
    if (complaint.status !== 'pending') return res.status(400).json({ message: 'Cannot delete after review.' });
    await complaint.deleteOne();
    res.json({ message: 'Complaint deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Warden: Get all complaints ───────────────────────────────────────────────
router.get('/all', auth, wardenOnly, async (req, res) => {
  try {
    const { status, category } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (category) filter.category = category;
    const complaints = await Complaint.find(filter).sort({ createdAt: -1 }).populate('student', 'name email phone');
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Warden: Update complaint status ──────────────────────────────────────────
router.patch('/:id/review', auth, wardenOnly, async (req, res) => {
  try {
    const { status, wardenRemark } = req.body;
    if (!['in_progress', 'resolved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status.' });

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });

    complaint.status = status;
    complaint.wardenRemark = wardenRemark || '';
    complaint.reviewedBy = req.user._id;
    if (status === 'resolved') complaint.resolvedAt = new Date();
    await complaint.save();
    res.json({ message: `Complaint marked as ${status}.`, complaint });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
