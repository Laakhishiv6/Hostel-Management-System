import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Signup from './pages/Signup';
import VerifyOTP from './pages/VerifyOTP';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import LeaveStudent from './pages/LeaveStudent';
import ComplaintStudent from './pages/ComplaintStudent';
import WardenLeaves from './pages/WardenLeaves';
import WardenComplaints from './pages/WardenComplaints';
import Students from './pages/Students';

function PrivateRoute({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#6c63ff' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/dashboard" />;
  return children;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/dashboard" />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
      <Route path="/verify-otp" element={<VerifyOTP />} />

      <Route path="/dashboard" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />

      {/* Student Routes */}
      <Route path="/my-leaves" element={<PrivateRoute role="student"><Layout><LeaveStudent /></Layout></PrivateRoute>} />
      <Route path="/my-complaints" element={<PrivateRoute role="student"><Layout><ComplaintStudent /></Layout></PrivateRoute>} />

      {/* Warden Routes */}
      <Route path="/all-leaves" element={<PrivateRoute role="warden"><Layout><WardenLeaves /></Layout></PrivateRoute>} />
      <Route path="/all-complaints" element={<PrivateRoute role="warden"><Layout><WardenComplaints /></Layout></PrivateRoute>} />
      <Route path="/students" element={<PrivateRoute role="warden"><Layout><Students /></Layout></PrivateRoute>} />

      <Route path="*" element={<Navigate to="/dashboard" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          style: { background: '#1a1d26', color: '#f0f2f8', border: '1px solid rgba(255,255,255,0.1)' },
        }} />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
