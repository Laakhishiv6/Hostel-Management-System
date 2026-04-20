const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { generateOTP, storeOTP, verifyOTP, sendEmailOTP, sendSMSOTP } = require('../utils/otp');
const { auth } = require('../middleware/auth');

// ─── Signup Step 1: Register & send OTPs ───────────────────────────────────────
router.post('/signup', async (req, res) => {
  try {
    const { name, email, phone, password, role, roomNumber, rollNumber } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    // Email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Invalid email format.' });
    }

    // Phone format: 10-digit Indian or international
    const phoneRegex = /^\+?[0-9]{10,15}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ message: 'Invalid phone number. Enter 10-15 digits.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    // Check duplicates
    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) return res.status(400).json({ message: 'Email already registered.' });

    const existingPhone = await User.findOne({ phone });
    if (existingPhone) return res.status(400).json({ message: 'Phone already registered.' });

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = new User({
      name,
      email: email.toLowerCase(),
      phone,
      password: hashedPassword,
      role: role || 'student',
      roomNumber: roomNumber || '',
      rollNumber: rollNumber || '',
      emailVerified: false,
      phoneVerified: false,
      isVerified: false,
    });

    await user.save();

    // Generate and send OTPs
    const emailOTP = generateOTP();
    const phoneOTP = generateOTP();

    storeOTP(`email:${user._id}`, emailOTP);
    storeOTP(`phone:${user._id}`, phoneOTP);

    await sendEmailOTP(email, emailOTP);
    await sendSMSOTP(phone, phoneOTP);

    res.status(201).json({
      message: 'Account created. OTPs sent to email and phone.',
      userId: user._id,
      devMode: process.env.DEV_MODE === 'true',
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Server error during signup.' });
  }
});

// ─── Verify Email OTP ──────────────────────────────────────────────────────────
router.post('/verify-email', async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const result = verifyOTP(`email:${userId}`, otp);
    if (!result.valid) return res.status(400).json({ message: result.message });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.emailVerified = true;
    if (user.phoneVerified) user.isVerified = true;
    await user.save();

    res.json({ message: 'Email verified successfully.', emailVerified: true, phoneVerified: user.phoneVerified });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Verify Phone OTP ──────────────────────────────────────────────────────────
router.post('/verify-phone', async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const result = verifyOTP(`phone:${userId}`, otp);
    if (!result.valid) return res.status(400).json({ message: result.message });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.phoneVerified = true;
    if (user.emailVerified) user.isVerified = true;
    await user.save();

    res.json({ message: 'Phone verified successfully.', emailVerified: user.emailVerified, phoneVerified: true });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Resend OTP ────────────────────────────────────────────────────────────────
router.post('/resend-otp', async (req, res) => {
  try {
    const { userId, type } = req.body; // type: 'email' | 'phone'
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    const otp = generateOTP();
    storeOTP(`${type}:${userId}`, otp);

    if (type === 'email') await sendEmailOTP(user.email, otp);
    else await sendSMSOTP(user.phone, otp);

    res.json({ message: `OTP resent to your ${type}.` });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Login ─────────────────────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: 'Invalid credentials.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid credentials.' });

    if (!user.isVerified) {
      return res.status(403).json({
        message: 'Account not fully verified.',
        userId: user._id,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
        needsVerification: true,
      });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        roomNumber: user.roomNumber,
        rollNumber: user.rollNumber,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─── Get current user ──────────────────────────────────────────────────────────
router.get('/me', auth, async (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
