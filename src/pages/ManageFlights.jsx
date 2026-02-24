import React, { useState, useEffect } from 'react';
import { indianAirports } from '../components/BookTicket';
import './ManageFlights.css';

const ManageFlights = () => {
  const [flights, setFlights] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    airline: '',
    flightNumber: '',
    origin: '',
    destination: '',
    departureTime: '',
    arrivalTime: '',
    price: ''
  });

  const airlines = ['IndiGo', 'Air India', 'Vistara', 'SpiceJet', 'Akasa Air'];

  useEffect(() => {
    const storedFlights = JSON.parse(localStorage.getItem('managedFlights')) || [];
    setFlights(storedFlights);
  }, []);

  const saveFlights = (updatedFlights) => {
    setFlights(updatedFlights);
    localStorage.setItem('managedFlights', JSON.stringify(updatedFlights));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isEditing) {
      const updatedFlights = flights.map(f => f.id === formData.id ? formData : f);
      saveFlights(updatedFlights);
      setIsEditing(false);
    } else {
      const newFlight = { ...formData, id: Date.now().toString() };
      saveFlights([...flights, newFlight]);
    }
    setFormData({ id: '', airline: '', flightNumber: '', origin: '', destination: '', departureTime: '', arrivalTime: '', price: '' });
  };

  const formatForInput = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    // Adjust for timezone offset to get local ISO string
    const offset = date.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(date.getTime() - offset)).toISOString().slice(0, 16);
    return localISOTime;
  };

  const handleEdit = (flight) => {
    setFormData({ ...flight, departureTime: formatForInput(flight.departureTime), arrivalTime: formatForInput(flight.arrivalTime) });
    setIsEditing(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this flight?')) {
      const updatedFlights = flights.filter(f => f.id !== id);
      saveFlights(updatedFlights);
    }
  };

  return (
    <div className="manage-flights-container">
      <h1 className="manage-flights-header">Manage Flights</h1>
      
      <div className="flight-form-card">
        <h2>{isEditing ? 'Edit Flight' : 'Add New Flight'}</h2>
        <form onSubmit={handleSubmit} className="flight-form">
          <div className="form-row">
            <div className="form-group">
              <label>Airline</label>
              <select name="airline" value={formData.airline} onChange={handleChange} required>
                <option value="">Select Airline</option>
                {airlines.map(airline => (
                  <option key={airline} value={airline}>{airline}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Flight Number</label>
              <input type="text" name="flightNumber" value={formData.flightNumber} onChange={handleChange} required placeholder="e.g. 6E 202" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Origin (IATA)</label>
              <select name="origin" value={formData.origin} onChange={handleChange} required>
                <option value="">Select Origin</option>
                {indianAirports.map(airport => (
                  <option key={airport.code} value={airport.code}>{airport.city} ({airport.code})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Destination (IATA)</label>
              <select name="destination" value={formData.destination} onChange={handleChange} required>
                <option value="">Select Destination</option>
                {indianAirports.map(airport => (
                  <option key={airport.code} value={airport.code}>{airport.city} ({airport.code})</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>Departure Time</label>
              <input type="datetime-local" name="departureTime" value={formData.departureTime} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Arrival Time</label>
              <input type="datetime-local" name="arrivalTime" value={formData.arrivalTime} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-group">
            <label>Price (₹)</label>
            <input type="number" name="price" value={formData.price} onChange={handleChange} required placeholder="e.g. 5000" />
          </div>
          <div className="form-actions">
            <button type="submit" className="save-btn">{isEditing ? 'Update Flight' : 'Add Flight'}</button>
            {isEditing && <button type="button" className="cancel-btn" onClick={() => { setIsEditing(false); setFormData({ id: '', airline: '', flightNumber: '', origin: '', destination: '', departureTime: '', arrivalTime: '', price: '' }); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="flights-list">
        <h2>Existing Flights</h2>
        {flights.length === 0 ? (
          <p className="no-data">No flights available.</p>
        ) : (
          <div className="table-responsive">
            <table className="flights-table">
              <thead>
                <tr>
                  <th>Airline</th>
                  <th>Flight No</th>
                  <th>Route</th>
                  <th>Departure</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {flights.map(flight => (
                  <tr key={flight.id}>
                    <td>{flight.airline}</td>
                    <td>{flight.flightNumber}</td>
                    <td>{flight.origin} → {flight.destination}</td>
                    <td>{new Date(flight.departureTime).toLocaleString()}</td>
                    <td>₹{Number(flight.price).toLocaleString()}</td>
                    <td>
                      <button className="edit-action-btn" onClick={() => handleEdit(flight)}>Edit</button>
                      <button className="delete-action-btn" onClick={() => handleDelete(flight.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageFlights;