const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Leave = require('../models/Leave');
const Complaint = require('../models/Complaint');
const { auth, wardenOnly } = require('../middleware/auth');

// ─── Dashboard Stats ───────────────────────────────────────────────────────────
router.get('/stats', auth, wardenOnly, async (req, res) => {
  try {
    const [
      totalStudents,
      totalLeaves, pendingLeaves, approvedLeaves, rejectedLeaves,
      totalComplaints, pendingComplaints, inProgressComplaints, resolvedComplaints,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Leave.countDocuments(), Leave.countDocuments({ status: 'pending' }),
      Leave.countDocuments({ status: 'approved' }), Leave.countDocuments({ status: 'rejected' }),
      Complaint.countDocuments(), Complaint.countDocuments({ status: 'pending' }),
      Complaint.countDocuments({ status: 'in_progress' }), Complaint.countDocuments({ status: 'resolved' }),
    ]);

    res.json({
      students: { total: totalStudents },
      leaves: { total: totalLeaves, pending: pendingLeaves, approved: approvedLeaves, rejected: rejectedLeaves },
      complaints: { total: totalComplaints, pending: pendingComplaints, inProgress: inProgressComplaints, resolved: resolvedComplaints },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── All Students ──────────────────────────────────────────────────────────────
router.get('/students', auth, wardenOnly, async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Recent Activity ───────────────────────────────────────────────────────────
router.get('/recent', auth, wardenOnly, async (req, res) => {
  try {
    const recentLeaves = await Leave.find().sort({ createdAt: -1 }).limit(5).populate('student', 'name');
    const recentComplaints = await Complaint.find().sort({ createdAt: -1 }).limit(5).populate('student', 'name');
    res.json({ recentLeaves, recentComplaints });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
