import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function VerifyOTP() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [emailOtp, setEmailOtp] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [emailVerified, setEmailVerified] = useState(state?.emailVerified || false);
  const [phoneVerified, setPhoneVerified] = useState(state?.phoneVerified || false);
  const [loading, setLoading] = useState({ email: false, phone: false, resendEmail: false, resendPhone: false });

  const userId = state?.userId;

  if (!userId) {
    navigate('/signup');
    return null;
  }

  const setLoad = (key, val) => setLoading((p) => ({ ...p, [key]: val }));

  const verifyEmail = async () => {
    if (!emailOtp || emailOtp.length !== 6) return toast.error('Enter 6-digit OTP');
    setLoad('email', true);
    try {
      await axios.post('/api/auth/verify-email', { userId, otp: emailOtp });
      setEmailVerified(true);
      toast.success('✅ Email verified!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoad('email', false);
    }
  };

  const verifyPhone = async () => {
    if (!phoneOtp || phoneOtp.length !== 6) return toast.error('Enter 6-digit OTP');
    setLoad('phone', true);
    try {
      await axios.post('/api/auth/verify-phone', { userId, otp: phoneOtp });
      setPhoneVerified(true);
      toast.success('✅ Phone verified!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoad('phone', false);
    }
  };

  const resend = async (type) => {
    const key = type === 'email' ? 'resendEmail' : 'resendPhone';
    setLoad(key, true);
    try {
      await axios.post('/api/auth/resend-otp', { userId, type });
      toast.success(`OTP resent to your ${type}`);
    } catch (err) {
      toast.error('Failed to resend OTP');
    } finally {
      setLoad(key, false);
    }
  };

  const bothDone = emailVerified && phoneVerified;

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="logo-icon">🔐</div>
          <h1>Verify Identity</h1>
          <p>We've sent OTPs to your email and phone number to confirm your identity.</p>
          <div className="auth-features" style={{ marginTop: 32 }}>
            <div className="auth-feature">
              <span style={{ fontSize: 20 }}>{emailVerified ? '✅' : '⏳'}</span>
              <span>Email {emailVerified ? 'verified' : 'pending verification'}</span>
            </div>
            <div className="auth-feature">
              <span style={{ fontSize: 20 }}>{phoneVerified ? '✅' : '⏳'}</span>
              <span>Phone {phoneVerified ? 'verified' : 'pending verification'}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-box">
          <h2>OTP Verification</h2>
          <p className="subtitle">Enter the 6-digit codes sent to your email and phone</p>

          {process.env.NODE_ENV === 'development' && (
            <div className="alert alert-info" style={{ fontSize: 12 }}>
              🔧 <strong>Dev Mode:</strong> OTPs are printed to the backend terminal console
            </div>
          )}

          {/* Email OTP */}
          <div className="otp-section" style={{ borderColor: emailVerified ? 'rgba(34,211,160,0.3)' : undefined }}>
            <h4>📧 Email OTP</h4>
            <p>Sent to <strong>{state?.email || 'your email'}</strong></p>
            {!emailVerified ? (
              <>
                <input
                  className="form-control"
                  placeholder="Enter 6-digit OTP"
                  value={emailOtp}
                  maxLength={6}
                  onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ''))}
                  style={{ letterSpacing: 6, fontSize: 18, textAlign: 'center' }}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button className="btn btn-primary btn-sm" onClick={verifyEmail} disabled={loading.email}>
                    {loading.email ? <span className="spinner" /> : 'Verify Email'}
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => resend('email')} disabled={loading.resendEmail}>
                    {loading.resendEmail ? <span className="spinner" /> : 'Resend'}
                  </button>
                </div>
              </>
            ) : (
              <div className="otp-status verified">✅ Email Verified Successfully</div>
            )}
          </div>

          {/* Phone OTP */}
          <div className="otp-section" style={{ borderColor: phoneVerified ? 'rgba(34,211,160,0.3)' : undefined }}>
            <h4>📱 Phone OTP</h4>
            <p>Sent to <strong>{state?.phone || 'your phone'}</strong></p>
            {!phoneVerified ? (
              <>
                <input
                  className="form-control"
                  placeholder="Enter 6-digit OTP"
                  value={phoneOtp}
                  maxLength={6}
                  onChange={(e) => setPhoneOtp(e.target.value.replace(/\D/g, ''))}
                  style={{ letterSpacing: 6, fontSize: 18, textAlign: 'center' }}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  <button className="btn btn-primary btn-sm" onClick={verifyPhone} disabled={loading.phone}>
                    {loading.phone ? <span className="spinner" /> : 'Verify Phone'}
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => resend('phone')} disabled={loading.resendPhone}>
                    {loading.resendPhone ? <span className="spinner" /> : 'Resend'}
                  </button>
                </div>
              </>
            ) : (
              <div className="otp-status verified">✅ Phone Verified Successfully</div>
            )}
          </div>

          {bothDone && (
            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: 12 }}
              onClick={() => { toast.success('Account verified! Please log in.'); navigate('/login'); }}
            >
              🎉 Proceed to Login
            </button>
          )}

          {!bothDone && (
            <p style={{ fontSize: 13, color: 'var(--text-3)', textAlign: 'center', marginTop: 16 }}>
              Verify both email and phone to activate your account
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
