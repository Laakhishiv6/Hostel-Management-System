import React, { useEffect, useState } from 'react';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const statusBadge = (s) => <span className={`badge ${s}`}>{s}</span>;

function LeaveModal({ leave, onClose, onSaved }) {
  const [form, setForm] = useState({
    fromDate: leave?.fromDate?.split('T')[0] || '',
    toDate: leave?.toDate?.split('T')[0] || '',
    reason: leave?.reason || '',
    destination: leave?.destination || '',
    parentContact: leave?.parentContact || '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fromDate || !form.toDate || !form.reason) return toast.error('Fill required fields');
    setLoading(true);
    try {
      if (leave) {
        await API.put(`/leaves/${leave._id}`, form);
        toast.success('Leave updated');
      } else {
        await API.post('/leaves', form);
        toast.success('Leave application submitted');
      }
      onSaved();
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
          <h3>{leave ? 'Edit Leave Application' : 'Apply for Leave'}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>From Date *</label>
              <input className="form-control" type="date" value={form.fromDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setForm({ ...form, fromDate: e.target.value })} />
            </div>
            <div className="form-group">
              <label>To Date *</label>
              <input className="form-control" type="date" value={form.toDate}
                min={form.fromDate || new Date().toISOString().split('T')[0]}
                onChange={(e) => setForm({ ...form, toDate: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label>Reason for Leave *</label>
            <textarea className="form-control" rows={3} placeholder="Describe your reason..."
              value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Destination</label>
            <input className="form-control" placeholder="e.g. Home, Hospital..." value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Parent/Guardian Contact</label>
            <input className="form-control" placeholder="+91XXXXXXXXXX" value={form.parentContact}
              onChange={(e) => setForm({ ...form, parentContact: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : leave ? 'Update' : 'Submit Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LeaveStudent() {
  const [leaves, setLeaves] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editLeave, setEditLeave] = useState(null);

  const load = async () => {
    try { const r = await API.get('/leaves/my'); setLeaves(r.data); } catch {}
  };

  useEffect(() => { load(); }, []);

  const deleteLeave = async (id) => {
    if (!window.confirm('Delete this leave application?')) return;
    try {
      await API.delete(`/leaves/${id}`);
      toast.success('Leave deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div>
      <div className="topbar">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>My Leave Applications</h1>
          <p>Apply, track and manage your leave requests</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditLeave(null); setShowModal(true); }}>
          + Apply for Leave
        </button>
      </div>

      <div className="card">
        {leaves.length === 0 ? (
          <div className="empty-state">
            <div className="icon">📋</div>
            <p>No leave applications found. Click "Apply for Leave" to get started.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Reason</th>
                  <th>Destination</th>
                  <th>Status</th>
                  <th>Warden Remark</th>
                  <th>Applied On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l, i) => (
                  <tr key={l._id}>
                    <td style={{ color: 'var(--text-3)' }}>{i + 1}</td>
                    <td>{fmt(l.fromDate)}</td>
                    <td>{fmt(l.toDate)}</td>
                    <td style={{ maxWidth: 160 }}><span title={l.reason}>{l.reason.substring(0, 35)}{l.reason.length > 35 ? '…' : ''}</span></td>
                    <td>{l.destination || '—'}</td>
                    <td>{statusBadge(l.status)}</td>
                    <td style={{ color: 'var(--text-2)', fontSize: 13 }}>{l.wardenRemark || '—'}</td>
                    <td style={{ color: 'var(--text-3)', fontSize: 12 }}>{fmt(l.createdAt)}</td>
                    <td>
                      {l.status === 'pending' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-blue btn-sm" onClick={() => { setEditLeave(l); setShowModal(true); }}>Edit</button>
                          <button className="btn btn-red btn-sm" onClick={() => deleteLeave(l._id)}>Delete</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <LeaveModal
          leave={editLeave}
          onClose={() => setShowModal(false)}
          onSaved={load}
        />
      )}
    </div>
  );
}
