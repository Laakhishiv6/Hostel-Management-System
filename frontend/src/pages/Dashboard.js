import React, { useEffect, useState } from 'react';
import { useAuth, API } from '../context/AuthContext';
import { Link } from 'react-router-dom';

function StatCard({ icon, value, label, color = 'accent' }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-value">{value ?? '—'}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

function formatDate(d) {
  return d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
}

const statusBadge = (s) => <span className={`badge ${s}`}>{s.replace('_', ' ')}</span>;

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [myLeaves, setMyLeaves] = useState([]);
  const [myComplaints, setMyComplaints] = useState([]);
  const [recent, setRecent] = useState(null);

  useEffect(() => {
    if (user?.role === 'warden') {
      API.get('/warden/stats').then((r) => setStats(r.data)).catch(() => {});
      API.get('/warden/recent').then((r) => setRecent(r.data)).catch(() => {});
    } else {
      API.get('/leaves/my').then((r) => setMyLeaves(r.data.slice(0, 5))).catch(() => {});
      API.get('/complaints/my').then((r) => setMyComplaints(r.data.slice(0, 5))).catch(() => {});
    }
  }, [user]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  if (user?.role === 'warden') {
    return (
      <div>
        <div className="page-header">
          <h1>{greeting}, {user.name} 👮</h1>
          <p>Warden Dashboard — overview of all hostel activity</p>
        </div>

        {stats && (
          <>
            <div className="stats-grid">
              <StatCard icon="👥" value={stats.students.total} label="Total Students" color="accent" />
              <StatCard icon="📋" value={stats.leaves.pending} label="Pending Leaves" color="yellow" />
              <StatCard icon="✅" value={stats.leaves.approved} label="Approved Leaves" color="green" />
              <StatCard icon="❌" value={stats.leaves.rejected} label="Rejected Leaves" color="red" />
              <StatCard icon="⚠️" value={stats.complaints.pending} label="Pending Complaints" color="yellow" />
              <StatCard icon="🔧" value={stats.complaints.inProgress} label="In Progress" color="blue" />
              <StatCard icon="✅" value={stats.complaints.resolved} label="Resolved" color="green" />
              <StatCard icon="📊" value={stats.leaves.total} label="Total Leave Apps" color="accent" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {recent?.recentLeaves?.length > 0 && (
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <h3 style={{ fontSize: 15 }}>Recent Leave Requests</h3>
                    <Link to="/all-leaves" className="btn btn-outline btn-sm">View All</Link>
                  </div>
                  {recent.recentLeaves.map((l) => (
                    <div key={l._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 600 }}>{l.student?.name || l.studentName}</p>
                        <p style={{ fontSize: 12, color: 'var(--text-3)' }}>{formatDate(l.fromDate)} → {formatDate(l.toDate)}</p>
                      </div>
                      {statusBadge(l.status)}
                    </div>
                  ))}
                </div>
              )}

              {recent?.recentComplaints?.length > 0 && (
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <h3 style={{ fontSize: 15 }}>Recent Complaints</h3>
                    <Link to="/all-complaints" className="btn btn-outline btn-sm">View All</Link>
                  </div>
                  {recent.recentComplaints.map((c) => (
                    <div key={c._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 600 }}>{c.title}</p>
                        <p style={{ fontSize: 12, color: 'var(--text-3)' }}>{c.student?.name || c.studentName} · {c.category}</p>
                      </div>
                      {statusBadge(c.status)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  // Student dashboard
  const leaveStats = {
    total: myLeaves.length,
    pending: myLeaves.filter((l) => l.status === 'pending').length,
    approved: myLeaves.filter((l) => l.status === 'approved').length,
  };
  const complaintStats = {
    total: myComplaints.length,
    pending: myComplaints.filter((c) => c.status === 'pending').length,
    resolved: myComplaints.filter((c) => c.status === 'resolved').length,
  };

  return (
    <div>
      <div className="page-header">
        <h1>{greeting}, {user?.name} 👋</h1>
        <p>
          {user?.rollNumber && <span>Roll: {user.rollNumber} · </span>}
          {user?.roomNumber && <span>Room: {user.roomNumber} · </span>}
          Student Dashboard
        </p>
      </div>

      <div className="stats-grid">
        <StatCard icon="📋" value={leaveStats.total} label="Total Leave Apps" color="accent" />
        <StatCard icon="⏳" value={leaveStats.pending} label="Pending Leaves" color="yellow" />
        <StatCard icon="✅" value={leaveStats.approved} label="Approved Leaves" color="green" />
        <StatCard icon="⚠️" value={complaintStats.total} label="Total Complaints" color="accent" />
        <StatCard icon="⏳" value={complaintStats.pending} label="Pending Complaints" color="yellow" />
        <StatCard icon="✅" value={complaintStats.resolved} label="Resolved Complaints" color="green" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15 }}>Recent Leave Applications</h3>
            <Link to="/my-leaves" className="btn btn-outline btn-sm">Manage →</Link>
          </div>
          {myLeaves.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 0' }}>
              <p>No leave applications yet</p>
            </div>
          ) : myLeaves.map((l) => (
            <div key={l._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <p style={{ fontSize: 14, fontWeight: 500 }}>{l.reason.substring(0, 40)}{l.reason.length > 40 ? '…' : ''}</p>
                <p style={{ fontSize: 12, color: 'var(--text-3)' }}>{formatDate(l.fromDate)} → {formatDate(l.toDate)}</p>
              </div>
              {statusBadge(l.status)}
            </div>
          ))}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15 }}>Recent Complaints</h3>
            <Link to="/my-complaints" className="btn btn-outline btn-sm">Manage →</Link>
          </div>
          {myComplaints.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 0' }}>
              <p>No complaints raised yet</p>
            </div>
          ) : myComplaints.map((c) => (
            <div key={c._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <p style={{ fontSize: 14, fontWeight: 500 }}>{c.title}</p>
                <p style={{ fontSize: 12, color: 'var(--text-3)' }}>{c.category} · {formatDate(c.createdAt)}</p>
              </div>
              {statusBadge(c.status)}
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
        <Link to="/my-leaves" className="btn btn-primary">📋 Apply for Leave</Link>
        <Link to="/my-complaints" className="btn btn-outline">⚠️ Raise Complaint</Link>
      </div>
    </div>
  );
}
