import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Home() {
  const [services, setServices] = useState([]);

  useEffect(() => {
    api.get('/services').then((res) => setServices(res.data));
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container">
          <div className="hero-eyebrow">⚙ Verified local technicians, on your schedule</div>
          <h1>
            Something broken at home? <span className="hero-accent">Book a verified fix</span>, not a gamble.
          </h1>
          <p>
            RepairIt connects you with background-checked electricians, plumbers, AC technicians and more —
            with live status tracking from request to repair.
          </p>
          <div className="hero-actions">
            <Link to="/services" className="btn btn-primary">
              Browse services
            </Link>
            <Link to="/register" className="btn btn-secondary">
              Join as a technician
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Popular service categories</h2>
              <p>Every technician is ID-verified before appearing on the platform.</p>
            </div>
            <Link to="/services" className="nav-link">
              View all →
            </Link>
          </div>
          <div className="grid-services">
            {services.slice(0, 6).map((s) => (
              <Link to={`/services`} key={s.id} className="service-card">
                <div className="service-icon">{s.icon}</div>
                <h3>{s.name}</h3>
                <p>{s.description}</p>
                <span className="service-fee">From ৳{s.baseFee}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <h2>How it works</h2>
              <p>From request to a finished job, tracked at every step.</p>
            </div>
          </div>
          <div className="grid-services">
            <div className="service-card">
              <div className="service-icon">📋</div>
              <h3>Post the job</h3>
              <p>Pick a category, describe the problem, choose a time slot.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">🤝</div>
              <h3>Get matched</h3>
              <p>A verified technician accepts your request or you pick one directly.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">📍</div>
              <h3>Track live status</h3>
              <p>Watch the job move from Accepted to In Progress to Completed.</p>
            </div>
            <div className="service-card">
              <div className="service-icon">⭐</div>
              <h3>Rate the work</h3>
              <p>Leave a rating so the next customer knows what to expect.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
