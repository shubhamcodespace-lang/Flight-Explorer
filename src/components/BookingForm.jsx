import React, { useState } from 'react';

const BookingForm = ({ flight, onBook }) => {
  const [passengerName, setPassengerName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onBook({ flightId: flight.id, passengerName });
  };

  return (
    <div>
      <h2>Book Flight: {flight.origin} to {flight.destination}</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Passenger Name"
          value={passengerName}
          onChange={(e) => setPassengerName(e.target.value)}
        />
        <button type="submit">Book</button>
      </form>
    </div>
  );
};

export default BookingForm;