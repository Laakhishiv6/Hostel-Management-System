const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const { auth, wardenOnly } = require('../middleware/auth');

// ─── Student: Apply for leave ──────────────────────────────────────────────────
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Students only.' });
    const { fromDate, toDate, reason, destination, parentContact } = req.body;
    if (!fromDate || !toDate || !reason) return res.status(400).json({ message: 'All fields required.' });
    if (new Date(fromDate) > new Date(toDate)) return res.status(400).json({ message: 'From date must be before to date.' });

    const leave = new Leave({
      student: req.user._id,
      studentName: req.user.name,
      rollNumber: req.user.rollNumber,
      roomNumber: req.user.roomNumber,
      fromDate, toDate, reason,
      destination: destination || '',
      parentContact: parentContact || '',
    });
    await leave.save();
    res.status(201).json({ message: 'Leave application submitted.', leave });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Student: Get my leaves ────────────────────────────────────────────────────
router.get('/my', auth, async (req, res) => {
  try {
    const leaves = await Leave.find({ student: req.user._id }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Student: Edit leave (only if pending) ─────────────────────────────────────
router.put('/:id', auth, async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found.' });
    if (leave.student.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized.' });
    if (leave.status !== 'pending') return res.status(400).json({ message: 'Cannot edit after review.' });

    const { fromDate, toDate, reason, destination, parentContact } = req.body;
    if (fromDate) leave.fromDate = fromDate;
    if (toDate) leave.toDate = toDate;
    if (reason) leave.reason = reason;
    if (destination !== undefined) leave.destination = destination;
    if (parentContact !== undefined) leave.parentContact = parentContact;
    await leave.save();
    res.json({ message: 'Leave updated.', leave });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Student: Delete leave (only if pending) ──────────────────────────────────
router.delete('/:id', auth, async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found.' });
    if (leave.student.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized.' });
    if (leave.status !== 'pending') return res.status(400).json({ message: 'Cannot delete after review.' });
    await leave.deleteOne();
    res.json({ message: 'Leave deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Warden: Get all leaves ────────────────────────────────────────────────────
router.get('/all', auth, wardenOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const leaves = await Leave.find(filter).sort({ createdAt: -1 }).populate('student', 'name email phone');
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Warden: Approve/Reject leave ─────────────────────────────────────────────
router.patch('/:id/review', auth, wardenOnly, async (req, res) => {
  try {
    const { status, wardenRemark } = req.body;
    if (!['approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Invalid status.' });

    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave not found.' });

    leave.status = status;
    leave.wardenRemark = wardenRemark || '';
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();
    await leave.save();
    res.json({ message: `Leave ${status}.`, leave });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
