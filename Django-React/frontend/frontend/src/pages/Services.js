import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Services.css';

function ServicesPage() {
  const [departments, setDepartments] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedDept, setSelectedDept] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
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
      const response = await axios.get('http://localhost:8000/api/departments/');
      setDepartments(response.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const fetchServices = async () => {
    try {
      let url = 'http://localhost:8000/api/services/';
      if (selectedDept !== 'all') {
        url += `?department=${selectedDept}`;
      }
      const response = await axios.get(url);
      setServices(response.data);
    } catch (error) {
      console.error('Error fetching services:', error);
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
          
          <select>
            <option>All Locations</option>
            {/* Add location options if needed */}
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
                className="view-btn"
                onClick={() => navigate(`/services/${service.id}`)}
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ServicesPage;