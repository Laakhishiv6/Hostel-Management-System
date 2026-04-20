import React, { useEffect, useState } from 'react';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const statusBadge = (s) => <span className={`badge ${s}`}>{s}</span>;

function ReviewModal({ leave, onClose, onDone }) {
  const [status, setStatus] = useState('approved');
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      await API.patch(`/leaves/${leave._id}/review`, { status, wardenRemark: remark });
      toast.success(`Leave ${status}`);
      onDone();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Review Leave Application</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div style={{ background: 'var(--bg-3)', borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <p><strong>Student:</strong> {leave.studentName}</p>
          <p><strong>Roll No:</strong> {leave.rollNumber || '—'} &nbsp;|&nbsp; <strong>Room:</strong> {leave.roomNumber || '—'}</p>
          <p><strong>Period:</strong> {fmt(leave.fromDate)} → {fmt(leave.toDate)}</p>
          <p><strong>Reason:</strong> {leave.reason}</p>
          {leave.destination && <p><strong>Destination:</strong> {leave.destination}</p>}
          {leave.parentContact && <p><strong>Parent Contact:</strong> {leave.parentContact}</p>}
        </div>

        <div className="form-group">
          <label>Decision</label>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className={`btn ${status === 'approved' ? 'btn-green' : 'btn-outline'}`} onClick={() => setStatus('approved')}>✅ Approve</button>
            <button className={`btn ${status === 'rejected' ? 'btn-red' : 'btn-outline'}`} onClick={() => setStatus('rejected')}>❌ Reject</button>
          </div>
        </div>
        <div className="form-group">
          <label>Remark (optional)</label>
          <textarea className="form-control" rows={2} placeholder="Add a note for the student..."
            value={remark} onChange={(e) => setRemark(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className={`btn ${status === 'approved' ? 'btn-green' : 'btn-red'}`} onClick={submit} disabled={loading}>
            {loading ? <span className="spinner" /> : `Confirm ${status.charAt(0).toUpperCase() + status.slice(1)}`}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WardenLeaves() {
  const [leaves, setLeaves] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const load = async () => {
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const r = await API.get(`/leaves/all${params}`);
      setLeaves(r.data);
    } catch {}
  };

  useEffect(() => { load(); }, [filter]);

  const FILTERS = ['all', 'pending', 'approved', 'rejected'];

  return (
    <div>
      <div className="page-header">
        <h1>Leave Requests</h1>
        <p>Review and manage all student leave applications</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {FILTERS.map((f) => (
          <button key={f} className={`btn ${filter === f ? 'btn-primary' : 'btn-outline'} btn-sm`}
            onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="card">
        {leaves.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📋</div>
            <p>No leave applications found for "{filter}"</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Roll / Room</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Applied On</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l, i) => (
                  <tr key={l._id}>
                    <td style={{ color: 'var(--text-3)' }}>{i + 1}</td>
                    <td>
                      <p style={{ fontWeight: 600, fontSize: 14 }}>{l.studentName}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-3)' }}>{l.student?.email}</p>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-2)' }}>{l.rollNumber || '—'} / {l.roomNumber || '—'}</td>
                    <td>{fmt(l.fromDate)}</td>
                    <td>{fmt(l.toDate)}</td>
                    <td style={{ maxWidth: 140, fontSize: 13 }}>{l.reason.substring(0, 40)}{l.reason.length > 40 ? '…' : ''}</td>
                    <td>{statusBadge(l.status)}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-3)' }}>{fmt(l.createdAt)}</td>
                    <td>
                      {l.status === 'pending' ? (
                        <button className="btn btn-blue btn-sm" onClick={() => setSelected(l)}>Review</button>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{l.wardenRemark || '—'}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && <ReviewModal leave={selected} onClose={() => setSelected(null)} onDone={load} />}
    </div>
  );
}
