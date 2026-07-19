import React, { useState } from 'react';
import api from '../api';

export default function FinalizePricingModal({ booking, onClose, onCompleted }) {
  const [visitCharge, setVisitCharge] = useState('');
  const [laborCharge, setLaborCharge] = useState('');
  const [partsCost, setPartsCost] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const v = Number(visitCharge) || 0;
  const l = Number(laborCharge) || 0;
  const p = Number(partsCost) || 0;
  const total = v + l + p;

  const submit = async (e) => {
    e.preventDefault();
    if (visitCharge === '' || laborCharge === '' || partsCost === '') {
      setError('Please fill in all three fields.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await api.put(`/bookings/${booking.id}/status`, {
        status: 'Completed',
        visitCharge: v,
        laborCharge: l,
        partsCost: p
      });
      onCompleted();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to finalize pricing.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
        display: 'grid', placeItems: 'center', zIndex: 100, padding: 20
      }}
      onClick={onClose}
    >
      <div className="card" style={{ maxWidth: 560, width: '100%' }} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ marginBottom: 2 }}>Update Status</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: '2px 0 16px' }}>
          {booking.serviceName} · {booking.customerName}
        </p>
        <div style={{ borderTop: '1px solid var(--border)', marginBottom: 20 }} />

        <h4 style={{ color: 'var(--steel)', fontSize: '1rem', marginBottom: 14 }}>Finalize Pricing</h4>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={submit}>
          <div className="form-row" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label" style={{ color: 'var(--steel)' }}>Visit Charge (৳)</label>
              <input
                className="form-input"
                type="number"
                min="0"
                step="1"
                value={visitCharge}
                onChange={(e) => setVisitCharge(e.target.value)}
                placeholder="0"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ color: 'var(--steel)' }}>Labor Charge (৳)</label>
              <input
                className="form-input"
                type="number"
                min="0"
                step="1"
                value={laborCharge}
                onChange={(e) => setLaborCharge(e.target.value)}
                placeholder="0"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ color: 'var(--steel)' }}>Parts Cost (৳)</label>
              <input
                className="form-input"
                type="number"
                min="0"
                step="1"
                value={partsCost}
                onChange={(e) => setPartsCost(e.target.value)}
                placeholder="0"
                required
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              background: 'var(--surface-raised)', border: '1px solid var(--border)',
              borderRadius: 8, padding: '12px 16px', margin: '4px 0 20px'
            }}
          >
            <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>Total job cost</span>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.2rem', color: 'var(--amber)' }}>
              ৳{total}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" style={{ flex: 1 }} disabled={busy}>
              {busy ? 'Confirming…' : 'Confirm & Complete'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
