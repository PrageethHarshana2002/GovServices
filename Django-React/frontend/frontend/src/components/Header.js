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
          <Link to="/services">Services</Link>
        </nav>
      </div>
      <div className="header-right">
        {user ? (
          <div className="user-menu">
            <span className="user-greeting">
              Welcome, {user.first_name || user.username}!
            </span>
            <div className="user-dropdown">
              <button className="user-icon">
                {user.first_name?.charAt(0) || user.username.charAt(0)}
              </button>
              <div className="dropdown-content">
                <button onClick={handleLogout}>Logout</button>
              </div>
            </div>
          </div>
        ) : (
            <div className="header-right">
            <Link to="/login" className="login-button">Login</Link>
            <Link to="/register" className="register-button">Register</Link>
            </div>
        )}
      </div>
    </header>
  );
}

export default Header;