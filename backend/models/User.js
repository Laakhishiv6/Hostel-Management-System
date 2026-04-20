const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'warden'], default: 'student' },
  roomNumber: { type: String, default: '' },
  rollNumber: { type: String, default: '' },
  emailVerified: { type: Boolean, default: false },
  phoneVerified: { type: Boolean, default: false },
  isVerified: { type: Boolean, default: false }, // both verified
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
