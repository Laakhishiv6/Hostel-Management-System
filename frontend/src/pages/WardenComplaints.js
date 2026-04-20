import React, { useEffect, useState } from 'react';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CAT_ICONS = { electricity: '⚡', water: '💧', food: '🍽️', wifi: '📶', cleanliness: '🧹', security: '🔒', maintenance: '🔧', other: '📌' };
const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const statusBadge = (s) => <span className={`badge ${s}`}>{s.replace('_', ' ')}</span>;

function ReviewModal({ complaint, onClose, onDone }) {
  const [status, setStatus] = useState('in_progress');
  const [remark, setRemark] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    try {
      await API.patch(`/complaints/${complaint._id}/review`, { status, wardenRemark: remark });
      toast.success(`Complaint marked as ${status.replace('_', ' ')}`);
      onDone();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setLoading(false);
    }
  };

  const statusOptions = [
    { value: 'in_progress', label: '🔧 In Progress', cls: 'btn-blue' },
    { value: 'resolved', label: '✅ Resolved', cls: 'btn-green' },
    { value: 'rejected', label: '❌ Rejected', cls: 'btn-red' },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Update Complaint Status</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div style={{ background: 'var(--bg-3)', borderRadius: 8, padding: 16, marginBottom: 20 }}>
          <p><strong>Student:</strong> {complaint.studentName} &nbsp;|&nbsp; Room: {complaint.roomNumber || '—'}</p>
          <p><strong>Category:</strong> {CAT_ICONS[complaint.category]} {complaint.category}</p>
          <p><strong>Title:</strong> {complaint.title}</p>
          <p style={{ marginTop: 6, color: 'var(--text-2)', fontSize: 13 }}>{complaint.description}</p>
          <p style={{ marginTop: 8 }}>
            <strong>Priority: </strong>
            <span className={`priority-${complaint.priority}`} style={{ fontWeight: 600 }}>{complaint.priority.toUpperCase()}</span>
          </p>
        </div>

        <div className="form-group">
          <label>Update Status</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {statusOptions.map((opt) => (
              <button key={opt.value}
                className={`btn btn-sm ${status === opt.value ? opt.cls : 'btn-outline'}`}
                onClick={() => setStatus(opt.value)}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label>Remark</label>
          <textarea className="form-control" rows={2} placeholder="Add a note for the student..."
            value={remark} onChange={(e) => setRemark(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={loading}>
            {loading ? <span className="spinner" /> : 'Update Status'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WardenComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const load = async () => {
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const r = await API.get(`/complaints/all${params}`);
      setComplaints(r.data);
    } catch {}
  };

  useEffect(() => { load(); }, [filter]);

  const FILTERS = ['all', 'pending', 'in_progress', 'resolved', 'rejected'];

  return (
    <div>
      <div className="page-header">
        <h1>Complaints</h1>
        <p>Review and resolve all student complaints</p>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {FILTERS.map((f) => (
          <button key={f} className={`btn ${filter === f ? 'btn-primary' : 'btn-outline'} btn-sm`}
            onClick={() => setFilter(f)}>
            {f.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
          </button>
        ))}
      </div>

      <div className="card">
        {complaints.length === 0 ? (
          <div className="empty-state">
            <div className="icon">⚠️</div>
            <p>No complaints found for "{filter.replace('_', ' ')}"</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student</th>
                  <th>Category</th>
                  <th>Title</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c, i) => (
                  <tr key={c._id}>
                    <td style={{ color: 'var(--text-3)' }}>{i + 1}</td>
                    <td>
                      <p style={{ fontWeight: 600, fontSize: 14 }}>{c.studentName}</p>
                      <p style={{ fontSize: 12, color: 'var(--text-3)' }}>Room: {c.roomNumber || '—'}</p>
                    </td>
                    <td><span className="cat-icon">{CAT_ICONS[c.category]}</span> {c.category}</td>
                    <td style={{ maxWidth: 140, fontSize: 13 }}>{c.title}</td>
                    <td><span className={`priority-${c.priority}`} style={{ fontWeight: 700, fontSize: 12 }}>{c.priority.toUpperCase()}</span></td>
                    <td>{statusBadge(c.status)}</td>
                    <td style={{ fontSize: 12, color: 'var(--text-3)' }}>{fmt(c.createdAt)}</td>
                    <td>
                      {c.status !== 'resolved' && c.status !== 'rejected' ? (
                        <button className="btn btn-blue btn-sm" onClick={() => setSelected(c)}>Update</button>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{c.wardenRemark || '—'}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && <ReviewModal complaint={selected} onClose={() => setSelected(null)} onDone={load} />}
    </div>
  );
}
