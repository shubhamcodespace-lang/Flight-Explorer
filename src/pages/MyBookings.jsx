import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import './MyBookings.css';
import FlightMap from '../components/FlightMap';
import { indianAirports } from '../components/BookTicket';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadBookings = () => {
      const storedBookings = JSON.parse(localStorage.getItem('myBookings')) || [];
      setBookings(storedBookings.reverse()); // Show most recent first
    };

    loadBookings();

    // Poll for updates (e.g., admin cancellation or status changes)
    const interval = setInterval(loadBookings, 5000);
    return () => clearInterval(interval);
  }, []);

  const cancelBooking = (id) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      const storedBookings = JSON.parse(localStorage.getItem('myBookings')) || [];
      const updatedBookings = storedBookings.filter(booking => booking.id !== id);
      localStorage.setItem('myBookings', JSON.stringify(updatedBookings));
      // Update state with reversed array for display
      setBookings(updatedBookings.reverse());
    }
  };

  const downloadTicket = (booking) => {
    const doc = new jsPDF();
    
    // Set page background to light blue
    const setPageBackground = () => {
      doc.setFillColor(230, 242, 255);
      doc.rect(0, 0, 210, 297, 'F');
    };
    setPageBackground();

    let yPos = 20;

    booking.passengers.forEach((passenger) => {
      booking.flight.segments.forEach((segment, idx) => {
        // Check for page break if ticket doesn't fit
        if (yPos + 100 > 280) {
          doc.addPage();
          setPageBackground();
          yPos = 20;
        }

        // Mock Seat and Gate for demo purposes
        const seat = `${Math.floor(Math.random() * 30) + 1}${['A','B','C','D','E','F'][Math.floor(Math.random() * 6)]}`;
        const gate = `G${Math.floor(Math.random() * 12) + 1}`;

        // --- Custom Path Definitions ---
        // Path for the main ticket shape with notches
        const ticketPath = [
          [129, 0], // Top line to notch
          [0, 1.657, 1.343, 3, 3, 3], // Top Notch curve 1 (inwards)
          [1.657, 0, 3, -1.343, 3, -3], // Top Notch curve 2
          [39, 0], // Top line to corner
          [4.418, 0, 8, 3.582, 8, 8], // TR Corner
          [0, 69], // Right line
          [0, 4.418, -3.582, 8, -8, 8], // BR Corner
          [-39, 0], // Bottom line to notch
          [0, -1.657, -1.343, -3, -3, -3], // Bottom Notch curve 1 (inwards)
          [-1.657, 0, -3, 1.343, -3, 3], // Bottom Notch curve 2
          [-129, 0], // Bottom line to corner
          [-4.418, 0, -8, -3.582, -8, -8], // BL Corner
          [0, -69], // Left line
          [0, -4.418, 3.582, -8, 8, -8] // TL Corner
        ];

        // --- Ticket Background ---
        doc.setFillColor(255, 255, 255);
        doc.lines(ticketPath, 18, yPos, [1.0, 1.0], 'F', true);

        // --- Header ---
        doc.setFillColor(26, 35, 126); // Dark Blue
        const headerPath = [
          [0, -6], // Left line up
          [0, -4.418, 3.582, -8, 8, -8], // TL Corner
          [129, 0], // Top line to notch
          [0, 1.657, 1.343, 3, 3, 3], // Top Notch curve 1
          [1.657, 0, 3, -1.343, 3, -3], // Top Notch curve 2
          [39, 0], // Top line to corner
          [4.418, 0, 8, 3.582, 8, 8], // TR Corner
          [0, 6], // Right line down
          [-190, 0] // Bottom line
        ];
        doc.lines(headerPath, 10, yPos + 14, [1.0, 1.0], 'F', true);

        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("BOARDING PASS", 15, yPos + 9);
        
        doc.setFontSize(10);
        // Show segment info in header (e.g. Flight 1 of 2)
        const segmentLabel = booking.flight.segments.length > 1 ? `FLIGHT ${idx + 1} OF ${booking.flight.segments.length}` : "FLIGHT TICKET";
        doc.text(segmentLabel, 155, yPos + 9);

        // --- Main Section Content ---
        doc.setTextColor(0, 0, 0);
        const mainX = 15;
        let currentY = yPos + 25;

        // Row 1: Passenger Name & Booking ID
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.setFont("helvetica", "normal");
        doc.text("PASSENGER NAME", mainX, currentY);
        doc.text("BOOKING ID", mainX + 90, currentY);
        
        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        let pName = passenger.name.toUpperCase();
        if (pName.length > 20) pName = pName.substring(0, 20) + "..";
        doc.text(pName, mainX, currentY + 5);
        doc.text(booking.id, mainX + 90, currentY + 5);

        // Row 2: From / To
        currentY += 15;
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.setFont("helvetica", "normal");
        doc.text("FROM", mainX, currentY);
        doc.text("TO", mainX + 60, currentY);

        doc.setFontSize(14);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        
        const depCode = segment.departure?.iata || "---";
        const arrCode = segment.arrival?.iata || "---";
        const flightNum = segment.flight?.iata || "---";
        const dateObj = new Date(segment.departure?.scheduled);
        const dateStr = dateObj.toLocaleDateString();
        const timeStr = dateObj.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

        doc.text(depCode, mainX, currentY + 6);
        doc.text(arrCode, mainX + 60, currentY + 6);
        
        // Airplane icon representation
        const px = mainX + 35;
        const py = currentY + 4;
        doc.setDrawColor(0);
        doc.setFillColor(0);
        // Fuselage
        doc.rect(px - 4, py - 0.5, 8, 1, 'F');
        // Wings
        doc.triangle(px - 1, py - 0.5, px + 1, py - 0.5, px - 2, py - 3.5, 'F');
        doc.triangle(px - 1, py + 0.5, px + 1, py + 0.5, px - 2, py + 3.5, 'F');

        // Row 3: Flight / Date / Time
        currentY += 15;
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.setFont("helvetica", "normal");
        doc.text("FLIGHT", mainX, currentY);
        doc.text("DATE", mainX + 45, currentY);
        doc.text("TIME", mainX + 90, currentY);

        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        doc.text(flightNum, mainX, currentY + 5);
        doc.text(dateStr, mainX + 45, currentY + 5);
        doc.text(timeStr, mainX + 90, currentY + 5);

        // Row 4: Gate / Seat / Class
        currentY += 15;
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.setFont("helvetica", "normal");
        doc.text("GATE", mainX, currentY);
        doc.text("SEAT", mainX + 45, currentY);
        doc.text("CLASS", mainX + 90, currentY);

        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        doc.text(gate, mainX, currentY + 5);
        doc.text(seat, mainX + 45, currentY + 5);
        doc.text("ECONOMY", mainX + 90, currentY + 5);
        
        // --- Stub Section Content ---
        const stubX = 155;
        currentY = yPos + 25;

        // Passenger (Stub)
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.setFont("helvetica", "normal");
        doc.text("PASSENGER", stubX, currentY);
        
        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        let stubName = passenger.name.toUpperCase();
        if (stubName.length > 14) stubName = stubName.substring(0, 12) + "..";
        doc.text(stubName, stubX, currentY + 5);

        // Flight / Date (Stub)
        currentY += 12;
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.setFont("helvetica", "normal");
        doc.text("FLIGHT", stubX, currentY);
        doc.text("DATE", stubX + 25, currentY);

        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        doc.text(flightNum, stubX, currentY + 5);
        doc.text(dateStr, stubX + 25, currentY + 5);

        // From / To (Stub)
        currentY += 12;
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.setFont("helvetica", "normal");
        doc.text("FROM", stubX, currentY);
        doc.text("TO", stubX + 20, currentY);

        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        doc.text(depCode, stubX, currentY + 5);
        doc.text(arrCode, stubX + 20, currentY + 5);

        // Seat / Gate (Stub)
        currentY += 12;
        doc.setFontSize(8);
        doc.setTextColor(100);
        doc.setFont("helvetica", "normal");
        doc.text("SEAT", stubX, currentY);
        doc.text("GATE", stubX + 20, currentY);

        doc.setFontSize(12);
        doc.setTextColor(0);
        doc.setFont("helvetica", "bold");
        doc.text(seat, stubX, currentY + 5);
        doc.text(gate, stubX + 20, currentY + 5);

        // --- Border & Structure ---
        doc.setDrawColor(0);
        doc.setLineWidth(0.5);

        // Perforation Line (Stub separator)
        doc.setLineDash([3, 3], 0);
        doc.line(150, yPos + 3, 150, yPos + 82);
        doc.setLineDash([]); // Reset dash
        doc.lines(ticketPath, 18, yPos, [1.0, 1.0], 'S', true);

        yPos += 100; // Move down for next ticket
      });
    });

    doc.save(`Ticket_${booking.id}.pdf`);
  };

  return (
    <div className="my-bookings-container">
      <h1 className="my-bookings-header">My Bookings</h1>
      {bookings.length > 0 ? (
        bookings.map((booking, index) => {
          const departureAirport = indianAirports.find(
            (a) => a.code === booking.flight?.segments?.[0]?.departure?.iata
          );
          const arrivalAirport = indianAirports.find(
            (a) => a.code === booking.flight?.segments?.[booking.flight.segments.length - 1]?.arrival?.iata
          );
          
          const firstSegment = booking.flight.segments[0];

          return (
            <div key={booking.id} className="booking-card">
              <div className="booking-card-header">
                <div className="booking-card-flight-info">
                  <span className="serial-number">#{index + 1}</span>
                  {firstSegment.departure?.iata} {booking.flight.tripType === 'round-trip' ? '⟲' : '→'} {booking.flight.segments[booking.flight.segments.length-1].arrival?.iata}
                </div>
                <div className="booking-card-id">ID: {booking.id}</div>
              </div>
              <div className="booking-card-detail-row"><span className="booking-card-detail-label">Airline</span> <span>{firstSegment.airline?.name}</span></div>
              <div className="booking-card-detail-row"><span className="booking-card-detail-label">Date</span> <span>{new Date(firstSegment.departure?.scheduled).toLocaleDateString()}</span></div>
              <div className="booking-card-detail-row"><span className="booking-card-detail-label">Passengers</span> <span>{booking.passengers.length}</span></div>
              {booking.payment && (
                <div className="booking-card-detail-row total-amount">
                  <span className="booking-card-detail-label">Total Amount</span>
                  <span>₹{booking.payment.total.toLocaleString()}</span>
                </div>
              )}

              {expandedId === booking.id && (
                <div className="booking-details-content">
                  {booking.payment && (
                    <>
                      <h4 className="booking-details-title">Price Breakdown</h4>
                      <div className="booking-card-detail-row"><span className="booking-card-detail-label">Base Fare</span> <span>₹{(booking.payment.basePrice * booking.passengers.length).toLocaleString()}</span></div>
                      <div className="booking-card-detail-row"><span className="booking-card-detail-label">Taxes & Surcharges</span> <span>₹{booking.payment.taxes.toLocaleString()}</span></div>
                      <div className="booking-card-detail-row"><span className="booking-card-detail-label">Convenience Fee</span> <span>₹{booking.payment.fees.toLocaleString()}</span></div>
                      {booking.payment.discount > 0 && (
                        <div className="booking-card-detail-row">
                          <span className="booking-card-detail-label" style={{ color: '#4ade80' }}>Discount</span>
                          <span style={{ color: '#4ade80' }}>-₹{booking.payment.discount.toLocaleString()}</span>
                        </div>
                      )}
                    </>
                  )}
                  <h4 className="booking-details-title">Passengers</h4>
                  <ul className="passenger-list">
                      {booking.passengers.map((p, i) => (
                        <li key={i} className="passenger-item">
                          {i + 1}. {p.name} (Age: {p.age}, {p.gender})
                        </li>
                      ))}
                  </ul>
                  
                  <h4 className="booking-details-title" style={{ marginTop: '20px' }}>Itinerary</h4>
                  {booking.flight.segments.map((seg, i) => (
                      <div key={i} style={{marginBottom: '10px', paddingLeft: '10px', borderLeft: '3px solid var(--primary)'}}>
                          <div style={{fontWeight: 'bold', fontSize: '0.9rem'}}>
                              {booking.flight.tripType === 'round-trip' ? (i===0 ? 'Outbound' : 'Return') : `Flight ${i+1}`}
                          </div>
                          <div>{seg.airline?.name} ({seg.flight?.iata})</div>
                          <div>{seg.departure?.iata} → {seg.arrival?.iata}</div>
                          <div style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>{new Date(seg.departure?.scheduled).toLocaleString()}</div>
                      </div>
                  ))}

                  <h4 className="booking-details-title" style={{ marginTop: '20px' }}>Flight Route</h4>
                  <FlightMap departureAirport={departureAirport} arrivalAirport={arrivalAirport} segments={booking.flight.segments} tripType={booking.flight.tripType} />
                </div>
              )}

              <div className="booking-button-group">
                <button className="view-details-btn" onClick={() => setExpandedId(expandedId === booking.id ? null : booking.id)}
                >
                  {expandedId === booking.id ? 'Hide Details' : 'View Details'}
                </button>
                <button 
                  className="download-ticket-btn"
                  onClick={() => downloadTicket(booking)}
                >
                  Download Ticket
                </button>
                <button 
                  className="cancel-booking-btn"
                  onClick={() => cancelBooking(booking.id)}
                >
                  Cancel Booking
                </button>
              </div>
            </div>
          );
        })
      ) : (
        <div className="no-bookings-message">You have no bookings yet.</div>
      )}
    </div>
  );
};

export default MyBookings;