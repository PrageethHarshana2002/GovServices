import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AppointmentBookingPage.css';

function AppointmentBookingPage({ user }) {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [purpose, setPurpose] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login', { state: { from: `/services/${serviceId}/book` } });
      return;
    }
    
    if (user.user_type !== 'citizen') {
      setError('Only citizens can book appointments');
      return;
    }
    
    fetchService();
  }, [serviceId, user, navigate]);

  const fetchService = async () => {
    try {
      const response = await axios.get(`/services/${serviceId}/`);
      setService(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching service:', error);
      setError('Failed to load service details');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsBooking(true);
    setError('');

    try {
      const response = await axios.post('/appointments/', {
        service: parseInt(serviceId),
        date: selectedDate,
        time: selectedTime,
        purpose: purpose
      });

      alert('Appointment booked successfully!');
      navigate('/citizen-dashboard');
    } catch (error) {
      console.error('Error booking appointment:', error);
      if (error.response?.data) {
        const errorMessage = typeof error.response.data === 'string' 
          ? error.response.data 
          : JSON.stringify(error.response.data);
        setError(`Failed to book appointment: ${errorMessage}`);
      } else {
        setError('Failed to book appointment. Please try again.');
      }
    } finally {
      setIsBooking(false);
    }
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30); // Allow booking up to 30 days in advance
    return maxDate.toISOString().split('T')[0];
  };

  if (loading) {
    return <div className="loading">Loading service details...</div>;
  }

  if (error && !service) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="appointment-booking-page">
      <div className="booking-container">
        <button className="back-button" onClick={() => navigate('/services')}>
          ← Back to Services
        </button>

        <div className="service-info">
          <h1>Book Appointment</h1>
          <div className="service-details">
            <h2>{service?.name}</h2>
            <p><strong>Department:</strong> {service?.department?.name}</p>
            <p><strong>Description:</strong> {service?.description}</p>
            <p><strong>Processing Time:</strong> {service?.processing_time} days</p>
            <div className={`status-badge ${service?.status}`}>
              {service?.status}
            </div>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="booking-form">
          <div className="form-group">
            <label htmlFor="date">Select Date *</label>
            <input
              type="date"
              id="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={getTodayDate()}
              max={getMaxDate()}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="time">Select Time *</label>
            <input
              type="time"
              id="time"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              min="09:00"
              max="17:00"
              step="1800"
              required
            />
            <small className="time-note">
              Business hours: 9:00 AM to 5:00 PM (30-minute intervals)
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="purpose">Purpose of Visit *</label>
            <textarea
              id="purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Please describe the purpose of your appointment..."
              rows="4"
              required
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="cancel-button"
              onClick={() => navigate('/services')}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="submit-button"
              disabled={!selectedDate || !selectedTime || !purpose || isBooking}
            >
              {isBooking ? 'Booking...' : 'Book Appointment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AppointmentBookingPage;