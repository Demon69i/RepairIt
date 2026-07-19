import React, { useEffect, useState } from 'react';
import api from '../api';

const TABS = ['Technicians', 'All users', 'All bookings'];

export default function AdminPanel() {
  const [tab, setTab] = useState('Technicians');
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([api.get('/users'), api.get('/bookings/my')]).then(([u, b]) => {
      setUsers(u.data);
      setBookings(b.data);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const technicians = users.filter((u) => u.role === 'technician');
  const unverified = technicians.filter((t) => !t.technicianProfile?.verified);

  const verify = async (id) => {
    await api.put(`/users/${id}/verify`);
    load();
  };

  const removeUser = async (id) => {
    if (!confirm('Remove this user permanently?')) return;
    await api.delete(`/users/${id}`);
    load();
  };

  return (
    <div className="section container">
      <div className="dash-header">
        <div>
          <h1>Admin panel</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0' }}>Verify technicians and oversee platform activity.</p>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-box">
          <div className="stat-num">{users.length}</div>
          <div className="stat-label">Total users</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">{unverified.length}</div>
          <div className="stat-label">Pending verification</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">{bookings.length}</div>
          <div className="stat-label">Total bookings</div>
        </div>
      </div>

      <div className="filter-chips">
        {TABS.map((t) => (
          <button key={t} className={`chip ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="spinner" />
      ) : tab === 'Technicians' ? (
        <div className="list-stack">
          {technicians.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">🛠️</div>
              <p>No technicians have registered yet.</p>
            </div>
          )}
          {technicians.map((t) => (
            <div key={t.id} className="tech-card" style={{ justifyContent: 'space-between', width: '100%' }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div className="tech-avatar">{t.name[0]}</div>
                <div>
                  <h4 style={{ margin: 0 }}>{t.name}</h4>
                  <p style={{ margin: '2px 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {t.email} · {t.phone}
                  </p>
                  <p style={{ margin: '2px 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {t.technicianProfile?.category} · {t.technicianProfile?.experience || 0} yrs exp · ★{' '}
                    {t.technicianProfile?.rating || '—'} ({t.technicianProfile?.totalReviews || 0})
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {t.technicianProfile?.verified ? (
                  <span className="verified-badge">✓ Verified</span>
                ) : (
                  <button className="btn btn-primary" onClick={() => verify(t.id)}>
                    Verify
                  </button>
                )}
                <button className="btn btn-danger" onClick={() => removeUser(t.id)}>
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : tab === 'All users' ? (
        <div className="list-stack">
          {users.map((u) => (
            <div key={u.id} className="tech-card" style={{ justifyContent: 'space-between', width: '100%' }}>
              <div style={{ display: 'flex', gap: 16 }}>
                <div className="tech-avatar">{u.name[0]}</div>
                <div>
                  <h4 style={{ margin: 0 }}>{u.name}</h4>
                  <p style={{ margin: '2px 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{u.email}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span className="badge-role">{u.role}</span>
                {u.role !== 'admin' && (
                  <button className="btn btn-danger" onClick={() => removeUser(u.id)}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="list-stack">
          {bookings.map((b) => (
            <div key={b.id} className="ticket">
              <span className="ticket-id">#{b.id.slice(0, 8).toUpperCase()}</span>
              <div className="ticket-icon">{b.serviceIcon}</div>
              <div className="ticket-body">
                <h4>{b.serviceName}</h4>
                <span className={`status-badge status-${b.status}`}>{b.status}</span>
                <div className="ticket-meta">
                  <span>👤 {b.customerName}</span>
                  <span>🔧 {b.technicianName || 'Unassigned'}</span>
                  <span>📅 {b.date}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
