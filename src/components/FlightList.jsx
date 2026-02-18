import React from 'react';

const FlightList = ({ flights }) => {
  return (
    <div>
      <h2>Flights</h2>
      <ul>
        {flights.map((flight) => (
          <li key={flight.id}>
            {flight.origin} to {flight.destination} - {flight.date} - ${flight.price}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FlightList;