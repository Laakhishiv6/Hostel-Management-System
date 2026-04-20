import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      const data = err.response?.data;
      if (data?.needsVerification) {
        toast.error('Please verify your email and phone first');
        navigate('/verify-otp', {
          state: {
            userId: data.userId,
            emailVerified: data.emailVerified,
            phoneVerified: data.phoneVerified,
          },
        });
      } else {
        toast.error(data?.message || 'Login failed');
      }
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
          <p>A centralized digital platform for seamless hostel management</p>
          <div className="auth-features">
            <div className="auth-feature"><span className="dot" /><span>Apply for leave online, anytime</span></div>
            <div className="auth-feature"><span className="dot" /><span>Raise & track complaints instantly</span></div>
            <div className="auth-feature"><span className="dot" /><span>Real-time status updates</span></div>
            <div className="auth-feature"><span className="dot" /><span>Secure role-based access</span></div>
          </div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-box">
          <h2>Welcome back</h2>
          <p className="subtitle">Sign in to your account to continue</p>

          <div className="alert alert-info" style={{ fontSize: 13 }}>
            <strong>Default Warden:</strong> warden@hostel.com / warden123
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                className="form-control"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                className="form-control"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }} disabled={loading}>
              {loading ? <span className="spinner" /> : 'Sign In →'}
            </button>
          </form>

          <p style={{ marginTop: 20, textAlign: 'center', fontSize: 14, color: 'var(--text-2)' }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: 'var(--accent-2)', fontWeight: 600 }}>Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
