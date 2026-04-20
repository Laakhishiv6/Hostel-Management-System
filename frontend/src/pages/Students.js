import React, { useEffect, useState } from 'react';
import { API } from '../context/AuthContext';

const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    API.get('/warden/students').then((r) => setStudents(r.data)).catch(() => {});
  }, []);

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      (s.rollNumber || '').toLowerCase().includes(search.toLowerCase()) ||
      (s.roomNumber || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="topbar">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Students</h1>
          <p>{students.length} registered students</p>
        </div>
        <input
          className="form-control"
          style={{ maxWidth: 260 }}
          placeholder="🔍 Search by name, roll, room..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="icon">👥</div>
            <p>{search ? 'No students match your search' : 'No students registered yet'}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Roll Number</th>
                  <th>Room</th>
                  <th>Registered On</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s._id}>
                    <td style={{ color: 'var(--text-3)' }}>{i + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="user-avatar" style={{ width: 30, height: 30, fontSize: 12 }}>{s.name[0].toUpperCase()}</div>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-2)' }}>{s.email}</td>
                    <td style={{ fontSize: 13, color: 'var(--text-2)' }}>{s.phone}</td>
                    <td style={{ fontSize: 13 }}>{s.rollNumber || '—'}</td>
                    <td style={{ fontSize: 13 }}>{s.roomNumber || '—'}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-3)' }}>{fmt(s.createdAt)}</td>
                    <td>
                      <span className={`badge ${s.isVerified ? 'approved' : 'pending'}`}>
                        {s.isVerified ? '✓ Verified' : '⏳ Unverified'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
