const nodemailer = require('nodemailer');
require('dotenv').config();

// In-memory OTP store: { key: { otp, expiresAt } }
const otpStore = {};

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function storeOTP(key, otp) {
  otpStore[key] = {
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
  };
}

function verifyOTP(key, otp) {
  const record = otpStore[key];
  if (!record) return { valid: false, message: 'OTP not found. Please request a new one.' };
  if (Date.now() > record.expiresAt) {
    delete otpStore[key];
    return { valid: false, message: 'OTP has expired. Please request a new one.' };
  }
  if (record.otp !== otp) return { valid: false, message: 'Invalid OTP.' };
  delete otpStore[key];
  return { valid: true };
}

async function sendEmailOTP(email, otp) {
  if (process.env.DEV_MODE === 'true') {
    console.log(`\n📧 [DEV MODE] Email OTP for ${email}: ${otp}\n`);
    return true;
  }
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  await transporter.sendMail({
    from: `"Smart Hostel System" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Your OTP for Hostel Management System',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;background:#f8f9fa;border-radius:12px;padding:32px">
        <h2 style="color:#2d3748;margin-bottom:8px">Email Verification</h2>
        <p style="color:#718096;">Use the OTP below to verify your email address.</p>
        <div style="background:#fff;border-radius:8px;padding:24px;text-align:center;margin:24px 0;border:2px dashed #e2e8f0;">
          <span style="font-size:36px;letter-spacing:8px;font-weight:700;color:#2b6cb0;">${otp}</span>
        </div>
        <p style="color:#a0aec0;font-size:13px;">This OTP expires in 10 minutes. Do not share it with anyone.</p>
      </div>
    `,
  });
  return true;
}

async function sendSMSOTP(phone, otp) {
  if (process.env.DEV_MODE === 'true') {
    console.log(`\n📱 [DEV MODE] SMS OTP for ${phone}: ${otp}\n`);
    return true;
  }
  const twilio = require('twilio');
  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  await client.messages.create({
    body: `Your Smart Hostel System OTP is: ${otp}. Valid for 10 minutes.`,
    from: process.env.TWILIO_PHONE,
    to: phone,
  });
  return true;
}

module.exports = { generateOTP, storeOTP, verifyOTP, sendEmailOTP, sendSMSOTP };
