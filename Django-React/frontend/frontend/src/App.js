import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Header from './components/Header';
import Services from './pages/Services';
import Register from './pages/Register';
import CitizenDashboard from './pages/CitizenDashboard';
import OfficerDashboard from './pages/OfficerDashboard';
import Login from './pages/Login';
import AppointmentBookingPage from './pages/AppointmentBookingPage';
import './App.css';

axios.defaults.baseURL = 'http://localhost:8000/api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // Add this line to declare loading state

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Token ${token}`;
      axios.get('/users/me/')
        .then(response => {
          setUser(response.data);
          setLoading(false);
        })
        .catch(() => {
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const handleLogin = async (data) => {
    localStorage.setItem('token', data.token);
    axios.defaults.headers.common['Authorization'] = `Token ${data.token}`;
    try {
      const userResponse = await axios.get(`/users/${data.user_id}/`);
      const userData = {
        ...userResponse.data,
        id: data.user_id,
        token: data.token
      };
      console.log('Login userData:', userData);
      setUser(userData);
      return userData;
    } catch (error) {
      console.error('Error fetching user details:', error);
      const userData = {
        id: data.user_id,
        username: data.username,
        user_type: data.user_type,
        department: data.department ? { id: data.department } : null
      };
      console.log('Fallback userData:', userData);
      setUser(userData);
      return userData;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Router>
      <Header user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Services />} />
        <Route path="/services" element={<Services />} />

        <Route 
          path="/register" 
          element={user ? <Navigate to="/" /> : <Register />} 
        />
        <Route 
          path="/citizen-dashboard" 
          element={user?.user_type === 'citizen' ? 
            <CitizenDashboard user={user} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/officer-dashboard" 
          element={user?.user_type === 'officer' ? 
            <OfficerDashboard user={user} /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/login" 
          element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} 
        />

        <Route 
          path="/services/:serviceId/book"
          element={<AppointmentBookingPage user={user} />}
        />
      </Routes>
    </Router>
  );
}

export default App;