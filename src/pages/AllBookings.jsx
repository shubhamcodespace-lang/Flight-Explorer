import React, { useState, useEffect } from 'react';
import './AllBookings.css';

const AllBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // In a real app, this would fetch from a backend. 
    // For this demo, we read the same localStorage key used by users.
    const storedBookings = JSON.parse(localStorage.getItem('myBookings')) || [];
    setBookings(storedBookings.reverse());
  }, []);

  const filteredBookings = bookings.filter(booking => {
    const term = searchTerm.toLowerCase();
    const idMatch = booking.id.toLowerCase().includes(term);
    const airlineMatch = booking.flight?.airline?.name?.toLowerCase().includes(term);
    const passengerMatch = booking.passengers.some(p => p.name.toLowerCase().includes(term));
    return idMatch || airlineMatch || passengerMatch;
  });

  const handleDeleteBooking = (id) => {
    if (window.confirm('Are you sure you want to cancel/delete this booking?')) {
      const updatedBookings = bookings.filter(b => b.id !== id);
      setBookings(updatedBookings);
      localStorage.setItem('myBookings', JSON.stringify(updatedBookings.reverse())); // Reverse back for storage order
    }
  };

  return (
    <div className="all-bookings-container">
      <h1 className="all-bookings-header">All Bookings</h1>
      
      <div className="search-bar-container">
        <input 
          type="text" 
          placeholder="Search by Booking ID, Airline, or Passenger Name..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="bookings-list">
        {filteredBookings.length === 0 ? (
          <p className="no-data">No bookings found.</p>
        ) : (
          <div className="table-responsive">
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Airline</th>
                  <th>Route</th>
                  <th>Date</th>
                  <th>Passengers</th>
                  <th>Total</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.map(booking => (
                  <tr key={booking.id}>
                    <td className="booking-id-cell">{booking.id}</td>
                    <td>{booking.flight?.airline?.name || 'N/A'}</td>
                    <td>{booking.flight?.departure?.iata} → {booking.flight?.arrival?.iata}</td>
                    <td>{new Date(booking.date).toLocaleDateString()}</td>
                    <td>
                      <div className="passenger-names">
                        {booking.passengers.map((p, i) => (
                          <div key={i}>{p.name}</div>
                        ))}
                      </div>
                    </td>
                    <td>₹{booking.payment?.total?.toLocaleString() || '0'}</td>
                    <td>
                      <button className="delete-action-btn" onClick={() => handleDeleteBooking(booking.id)}>Cancel</button>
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

export default AllBookings;