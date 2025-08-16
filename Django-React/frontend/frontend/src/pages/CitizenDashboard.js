import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

function CitizenDashboard({ user }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, pending, confirmed, cancelled, completed
  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get('/appointments/');
      setAppointments(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setError('Failed to load appointments');
      setLoading(false);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) {
      return;
    }

    try {
      await axios.patch(`/appointments/${appointmentId}/`, {
        status: 'cancelled'
      });
      
      // Update the local state
      setAppointments(appointments.map(apt => 
        apt.id === appointmentId 
          ? { ...apt, status: 'cancelled' }
          : apt
      ));
      
      alert('Appointment cancelled successfully');
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      alert('Failed to cancel appointment');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffc107';
      case 'confirmed': return '#28a745';
      case 'cancelled': return '#dc3545';
      case 'completed': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'confirmed': return '✅';
      case 'cancelled': return '❌';
      case 'completed': return '✔️';
      default: return '📅';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const filteredAppointments = appointments.filter(appointment => {
    if (filter === 'all') return true;
    return appointment.status === filter;
  });

  const getUpcomingAppointments = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return appointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate >= today && (apt.status === 'pending' || apt.status === 'confirmed');
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const upcomingAppointments = getUpcomingAppointments();

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>Citizen Dashboard</h1>
        <div className="welcome-message">
          <p>Welcome back, <strong>{user.first_name || user.username}</strong>!</p>
          <p className="user-info">Manage your government service appointments</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <button 
          className="action-btn primary"
          onClick={() => navigate('/services')}
        >
          📝 Book New Appointment
        </button>
        <button 
          className="action-btn secondary"
          onClick={fetchAppointments}
        >
          🔄 Refresh Appointments
        </button>
      </div>

      {/* Dashboard Stats */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-number">{appointments.length}</div>
          <div className="stat-label">Total Appointments</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{upcomingAppointments.length}</div>
          <div className="stat-label">Upcoming</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">
            {appointments.filter(apt => apt.status === 'pending').length}
          </div>
          <div className="stat-label">Pending</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">
            {appointments.filter(apt => apt.status === 'confirmed').length}
          </div>
          <div className="stat-label">Confirmed</div>
        </div>
      </div>

      {/* Upcoming Appointments Alert */}
      {upcomingAppointments.length > 0 && (
        <div className="upcoming-alert">
          <h3>🔔 Next Appointment</h3>
          <div className="next-appointment">
            <strong>{upcomingAppointments[0].service?.name || 'Service'}</strong>
            <span>{formatDate(upcomingAppointments[0].date)} at {formatTime(upcomingAppointments[0].time)}</span>
          </div>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      {/* Appointments Section */}
      <div className="appointments-section">
        <div className="section-header">
          <h2>My Appointments</h2>
          <div className="filter-buttons">
            {['all', 'pending', 'confirmed', 'cancelled', 'completed'].map(status => (
              <button
                key={status}
                className={`filter-btn ${filter === status ? 'active' : ''}`}
                onClick={() => setFilter(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
                {status !== 'all' && (
                  <span className="count">
                    ({appointments.filter(apt => apt.status === status).length})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="appointments-list">
          {filteredAppointments.length === 0 ? (
            <div className="no-appointments">
              <div className="empty-state">
                <h3>📅 No appointments found</h3>
                <p>
                  {filter === 'all' 
                    ? "You haven't booked any appointments yet." 
                    : `No ${filter} appointments found.`
                  }
                </p>
                <button 
                  className="action-btn primary"
                  onClick={() => navigate('/services')}
                >
                  Book Your First Appointment
                </button>
              </div>
            </div>
          ) : (
            filteredAppointments.map(appointment => (
              <div key={appointment.id} className="appointment-card">
                <div className="appointment-header">
                  <div className="service-info">
                    <h3>{appointment.service?.name || 'Service'}</h3>
                    <p className="department">
                      {appointment.service?.department?.name || 'Department'}
                    </p>
                  </div>
                  <div 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(appointment.status) }}
                  >
                    {getStatusIcon(appointment.status)} {appointment.status.toUpperCase()}
                  </div>
                </div>

                <div className="appointment-details">
                  <div className="detail-row">
                    <span className="label">📅 Date:</span>
                    <span className="value">{formatDate(appointment.date)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">🕒 Time:</span>
                    <span className="value">{formatTime(appointment.time)}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">📝 Purpose:</span>
                    <span className="value">{appointment.purpose}</span>
                  </div>
                  <div className="detail-row">
                    <span className="label">📅 Booked on:</span>
                    <span className="value">
                      {new Date(appointment.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="appointment-actions">
                  {appointment.status === 'pending' && (
                    <button
                      className="action-btn danger"
                      onClick={() => cancelAppointment(appointment.id)}
                    >
                      Cancel Appointment
                    </button>
                  )}
                  {appointment.status === 'confirmed' && (
                    <div className="confirmed-info">
                      <span className="info-text">
                        ✅ Your appointment is confirmed. Please arrive 15 minutes early.
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default CitizenDashboard;