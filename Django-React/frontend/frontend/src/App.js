import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Header from './components/Header';
import Services from './pages/Services';
import './App.css';

axios.defaults.baseURL = 'http://localhost:8000/api';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Token ${token}`;
      // Fetch user data if token exists
      axios.get('/users/me/')
        .then(response => setUser(response.data))
        .catch(() => {
          localStorage.removeItem('token');
          delete axios.defaults.headers.common['Authorization'];
        });
    }
  }, []);

  const handleLogin = (data) => {
    localStorage.setItem('token', data.token);
    axios.defaults.headers.common['Authorization'] = `Token ${data.token}`;
    setUser({
      id: data.user_id,
      username: data.username,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <Router>
      <Header user={user} onLogout={handleLogout} />
      <Routes>

        <Route path="/" element={<Services />} />

      </Routes>
      
    </Router>
  );
}

 export default App;