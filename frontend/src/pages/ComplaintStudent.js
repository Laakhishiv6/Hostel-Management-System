import React, { useEffect, useState } from 'react';
import { API } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = ['electricity', 'water', 'food', 'wifi', 'cleanliness', 'security', 'maintenance', 'other'];
const CAT_ICONS = { electricity: '⚡', water: '💧', food: '🍽️', wifi: '📶', cleanliness: '🧹', security: '🔒', maintenance: '🔧', other: '📌' };
const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const statusBadge = (s) => <span className={`badge ${s}`}>{s.replace('_', ' ')}</span>;

function ComplaintModal({ complaint, onClose, onSaved }) {
  const [form, setForm] = useState({
    category: complaint?.category || 'electricity',
    title: complaint?.title || '',
    description: complaint?.description || '',
    priority: complaint?.priority || 'medium',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) return toast.error('Fill all required fields');
    setLoading(true);
    try {
      if (complaint) {
        await API.put(`/complaints/${complaint._id}`, form);
        toast.success('Complaint updated');
      } else {
        await API.post('/complaints', form);
        toast.success('Complaint submitted');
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
          <h3>{complaint ? 'Edit Complaint' : 'Raise a Complaint'}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Category *</label>
              <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{CAT_ICONS[c]} {c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select className="form-control" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Title *</label>
            <input className="form-control" placeholder="Brief title of the issue" value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </div>
          <div className="form-group">
            <label>Description *</label>
            <textarea className="form-control" rows={4} placeholder="Describe the issue in detail..."
              value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner" /> : complaint ? 'Update' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ComplaintStudent() {
  const [complaints, setComplaints] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editComplaint, setEditComplaint] = useState(null);

  const load = async () => {
    try { const r = await API.get('/complaints/my'); setComplaints(r.data); } catch {}
  };

  useEffect(() => { load(); }, []);

  const deleteComplaint = async (id) => {
    if (!window.confirm('Delete this complaint?')) return;
    try {
      await API.delete(`/complaints/${id}`);
      toast.success('Complaint deleted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  return (
    <div>
      <div className="topbar">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>My Complaints</h1>
          <p>Track and manage your hostel complaints</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditComplaint(null); setShowModal(true); }}>
          + Raise Complaint
        </button>
      </div>

      <div className="card">
        {complaints.length === 0 ? (
          <div className="empty-state">
            <div className="icon">⚠️</div>
            <p>No complaints raised yet. Click "Raise Complaint" to report an issue.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Category</th>
                  <th>Title</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Warden Remark</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c, i) => (
                  <tr key={c._id}>
                    <td style={{ color: 'var(--text-3)' }}>{i + 1}</td>
                    <td><span className="cat-icon">{CAT_ICONS[c.category]}</span> {c.category}</td>
                    <td style={{ maxWidth: 160 }}>{c.title}</td>
                    <td><span className={`priority-${c.priority}`} style={{ fontWeight: 600, fontSize: 13 }}>{c.priority.toUpperCase()}</span></td>
                    <td>{statusBadge(c.status)}</td>
                    <td style={{ color: 'var(--text-2)', fontSize: 13 }}>{c.wardenRemark || '—'}</td>
                    <td style={{ color: 'var(--text-3)', fontSize: 12 }}>{fmt(c.createdAt)}</td>
                    <td>
                      {c.status === 'pending' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-blue btn-sm" onClick={() => { setEditComplaint(c); setShowModal(true); }}>Edit</button>
                          <button className="btn btn-red btn-sm" onClick={() => deleteComplaint(c._id)}>Delete</button>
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
        <ComplaintModal
          complaint={editComplaint}
          onClose={() => setShowModal(false)}
          onSaved={load}
        />
      )}
    </div>
  );
}
