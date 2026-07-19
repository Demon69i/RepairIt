import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';

const TIME_SLOTS = ['9:00 AM - 11:00 AM', '11:00 AM - 1:00 PM', '2:00 PM - 4:00 PM', '4:00 PM - 6:00 PM', '6:00 PM - 8:00 PM'];

export default function BookService() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [form, setForm] = useState({
    technicianId: '',
    date: '',
    timeSlot: TIME_SLOTS[0],
    address: '',
    problemDescription: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/services/${serviceId}`).then((res) => setService(res.data));
    api.get('/users/technicians', { params: { category: serviceId } }).then((res) => setTechnicians(res.data));
  }, [serviceId]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/bookings', {
        serviceId,
        technicianId: form.technicianId || null,
        date: form.date,
        timeSlot: form.timeSlot,
        address: form.address,
        problemDescription: form.problemDescription
      });
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 1200);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create booking.');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="section container" style={{ maxWidth: 640 }}>
      <div className="section-head">
        <div>
          <h2>
            {service?.icon} Book {service?.name || '…'}
          </h2>
          <p>Base estimate: ৳{service?.baseFee ?? '—'} (final cost confirmed by technician)</p>
        </div>
      </div>

      {success && <div className="alert alert-success">Booking request sent! Redirecting to your dashboard…</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Preferred technician (optional)</label>
          <select className="form-select" name="technicianId" value={form.technicianId} onChange={handleChange}>
            <option value="">Any available verified technician</option>
            {technicians.map((t) => (
              <option key={t.id} value={t.id} disabled={!t.technicianProfile?.verified}>
                {t.name} {t.technicianProfile?.verified ? '✓ Verified' : '(pending verification)'}
                {t.technicianProfile?.rating ? ` — ★${t.technicianProfile.rating}` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              className="form-input"
              type="date"
              name="date"
              min={today}
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Time slot</label>
            <select className="form-select" name="timeSlot" value={form.timeSlot} onChange={handleChange}>
              {TIME_SLOTS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Service address</label>
          <input
            className="form-input"
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="House, Road, Area, City"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Describe the problem</label>
          <textarea
            className="form-textarea"
            name="problemDescription"
            value={form.problemDescription}
            onChange={handleChange}
            placeholder="E.g. Ceiling fan makes a rattling noise and switch sparks occasionally."
          />
        </div>

        <button className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Sending request…' : 'Confirm booking request'}
        </button>
      </form>
    </div>
  );
}
