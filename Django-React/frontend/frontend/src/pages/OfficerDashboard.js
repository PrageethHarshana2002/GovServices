import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

function OfficerDashboard({ user }) {
  const [appointments, setAppointments] = useState([]);
  const [departmentServices, setDepartmentServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, pending, confirmed, cancelled, completed
  const [selectedDate, setSelectedDate] = useState('');

  useEffect(() => {
    fetchDepartmentData();
  }, []);

  const fetchDepartmentData = async () => {
    try {
      // Fetch appointments for officer's department
      const appointmentsResponse = await axios.get('/appointments/');
      setAppointments(appointmentsResponse.data);

      // Fetch services for officer's department
      const servicesResponse = await axios.get('/services/', {
        params: { department: user.department?.id }
      });
      setDepartmentServices(servicesResponse.data);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching department data:', error);
      setError('Failed to load dashboard data');
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (appointmentId, newStatus) => {
    const statusMessages = {
      confirmed: 'confirm',
      cancelled: 'cancel',
      completed: 'mark as completed'
    };

    if (!window.confirm(`Are you sure you want to ${statusMessages[newStatus]} this appointment?`)) {
      return;
    }

    try {
      await axios.patch(`/appointments/${appointmentId}/`, {
        status: newStatus
      });
      
      // Update local state
      setAppointments(appointments.map(apt => 
        apt.id === appointmentId 
          ? { ...apt, status: newStatus }
          : apt
      ));
      
      alert(`Appointment ${statusMessages[newStatus]}ed successfully`);
    } catch (error) {
      console.error('Error updating appointment:', error);
      alert(`Failed to ${statusMessages[newStatus]} appointment`);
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

  const getTodaysAppointments = () => {
    const today = new Date().toISOString().split('T')[0];
    return appointments.filter(apt => 
      apt.date === today && 
      (apt.status === 'pending' || apt.status === 'confirmed')
    ).sort((a, b) => a.time.localeCompare(b.time));
  };

  const getFilteredAppointments = () => {
    let filtered = appointments;
    
    if (filter !== 'all') {
      filtered = filtered.filter(apt => apt.status === filter);
    }
    
    if (selectedDate) {
      filtered = filtered.filter(apt => apt.date === selectedDate);
    }
    
    return filtered.sort((a, b) => {
      const dateCompare = new Date(b.date) - new Date(a.date);
      if (dateCompare === 0) {
        return b.time.localeCompare(a.time);
      }
      return dateCompare;
    });
  };

  const todaysAppointments = getTodaysAppointments();
  const filteredAppointments = getFilteredAppointments();

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="loading">Loading officer dashboard...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header officer-header">
        <div className="officer-info">
          <h1>Officer Dashboard</h1>
          <div className="welcome-message">
            <p>Welcome, <strong>{user.first_name || user.username}</strong></p>
            <p className="department-info">
              📋 {user.department?.name || 'No Department Assigned'}
            </p>
            <p className="role-info">Government Service Officer</p>
          </div>
        </div>
        <div className="dashboard-actions">
          <button 
            className="action-btn secondary"
            onClick={fetchDepartmentData}
          >
            🔄 Refresh Data
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Dashboard Stats */}
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-number">{appointments.length}</div>
          <div className="stat-label">Total Appointments</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{todaysAppointments.length}</div>
          <div className="stat-label">Today's Schedule</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">
            {appointments.filter(apt => apt.status === 'pending').length}
          </div>
          <div className="stat-label">Pending Review</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{departmentServices.length}</div>
          <div className="stat-label">Department Services</div>
        </div>
      </div>

      {/* Today's Schedule */}
      {todaysAppointments.length > 0 && (
        <div className="todays-schedule">
          <h3>📅 Today's Schedule</h3>
          <div className="schedule-list">
            {todaysAppointments.map(appointment => (
              <div key={appointment.id} className="schedule-item">
                <div className="schedule-time">
                  {formatTime(appointment.time)}
                </div>
                <div className="schedule-details">
                  <strong>{appointment.citizen?.username || 'Citizen'}</strong>
                  <span className="service-name">
                    {appointment.service?.name || 'Service'}
                  </span>
                </div>
                <div 
                  className="schedule-status"
                  style={{ backgroundColor: getStatusColor(appointment.status) }}
                >
                  {getStatusIcon(appointment.status)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Department Services Overview */}
      <div className="department-services">
        <h3>🏢 Department Services</h3>
        <div className="services-grid">
          {departmentServices.map(service => (
            <div key={service.id} className="service-card">
              <div className="service-header">
                <h4>{service.name}</h4>
                <div 
                  className="service-status"
                  style={{ backgroundColor: getStatusColor(service.status) }}
                >
                  {service.status}
                </div>
              </div>
              <p className="service-description">{service.description}</p>
              <div className="service-info">
                <span>⏱️ {service.processing_time} days processing</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Appointments Management */}
      <div className="appointments-section">
        <div className="section-header">
          <h2>Appointment Management</h2>
          <div className="filter-controls">
            <div className="filter-buttons">
              {['all', 'pending', 'confirmed', 'cancelled', 'completed'].map(status => (
                <button
                  key={status}
                  className={`filter-btn ${filter === status ? 'active' : ''}`}
                  onClick={() => setFilter(status)}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                  <span className="count">
                    ({status === 'all' ? appointments.length : appointments.filter(apt => apt.status === status).length})
                  </span>
                </button>
              ))}
            </div>
            <div className="date-filter">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="date-input"
              />
              {selectedDate && (
                <button
                  className="clear-date"
                  onClick={() => setSelectedDate('')}
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="appointments-list">
          {filteredAppointments.length === 0 ? (
            <div className="no-appointments">
              <div className="empty-state">
                <h3>📋 No appointments found</h3>
                <p>
                  {filter === 'all' 
                    ? "No appointments scheduled for your department yet." 
                    : `No ${filter} appointments found.`
                  }
                </p>
              </div>
            </div>
          ) : (
            filteredAppointments.map(appointment => (
              <div key={appointment.id} className="appointment-card officer-card">
                <div className="appointment-header">
                  <div className="citizen-info">
                    <h3>👤 {appointment.citizen?.first_name || appointment.citizen?.username || 'Citizen'}</h3>
                    <p className="service-name">{appointment.service?.name || 'Service'}</p>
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
                    <span className="label">📞 Contact:</span>
                    <span className="value">
                      {appointment.citizen?.email || 'No email provided'}
                    </span>
                  </div>
                </div>

                <div className="officer-actions">
                  {appointment.status === 'pending' && (
                    <div className="action-buttons">
                      <button
                        className="action-btn success"
                        onClick={() => updateAppointmentStatus(appointment.id, 'confirmed')}
                      >
                        ✅ Confirm
                      </button>
                      <button
                        className="action-btn danger"
                        onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                      >
                        ❌ Cancel
                      </button>
                    </div>
                  )}
                  {appointment.status === 'confirmed' && (
                    <div className="action-buttons">
                      <button
                        className="action-btn primary"
                        onClick={() => updateAppointmentStatus(appointment.id, 'completed')}
                      >
                        ✔️ Mark Complete
                      </button>
                      <button
                        className="action-btn danger"
                        onClick={() => updateAppointmentStatus(appointment.id, 'cancelled')}
                      >
                        ❌ Cancel
                      </button>
                    </div>
                  )}
                  {appointment.status === 'completed' && (
                    <div className="completed-info">
                      <span className="info-text">
                        ✅ Appointment completed successfully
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

export default OfficerDashboard;