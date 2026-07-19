import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import BookingTicket from '../components/BookingTicket.jsx';
import ReviewModal from '../components/ReviewModal.jsx';

const FILTERS = ['All', 'Requested', 'Accepted', 'In Progress', 'Completed', 'Cancelled'];

export default function CustomerDashboard() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [reviewTarget, setReviewTarget] = useState(null);

  const load = () => {
    setLoading(true);
    api.get('/bookings/my').then((res) => {
      setBookings(res.data);
      setLoading(false);
    });
  };

  useEffect(load, []);

  const filtered = filter === 'All' ? bookings : bookings.filter((b) => b.status === filter);

  const stats = {
    total: bookings.length,
    active: bookings.filter((b) => ['Requested', 'Accepted', 'In Progress'].includes(b.status)).length,
    completed: bookings.filter((b) => b.status === 'Completed').length
  };

  return (
    <div className="section container">
      <div className="dash-header">
        <div>
          <h1>My bookings</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0' }}>Track every repair request in one place.</p>
        </div>
        <Link to="/services" className="btn btn-primary">
          + New booking
        </Link>
      </div>

      <div className="stat-row">
        <div className="stat-box">
          <div className="stat-num">{stats.total}</div>
          <div className="stat-label">Total bookings</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">{stats.active}</div>
          <div className="stat-label">Active</div>
        </div>
        <div className="stat-box">
          <div className="stat-num">{stats.completed}</div>
          <div className="stat-label">Completed</div>
        </div>
      </div>

      <div className="filter-chips">
        {FILTERS.map((f) => (
          <button key={f} className={`chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="spinner" />
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🧰</div>
          <p>No bookings here yet. Post a job and a verified technician will pick it up.</p>
          <Link to="/services" className="btn btn-primary" style={{ marginTop: 12 }}>
            Browse services
          </Link>
        </div>
      ) : (
        <div className="list-stack">
          {filtered.map((b) => (
            <BookingTicket key={b.id} booking={b} role="customer" onUpdated={load} onReview={setReviewTarget} />
          ))}
        </div>
      )}

      {reviewTarget && (
        <ReviewModal
          booking={reviewTarget}
          onClose={() => setReviewTarget(null)}
          onSubmitted={() => {
            setReviewTarget(null);
            load();
          }}
        />
      )}
    </div>
  );
}
