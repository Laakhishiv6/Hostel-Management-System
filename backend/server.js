const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/leaves', require('./routes/leave'));
app.use('/api/complaints', require('./routes/complaint'));
app.use('/api/warden', require('./routes/warden'));

app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// ─── MongoDB Connection ────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB connected');

    // Create default warden account
    const User = require('./models/User');
    const bcrypt = require('bcryptjs');
    const existing = await User.findOne({ email: 'warden@hostel.com' });
    if (!existing) {
      const hashed = await bcrypt.hash('warden123', 12);
      await User.create({
        name: 'Chief Warden',
        email: 'warden@hostel.com',
        phone: '9999999999',
        password: hashed,
        role: 'warden',
        emailVerified: true,
        phoneVerified: true,
        isVerified: true,
      });
      console.log('👮 Default warden created: warden@hostel.com / warden123');
    }
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📌 Mode: ${process.env.DEV_MODE === 'true' ? 'DEVELOPMENT (OTPs logged to console)' : 'PRODUCTION'}`);
});
