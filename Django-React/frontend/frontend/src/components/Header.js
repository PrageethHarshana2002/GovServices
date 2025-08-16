import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';

function Header({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate('/login');
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <Link to="/" className="logo">GovServices</Link>
        <nav>
          {/* Only show Services link to citizens and guests (not officers) */}
          {(!user || user.user_type !== 'officer') && (
            <Link to="/services">Services</Link>
          )}
          {user && (
            <Link to={user.user_type === 'officer' ? '/officer-dashboard' : '/citizen-dashboard'}>
              Dashboard
            </Link>
          )}
        </nav>
      </div>
      <div className="header-right">
        {user ? (
          <div className="user-menu">
            <span className="user-greeting">
              {user.first_name || user.username} ({user.user_type})
            </span>
            <button onClick={handleLogout} className="logout-button">Logout</button>
          </div>
        ) : (
          <>
            <Link to="/login" className="login-button">Login</Link>
            <Link to="/register" className="register-button">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;