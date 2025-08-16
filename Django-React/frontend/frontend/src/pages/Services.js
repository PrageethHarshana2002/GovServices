import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Services.css';

function ServicesPage({ user }) {
  const [departments, setDepartments] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedDept, setSelectedDept] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [appointmentData, setAppointmentData] = useState({
    date: '',
    time: '',
    purpose: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchDepartments();
    fetchServices();
  }, []);

  useEffect(() => {
    fetchServices();
  }, [selectedDept]);

  const fetchDepartments = async () => {
    try {
      const response = await axios.get('/departments/');
      setDepartments(response.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const fetchServices = async () => {
    try {
      let url = '/services/';
      if (selectedDept !== 'all') {
        url += `?department=${selectedDept}`;
      }
      const response = await axios.get(url);
      setServices(response.data);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const handleBookAppointment = (service) => {
    if (!user) {
      navigate('/login', { state: { from: '/services' } });
      return;
    }
    
    if (user.user_type !== 'citizen') {
      alert('Only citizens can book appointments');
      return;
    }
    
    setSelectedService(service);
    setShowAppointmentModal(true);
  };

  const handleAppointmentSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/appointments/', {
        service: selectedService.id,
        date: appointmentData.date,
        time: appointmentData.time,
        purpose: appointmentData.purpose
      });
      alert('Appointment booked successfully!');
      setShowAppointmentModal(false);
    } catch (error) {
      console.error('Error booking appointment:', error);
      alert('Failed to book appointment');
    }
  };

  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'green';
      case 'limited': return 'orange';
      case 'unavailable': return 'red';
      default: return 'gray';
    }
  };

  return (
    <div className="services-page">
      <h1>Government Services Directory</h1>
      <p className="subtitle">Find and apply for government services with ease</p>
      
      <div className="search-filter">
        <input
          type="text"
          placeholder="Search for services..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        
        <div className="filters">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
          >
            <option value="all">All Services</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.id}>{dept.name}</option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="services-list">
        {filteredServices.map(service => (
          <div key={service.id} className="service-card">
            <div className="service-header">
              <h3>{service.name}</h3>
              <span 
                className="status-badge"
                style={{ backgroundColor: getStatusColor(service.status) }}
              >
                {service.status}
              </span>
            </div>
            <p className="service-dept">{service.department.name}</p>
            <p className="service-desc">{service.description}</p>
            <div className="service-footer">
              <span>Estimated processing: {service.processing_time} days</span>
                <button 
                className="book-btn"
                onClick={() => navigate(`/services/${service.id}/book`)}
                disabled={service.status === 'unavailable'}
                >
                Book Appointment
                </button>
            </div>
          </div>
        ))}
      </div>

      {showAppointmentModal && (
        <div className="modal-overlay">
          <div className="appointment-modal">
            <h3>Book Appointment for {selectedService?.name}</h3>
            <form onSubmit={handleAppointmentSubmit}>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={appointmentData.date}
                  onChange={(e) => setAppointmentData({...appointmentData, date: e.target.value})}
                  required
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="form-group">
                <label>Time</label>
                <input
                  type="time"
                  value={appointmentData.time}
                  onChange={(e) => setAppointmentData({...appointmentData, time: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Purpose</label>
                <textarea
                  value={appointmentData.purpose}
                  onChange={(e) => setAppointmentData({...appointmentData, purpose: e.target.value})}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowAppointmentModal(false)}>
                  Cancel
                </button>
                <button type="submit">Confirm Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ServicesPage;