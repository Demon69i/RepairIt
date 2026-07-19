import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api';

export default function Services() {
  const [services, setServices] = useState([]);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/services').then((res) => setServices(res.data));
  }, []);

  const handleBook = (serviceId) => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate(`/book/${serviceId}`);
  };

  return (
    <div className="section container">
      <div className="section-head">
        <div>
          <h2>All service categories</h2>
          <p>Choose a category to request a verified technician.</p>
        </div>
      </div>
      <div className="grid-services">
        {services.map((s) => (
          <div key={s.id} className="service-card">
            <div className="service-icon">{s.icon}</div>
            <h3>{s.name}</h3>
            <p>{s.description}</p>
            <span className="service-fee">From ৳{s.baseFee}</span>
            {user?.role !== 'technician' && user?.role !== 'admin' && (
              <button className="btn btn-primary" style={{ marginTop: 8 }} onClick={() => handleBook(s.id)}>
                Book now
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
