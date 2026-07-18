import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api';
import BookingTicket from '../components/BookingTicket.jsx';

const FILTERS = ['Open requests', 'My jobs', 'Completed'];

export default function TechnicianDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('Open requests');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.get('/bookings/my').then((res) => {
      setBookings(res.data);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const openRequests = bookings.filter((b) => b.status === 'Requested' && !b.technicianId);
  const myJobs = bookings.filter((b) => b.technicianId === user.id && b.status !== 'Completed');
  const completed = bookings.filter((b) => b.technicianId === user.id && b.status === 'Completed');

  const map = { 'Open requests': openRequests, 'My jobs': myJobs, Completed: completed };
  const filtered = map[filter];

  const profile = user.technicianProfile || {};

  return (
    <div className="section container">
      <div className="dash-header">
        <div>
          <h1>Technician dashboard</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0' }}>
            {profile.verified ? (
              <span className="verified-badge">✓ Verified technician</span>
            ) : (
              <span style={{ color: 'var(--amber)' }}>⏳ Awaiting admin verification</span>
            )}
          </p>
        </div>
      </div>

      <div className="stat-row">
        <div className="stat-box">
          <div className="stat-num">{profile.completedJobs || 0}</div>
          <div className="stat-label">Jobs completed</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">{profile.rating || '—'}</div>
          <div className="stat-label">Average rating ({profile.totalReviews || 0} reviews)</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">{openRequests.length}</div>
          <div className="stat-label">Open requests nearby</div>
        </div>
      </div>

      {!profile.verified && (
        <div className="alert" style={{ background: 'rgba(255,176,32,0.1)', color: '#ffcf7a', border: '1px solid rgba(255,176,32,0.3)' }}>
          Your account is pending admin verification. You can still browse jobs, but customers see a "pending" badge on your profile until verified.
        </div>
      )}

      <div className="filter-chips">
        {FILTERS.map((f) => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f} ({map[f].length})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>Nothing here right now. New job requests will show up automatically.</p>
        </div>
      ) : (
        <div className="list-stack">
          {filtered.map((b) => (
            <BookingTicket key={b.id} booking={b} role="technician" onUpdated={load} />
          ))}
        </div>
      )}
    </div>
  );
}
