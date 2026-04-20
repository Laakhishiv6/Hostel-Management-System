import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function Signup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    roomNumber: '', rollNumber: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.name.trim()) return 'Name is required';
    if (!form.email.trim()) return 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Invalid email format';
    if (!form.phone.trim()) return 'Phone number is required';
    if (!/^\+?[0-9]{10,15}$/.test(form.phone)) return 'Enter a valid 10-15 digit phone number';
    if (!form.password) return 'Password is required';
    if (form.password.length < 6) return 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) return 'Passwords do not match';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return toast.error(err);
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/signup', {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: 'student',
        roomNumber: form.roomNumber,
        rollNumber: form.rollNumber,
      });
      toast.success('Account created! Please verify your email and phone.');
      if (res.data.devMode) {
        toast('DEV MODE: Check your terminal/console for OTPs', { icon: '🔧', duration: 6000 });
      }
      navigate('/verify-otp', {
        state: { userId: res.data.userId, emailVerified: false, phoneVerified: false, email: form.email, phone: form.phone },
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <div className="logo-icon">🏛️</div>
          <h1>Smart Hostel</h1>
          <p>Create your student account to get started with digital hostel management</p>
          <div className="auth-features">
            <div className="auth-feature"><span className="dot" /><span>OTP verified registration</span></div>
            <div className="auth-feature"><span className="dot" /><span>Email & Phone verification</span></div>
            <div className="auth-feature"><span className="dot" /><span>Instant access after verification</span></div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-box" style={{ maxWidth: 460 }}>
          <h2>Create Account</h2>
          <p className="subtitle">Register as a student — verification required</p>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name *</label>
              <input className="form-control" name="name" placeholder="John Doe" value={form.name} onChange={handleChange} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Roll Number</label>
                <input className="form-control" name="rollNumber" placeholder="RA2112345" value={form.rollNumber} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Room Number</label>
                <input className="form-control" name="roomNumber" placeholder="A-204" value={form.roomNumber} onChange={handleChange} />
              </div>
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input className="form-control" name="email" type="email" placeholder="student@university.edu" value={form.email} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label>Phone Number * <span style={{ color: 'var(--text-3)', fontSize: 11 }}>(10-15 digits, with country code e.g. +91)</span></label>
              <input className="form-control" name="phone" placeholder="+919876543210" value={form.phone} onChange={handleChange} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Password *</label>
                <input className="form-control" name="password" type="password" placeholder="Min 6 chars" value={form.password} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Confirm Password *</label>
                <input className="form-control" name="confirmPassword" type="password" placeholder="Repeat password" value={form.confirmPassword} onChange={handleChange} />
              </div>
            </div>

            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', marginTop: 4 }}
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : 'Create Account & Send OTPs →'}
            </button>
          </form>

          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 14, color: 'var(--text-2)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent-2)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
