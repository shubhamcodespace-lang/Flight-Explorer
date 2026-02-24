import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './BookingConfirmation.css';

const BookingConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { bookingData } = location.state || {};

  if (!bookingData) {
    return (
      <div className="booking-confirmation-container">
        <h1 className="booking-confirmation-header">No Booking Data Found</h1>
        <p className="booking-confirmation-subheader no-booking-data-found">Please complete a booking to see the confirmation.</p>
        <button onClick={() => navigate('/book-ticket')} className="view-my-bookings-btn">Book a Flight</button>
      </div>
    );
  }

  const { flight, passengers, contactEmail, contactPhone, date, id, payment } = bookingData;

  return (
    <div className="booking-confirmation-container">
      <h1 className="booking-confirmation-header">Booking Confirmed!</h1>
      <p className="booking-confirmation-subheader">Your flight booking with ID <strong>{id}</strong> is confirmed. Thank you for choosing Flight Explorer.</p>

      <div className="booking-confirmation-section flight-summary">
        <h2 className="booking-confirmation-section-title">Flight Summary</h2>
        {flight.segments.map((segment, idx) => (
            <div key={idx} style={{ marginBottom: '20px', borderBottom: idx < flight.segments.length - 1 ? '1px solid #eee' : 'none', paddingBottom: '10px' }}>
                {flight.tripType === 'round-trip' && <div style={{fontWeight:'bold', color:'var(--primary)', marginBottom:'5px'}}>{idx === 0 ? 'Outbound' : 'Return'}</div>}
                {flight.tripType === 'multi-city' && <div style={{fontWeight:'bold', color:'var(--primary)', marginBottom:'5px'}}>Flight {idx + 1}</div>}
                <div className="detail-row"><span className="detail-label">From</span> <span className="detail-value">{segment.departure?.iata}</span></div>
                <div className="detail-row"><span className="detail-label">To</span> <span className="detail-value">{segment.arrival?.iata}</span></div>
                <div className="detail-row"><span className="detail-label">Airline</span> <span className="detail-value">{segment.airline?.name} ({segment.flight?.iata})</span></div>
                <div className="detail-row"><span className="detail-label">Departure</span> <span className="detail-value">{new Date(segment.departure.scheduled).toLocaleString()}</span></div>
            </div>
        ))}
        <div className="detail-row" style={{marginTop: '10px'}}><span className="detail-label">Booking Date</span> <span className="detail-value">{new Date(date).toLocaleString()}</span></div>
      </div>

      <div className="booking-confirmation-section">
        <h2 className="booking-confirmation-section-title">Passenger Information</h2>
        <ul className="passenger-list">
            {passengers.map((p, index) => (
                <li key={index} className="passenger-item">
                    <span>{p.name}</span>
                    <span>Age: {p.age}</span>
                    <span>{p.gender}</span>
                </li>
            ))}
        </ul>
      </div>

      <div className="booking-confirmation-section">
        <h2 className="booking-confirmation-section-title">Contact Information</h2>
        <div className="detail-row"><span className="detail-label">Email</span> <span className="detail-value">{contactEmail}</span></div>
        <div className="detail-row"><span className="detail-label">Phone</span> <span className="detail-value">{contactPhone}</span></div>
      </div>

      {payment && (
        <div className="booking-confirmation-section">
          <h2 className="booking-confirmation-section-title">Payment Summary</h2>
          <div className="detail-row">
            <span className="detail-label">Base Fare ({passengers.length} Traveler{passengers.length > 1 ? 's' : ''})</span>
            <span className="detail-value">₹{(payment.basePrice * passengers.length).toLocaleString()}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Taxes & Surcharges</span>
            <span className="detail-value">₹{payment.taxes.toLocaleString()}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Convenience Fee</span>
            <span className="detail-value">₹{payment.fees.toLocaleString()}</span>
          </div>
          {payment.discount > 0 && (
            <div className="detail-row">
              <span className="detail-label" style={{ color: '#4ade80' }}>Discount</span>
              <span className="detail-value" style={{ color: '#4ade80' }}>-₹{payment.discount.toLocaleString()}</span>
            </div>
          )}
          <div className="detail-row payment-summary-total">
            <span className="detail-label">Total Amount</span>
            <span className="detail-value">₹{payment.total.toLocaleString()}</span>
          </div>
        </div>
      )}

      <button onClick={() => navigate('/my-bookings')} className="view-my-bookings-btn">View My Bookings</button>
    </div>
  );
};

export default BookingConfirmation;