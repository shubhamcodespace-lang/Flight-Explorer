import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './BookingDetails.css';
import FlightMap from '../components/FlightMap';
import { indianAirports } from '../components/BookTicket';

const BookingDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { flight } = location.state || {}; // Get flight data passed from navigation

  // Find airport data for the map
  const departureAirport = indianAirports.find(
    (a) => a.code === flight?.segments?.[0]?.departure?.iata
  );
  const arrivalAirport = indianAirports.find((a) => a.code === flight?.segments?.[flight.segments.length - 1]?.arrival?.iata);

  const [passengers, setPassengers] = useState([{
    name: '',
    age: '',
    gender: 'Male'
  }]);
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [pendingBookingData, setPendingBookingData] = useState(null);
  const [paymentError, setPaymentError] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMessage, setCouponMessage] = useState(null);

  const availableCoupons = [
    { code: 'SAVE10', description: '10% off', type: 'percent', value: 10 },
    { code: 'FLY200', description: '₹200 off', type: 'fixed', value: 200 }
  ];

  // Price Calculation
  const basePrice = flight?.price || 0;
  const taxes = Math.round(basePrice * passengers.length * 0.18); // 18% GST
  const fees = 300; // Convenience Fee
  const subTotal = (basePrice * passengers.length) + taxes + fees;

  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percent') {
      discountAmount = Math.round(subTotal * (appliedCoupon.value / 100));
    } else if (appliedCoupon.type === 'fixed') {
      discountAmount = appliedCoupon.value;
    }
  }
  
  const totalPrice = Math.max(0, subTotal - discountAmount);

  const handlePassengerChange = (index, field, value) => {
    const updatedPassengers = [...passengers];
    updatedPassengers[index][field] = value;
    setPassengers(updatedPassengers);
  };

  const addPassenger = () => {
    if (passengers.length < 5) { // Limit to 5 passengers
      setPassengers([...passengers, { name: '', age: '', gender: 'Male' }]);
    }
  };

  const removePassenger = (index) => {
    if (passengers.length > 1) {
      setPassengers(passengers.filter((_, i) => i !== index));
    }
  };

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    const coupon = availableCoupons.find(c => c.code === code);
    if (coupon) {
      setAppliedCoupon(coupon);
      setCouponMessage({ text: `Coupon ${coupon.code} applied: ${coupon.description}`, type: 'success' });
    } else {
      setAppliedCoupon(null);
      setCouponMessage({ text: 'Invalid coupon code', type: 'error' });
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    setCouponMessage(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setPaymentError('');
    const bookingId = `FE-${Date.now()}`;
    const bookingData = {
      id: bookingId,
      flight,
      passengers,
      contactEmail,
      contactPhone,
      date: new Date().toISOString(),
      payment: {
        basePrice,
        taxes,
        fees,
        discount: discountAmount,
        total: totalPrice
      }
    };

    setPendingBookingData(bookingData);
    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = () => {
    // Save booking to local storage (for demo purposes)
    const existingBookings = JSON.parse(localStorage.getItem('myBookings')) || [];
    localStorage.setItem('myBookings', JSON.stringify([...existingBookings, pendingBookingData]));

    console.log('Booking Submitted:', pendingBookingData);
    // Navigate to confirmation page with booking data
    navigate('/booking-confirmation', { state: { bookingData: pendingBookingData } });
    setIsPaymentModalOpen(false);
  };

  const handlePaymentFailure = () => {
    setPaymentError('Your payment could not be processed. Please try again or use a different payment method.');
  };

  if (!flight) {
    return (
      <div className="booking-details-container">
        <h1 className="booking-details-header">No Flight Selected</h1>
        <p className="no-flight-selected-message">Please select a flight to book.</p>
        <button onClick={() => navigate('/book-ticket')} className="confirm-booking-btn">Back to Search</button>
      </div>
    );
  }

  return (
    <div className="booking-details-container">
      {isPaymentModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 className="modal-title">Complete Your Payment</h2>
            <p className="modal-text">You are about to book a flight. Please confirm the total amount and simulate the payment process.</p>
            <div className="modal-total">
              ₹{totalPrice.toLocaleString()}
            </div>
            <div className="modal-button-group">
              <button className="modal-button modal-button-success" onClick={handlePaymentSuccess}>Simulate Success</button>
              <button className="modal-button modal-button-failure" onClick={handlePaymentFailure}>Simulate Failure</button>
            </div>
            {paymentError && (
              <div className="payment-error">{paymentError}</div>
            )}
            <button 
              onClick={() => setIsPaymentModalOpen(false)} 
              className="modal-cancel-btn"
            >Cancel Payment</button>
          </div>
        </div>
      )}

      <h1 className="booking-details-header">Booking Details</h1>
      
      {flight && (
        <div className="booking-details-section flight-summary">
          <h2 className="booking-details-section-title">Flight Summary</h2>
          {flight.segments.map((segment, idx) => (
            <div key={idx} style={{ marginBottom: '15px', borderBottom: idx < flight.segments.length - 1 ? '1px solid #eee' : 'none', paddingBottom: '10px' }}>
                {flight.tripType === 'round-trip' && <h4 style={{margin: '0 0 5px 0', color: 'var(--primary)'}}>{idx === 0 ? 'Outbound' : 'Return'} Flight</h4>}
                {flight.tripType === 'multi-city' && <h4 style={{margin: '0 0 5px 0', color: 'var(--primary)'}}>Flight {idx + 1}</h4>}
                <p><b>From:</b> {segment.departure?.iata} &nbsp;&nbsp; <b>To:</b> {segment.arrival?.iata}</p>
                <p><b>Airline:</b> {segment.airline?.name} ({segment.flight?.iata})</p>
                <p><b>Date:</b> {new Date(segment.departure?.scheduled).toLocaleDateString()} {new Date(segment.departure?.scheduled).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
            </div>
          ))}
          <FlightMap departureAirport={departureAirport} arrivalAirport={arrivalAirport} segments={flight.segments} tripType={flight.tripType} />
        </div>
      )}

      <div className="booking-details-section">
        <h2 className="booking-details-section-title">Price Details</h2>
        <div className="price-detail-row">
            <span>Base Fare ({passengers.length} Traveler{passengers.length > 1 ? 's' : ''})</span>
            <span>₹{(basePrice * passengers.length).toLocaleString()}</span>
        </div>
        <div className="price-detail-row">
            <span>Taxes & Surcharges (18% GST)</span>
            <span>₹{taxes.toLocaleString()}</span>
        </div>
        <div className="price-detail-row">
            <span>Convenience Fee</span>
            <span>₹{fees.toLocaleString()}</span>
        </div>
        
        <div className="coupon-section">
          <div className="coupon-input-wrapper">
            <input 
              type="text" 
              placeholder="Enter Coupon Code" 
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="booking-details-input"
              disabled={!!appliedCoupon}
            />
            <select 
              className="booking-details-select" 
              style={{ marginTop: '4px' }}
              onChange={(e) => setCouponCode(e.target.value)}
              value={availableCoupons.find(c => c.code === couponCode) ? couponCode : ''}
              disabled={!!appliedCoupon}
            >
              <option value="">Select a coupon</option>
              {availableCoupons.map(coupon => (
                <option key={coupon.code} value={coupon.code}>{coupon.code} - {coupon.description}</option>
              ))}
            </select>
            {couponMessage && (
              <div className={`coupon-message ${couponMessage.type}`}>
                {couponMessage.text}
              </div>
            )}
          </div>
          {appliedCoupon ? (
            <button type="button" onClick={handleRemoveCoupon} className="remove-coupon-btn">Remove</button>
          ) : (
            <button type="button" onClick={handleApplyCoupon} className="apply-coupon-btn">Apply</button>
          )}
        </div>

        {discountAmount > 0 && (
          <div className="price-detail-row" style={{ color: '#4ade80' }}>
              <span>Discount ({appliedCoupon.code})</span>
              <span>-₹{discountAmount.toLocaleString()}</span>
          </div>
        )}

        <div className="price-detail-row total">
            <span>Total Amount</span>
            <span>₹{totalPrice.toLocaleString()}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="booking-details-section">
          <h2 className="booking-details-section-title">Passenger Information</h2>
          {passengers.map((p, index) => (
            <div key={index} className="passenger-row">
              <div className="input-group passenger-name">
                <label className="input-label">Passenger {index + 1} Name</label>
                <input type="text" value={p.name} onChange={e => handlePassengerChange(index, 'name', e.target.value)} required className="booking-details-input" />
              </div>
              <div className="input-group">
                <label className="input-label">Age</label>
                <input type="number" value={p.age} onChange={e => handlePassengerChange(index, 'age', e.target.value)} required className="booking-details-input" />
              </div>
              <div className="input-group">
                <label className="input-label">Gender</label>
                <select value={p.gender} onChange={e => handlePassengerChange(index, 'gender', e.target.value)} className="booking-details-select">
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              {passengers.length > 1 && (
                <button type="button" onClick={() => removePassenger(index)} className="remove-passenger-btn" title="Remove Passenger">✕</button>
              )}
            </div>
          ))}
          {passengers.length < 5 && (
            <button type="button" onClick={addPassenger} className="add-passenger-btn">+ Add Passenger</button>
          )}
        </div>

        <div className="booking-details-section">
          <h2 className="booking-details-section-title">Contact Information</h2>
          <div className="contact-info-row">
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <input type="email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} required className="booking-details-input" />
            </div>
            <div className="input-group">
              <label className="input-label">Phone Number</label>
              <input type="tel" value={contactPhone} onChange={e => setContactPhone(e.target.value)} required className="booking-details-input" />
            </div>
          </div>
        </div>

        <button type="submit" className="confirm-booking-btn">Confirm Booking</button>
      </form>
    </div>
  );
};

export default BookingDetails;