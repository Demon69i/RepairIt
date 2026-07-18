import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const dashPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'technician' ? '/technician-dashboard' : '/dashboard';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">🔧</span>
          RepairIt
        </Link>

        <nav className="nav-links">
          <Link className={`nav-link ${location.pathname === '/' ? 'active' : ''}`} to="/">
            Home
          </Link>
          <Link className={`nav-link ${location.pathname === '/services' ? 'active' : ''}`} to="/services">
            Services
          </Link>
          {user && (
            <Link className={`nav-link ${location.pathname === dashPath ? 'active' : ''}`} to={dashPath}>
              Dashboard
            </Link>
          )}
        </nav>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {user ? (
            <>
              <span className="badge-role">{user.role}</span>
              <button className="nav-ghost" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-ghost">
                Log in
              </Link>
              <Link to="/register" className="nav-cta">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
