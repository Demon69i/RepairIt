import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const CATEGORIES = [
  { id: 'svc-electrician', name: 'Electrician' },
  { id: 'svc-plumber', name: 'Plumber' },
  { id: 'svc-ac', name: 'AC Service' },
  { id: 'svc-carpenter', name: 'Carpenter' },
  { id: 'svc-painter', name: 'Painter' },
  { id: 'svc-appliance', name: 'Appliance Repair' }
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('customer');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    category: 'svc-electrician',
    skills: '',
    experience: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await register({ ...form, role });
      if (user.role === 'technician') navigate('/technician-dashboard');
      else navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="card auth-card">
        <h2>Create your account</h2>
        <p>Join RepairIt as a customer or a technician.</p>

        <div className="role-toggle">
          <button type="button" className={role === 'customer' ? 'active' : ''} onClick={() => setRole('customer')}>
            I need a service
          </button>
          <button
            type="button"
            className={role === 'technician' ? 'active' : ''}
            onClick={() => setRole('technician')}
          >
            I'm a technician
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full name</label>
            <input className="form-input" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                className="form-input"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                className="form-input"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                minLength={6}
                required
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" name="phone" value={form.phone} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-input" name="address" value={form.address} onChange={handleChange} required />
            </div>
          </div>

          {role === 'technician' && (
            <>
              <div className="form-group">
                <label className="form-label">Service category</label>
                <select className="form-select" name="category" value={form.category} onChange={handleChange}>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Skills (comma separated)</label>
                  <input
                    className="form-input"
                    name="skills"
                    value={form.skills}
                    onChange={handleChange}
                    placeholder="Wiring, switchboard install"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Years of experience</label>
                  <input
                    className="form-input"
                    name="experience"
                    value={form.experience}
                    onChange={handleChange}
                    placeholder="3"
                  />
                </div>
              </div>
              <div className="alert" style={{ background: 'rgba(78,155,209,0.1)', color: '#8fc6ea', border: '1px solid rgba(78,155,209,0.3)' }}>
                Your account will show as "unverified" until an admin approves it.
              </div>
            </>
          )}

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
