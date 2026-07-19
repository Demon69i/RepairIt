import React, { useState } from 'react';
import api from '../api';
import FinalizePricingModal from './FinalizePricingModal.jsx';

const NEXT_STATUS = {
  Requested: 'Accepted',
  Accepted: 'In Progress',
  'In Progress': 'Completed'
};

export default function BookingTicket({ booking, role, onUpdated, onReview }) {
  const [busy, setBusy] = useState(false);
  const [showPricing, setShowPricing] = useState(false);

  const advance = async () => {
    const next = NEXT_STATUS[booking.status];
    if (!next) return;

    // Completing a job requires finalizing pricing first — open modal instead of calling the API directly
    if (next === 'Completed') {
      setShowPricing(true);
      return;
    }

    setBusy(true);
    try {
      await api.put(`/bookings/${booking.id}/status`, { status: next });
      onUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking.');
    } finally {
      setBusy(false);
    }
  };

  const cancel = async () => {
    if (!confirm('Cancel this booking?')) return;
    setBusy(true);
    try {
      await api.put(`/bookings/${booking.id}/status`, { status: 'Cancelled' });
      onUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setBusy(false);
    }
  };

  const accept = async () => {
    setBusy(true);
    try {
      await api.put(`/bookings/${booking.id}/status`, { status: 'Accepted' });
      onUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to accept booking.');
    } finally {
      setBusy(false);
    }
  };

  const isOpenRequest = booking.status === 'Requested' && !booking.technicianId;

  return (
    <div className="ticket">
      <span className="ticket-id">#{booking.id.slice(0, 8).toUpperCase()}</span>
      <div className="ticket-icon">{booking.serviceIcon}</div>
      <div className="ticket-body">
        <h4>{booking.serviceName}</h4>
        <span className={`status-badge status-${booking.status}`}>{booking.status}</span>
        <div className="ticket-meta">
          <span>📅 {booking.date} · {booking.timeSlot}</span>
          <span>📍 {booking.address}</span>
        </div>
        <div className="ticket-meta">
          {role !== 'customer' && <span>👤 {booking.customerName} ({booking.customerPhone})</span>}
          {role !== 'technician' && booking.technicianName && (
            <span>🔧 {booking.technicianName} ({booking.technicianPhone})</span>
          )}
          {booking.pricing ? (
            <span>৳ Final: {booking.pricing.finalCost}</span>
          ) : (
            <span>৳ Est. {booking.estimatedCost}</span>
          )}
        </div>
        {booking.pricing && (
          <div className="ticket-meta" style={{ marginTop: 2 }}>
            <span>Visit ৳{booking.pricing.visitCharge}</span>
            <span>Labor ৳{booking.pricing.laborCharge}</span>
            <span>Parts ৳{booking.pricing.partsCost}</span>
          </div>
        )}
        {booking.problemDescription && (
          <div className="ticket-meta" style={{ marginTop: 4 }}>
            <span>"{booking.problemDescription}"</span>
          </div>
        )}
      </div>
      <div className="ticket-actions">
        {role === 'technician' && isOpenRequest && (
          <button className="btn btn-primary" disabled={busy} onClick={accept}>
            Accept job
          </button>
        )}
        {role === 'technician' && !isOpenRequest && NEXT_STATUS[booking.status] && (
          <button className="btn btn-primary" disabled={busy} onClick={advance}>
            {NEXT_STATUS[booking.status] === 'Completed' ? 'Finalize & complete' : `Mark ${NEXT_STATUS[booking.status]}`}
          </button>
        )}
        {role === 'customer' && ['Requested', 'Accepted'].includes(booking.status) && (
          <button className="btn btn-danger" disabled={busy} onClick={cancel}>
            Cancel
          </button>
        )}
        {role === 'customer' && booking.status === 'Completed' && onReview && (
          <button className="btn btn-secondary" onClick={() => onReview(booking)}>
            Leave review
          </button>
        )}
      </div>

      {showPricing && (
        <FinalizePricingModal
          booking={booking}
          onClose={() => setShowPricing(false)}
          onCompleted={() => {
            setShowPricing(false);
            onUpdated();
          }}
        />
      )}
    </div>
  );
}
