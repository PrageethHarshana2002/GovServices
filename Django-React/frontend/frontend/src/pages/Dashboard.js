import React from 'react';
import './Dashboard.css';

function Dashboard({ user }) {
  return (
    <div className="dashboard-container">
      <h1>Welcome to your Dashboard</h1>
      <div className="welcome-message">
        <p>Hello, {user.first_name || user.username}!</p>
        <p>This is your government services dashboard.</p>
      </div>
    </div>
  );
}

export default Dashboard;