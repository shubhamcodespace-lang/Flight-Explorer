// c:\My Folder\Project\Flight-Explorer-app\src\App.jsx
import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, NavLink } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './pages/Home';
import './App.css';

// Component to protect routes based on login status and role
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <div className="card"><h2>Access Denied: You do not have permission to view this page.</h2></div>;
  }

  return children;
};

// Navigation Bar that changes based on Role
const Navbar = () => {
  const { user, logout } = useAuth();
  
  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span>Flight Explorer</span>
        <span style={{ fontSize: '0.8em', opacity: 0.6, fontWeight: 'normal' }}>/ {user.role}</span>
      </div>
      
      <div className="nav-links">
        <NavLink to="/" className="nav-link">Dashboard</NavLink>
      
        {/* User Links */}
        {user.role === 'user' && (
          <>
            <NavLink to="/book-ticket" className="nav-link">Book Ticket</NavLink>
            <NavLink to="/my-bookings" className="nav-link">My Bookings</NavLink>
          </>
        )}

        {/* Admin Links */}
        {user.role === 'admin' && (
          <>
            <NavLink to="/manage-flights" className="nav-link">Manage Flights</NavLink>
            <NavLink to="/all-bookings" className="nav-link">View All Bookings</NavLink>
          </>
        )}

        <button onClick={logout} className="logout-btn">Logout</button>
      </div>
    </nav>
  );
};

const indianAirports = [
  { code: 'DEL', name: 'Indira Gandhi International Airport', city: 'New Delhi' },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai' },
  { code: 'BLR', name: 'Kempegowda International Airport', city: 'Bengaluru' },
  { code: 'MAA', name: 'Chennai International Airport', city: 'Chennai' },
  { code: 'CCU', name: 'Netaji Subhash Chandra Bose International Airport', city: 'Kolkata' },
  { code: 'HYD', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad' },
  { code: 'COK', name: 'Cochin International Airport', city: 'Kochi' },
  { code: 'AMD', name: 'Sardar Vallabhbhai Patel International Airport', city: 'Ahmedabad' },
  { code: 'GOI', name: 'Dabolim Airport', city: 'Goa' },
  { code: 'PNQ', name: 'Pune Airport', city: 'Pune' },
  { code: 'TRV', name: 'Trivandrum International Airport', city: 'Thiruvananthapuram' },
  { code: 'JAI', name: 'Jaipur International Airport', city: 'Jaipur' },
  { code: 'SXR', name: 'Sheikh Ul-Alam International Airport', city: 'Srinagar' },
  { code: 'BBI', name: 'Biju Patnaik International Airport', city: 'Bhubaneswar' },
  { code: 'PAT', name: 'Jay Prakash Narayan Airport', city: 'Patna' },
  { code: 'IND', name: 'Devi Ahilya Bai Holkar Airport', city: 'Indore' },
  { code: 'IXC', name: 'Shaheed Bhagat Singh International Airport', city: 'Chandigarh' },
  { code: 'VTZ', name: 'Visakhapatnam Airport', city: 'Visakhapatnam' },
  { code: 'CNN', name: 'Kannur International Airport', city: 'Kannur' },
  { code: 'STV', name: 'Surat Airport', city: 'Surat' },
];

const SearchableDropdown = ({ options, value, onChange, placeholder, style }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(option =>
    option.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    option.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    option.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div ref={dropdownRef} style={{ position: 'relative', flex: 1 }}>
      <input
        type="text"
        placeholder={placeholder}
        value={isOpen ? searchTerm : value}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          if (!isOpen) setIsOpen(true);
        }}
        onFocus={(e) => {
          setIsOpen(true);
          setSearchTerm('');
          e.target.style.borderColor = '#646cff';
        }}
        onBlur={(e) => {
           e.target.style.borderColor = '#3f3f46';
        }}
        style={style}
        required
      />
      {isOpen && (
        <ul style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          backgroundColor: '#09090b',
          border: '1px solid #3f3f46',
          borderRadius: '8px',
          marginTop: '4px',
          maxHeight: '200px',
          overflowY: 'auto',
          listStyle: 'none',
          padding: 0,
          margin: 0,
          zIndex: 1000,
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)'
        }}>
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <li
                key={option.code}
                onClick={() => {
                  onChange(`${option.city} (${option.code})`);
                  setIsOpen(false);
                }}
                style={{
                  padding: '10px 16px',
                  cursor: 'pointer',
                  borderBottom: '1px solid #242424',
                  color: 'rgba(255, 255, 255, 0.87)',
                  fontSize: '0.9rem',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#242424'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div style={{ fontWeight: '600', color: '#fff' }}>{option.city} ({option.code})</div>
                <div style={{ fontSize: '0.75rem', color: '#a1a1aa' }}>{option.name}</div>
              </li>
            ))
          ) : (
            <li style={{ padding: '10px 16px', color: '#a1a1aa' }}>No airports found</li>
          )}
        </ul>
      )}
    </div>
  );
};

// Placeholder Components for demonstration
const BookTicket = () => {
  const [tripType, setTripType] = useState('one-way');
  const [flights, setFlights] = useState([{ from: '', to: '', date: '' }]);
  const [returnDate, setReturnDate] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Advanced Filters State
  const [priceRange, setPriceRange] = useState(50000);
  const [selectedAirlines, setSelectedAirlines] = useState([]);
  const [selectedStops, setSelectedStops] = useState([]);
  const [selectedDepartureTimes, setSelectedDepartureTimes] = useState([]);

  // Mock Data for Filters
  const airlines = ['IndiGo', 'Air India', 'Vistara', 'SpiceJet', 'Akasa Air'];
  const stopOptions = ['Non-stop', '1 Stop', '2+ Stops'];
  const timeSlots = ['Morning (6AM-12PM)', 'Afternoon (12PM-6PM)', 'Evening (6PM-12AM)', 'Night (12AM-6AM)'];

  const handleTripTypeChange = (type) => {
    setTripType(type);
    // Reset to single flight when switching types
    setFlights([{ from: '', to: '', date: '' }]);
    setReturnDate('');
  };

  const handleCheckboxChange = (setter, currentValues, value) => {
    if (currentValues.includes(value)) {
      setter(currentValues.filter(v => v !== value));
    } else {
      setter([...currentValues, value]);
    }
  };

  const handleFlightChange = (index, field, value) => {
    const updatedFlights = [...flights];
    updatedFlights[index][field] = value;
    setFlights(updatedFlights);
  };

  const addFlight = () => {
    if (flights.length < 3) {
      setFlights([...flights, { from: '', to: '', date: '' }]);
    }
  };

  const removeFlight = (index) => {
    if (flights.length > 1) {
      setFlights(flights.filter((_, i) => i !== index));
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSearchResults(null);

    const searchData = {
      tripType,
      flights,
      returnDate: tripType === 'round-trip' ? returnDate : null,
      filters: {
        maxPrice: priceRange,
        airlines: selectedAirlines,
        stops: selectedStops,
        departureTime: selectedDepartureTimes
      }
    };
    console.log('Searching Flights:', searchData);

    const API_KEY = 'c6267e86d6b22b96482a503d0aca0bf3';

    try {
      // Extract IATA codes from the first flight segment (e.g., "New Delhi (DEL)" -> "DEL")
      const depIata = flights[0].from.match(/\(([^)]+)\)/)?.[1];
      const arrIata = flights[0].to.match(/\(([^)]+)\)/)?.[1];

      if (depIata && arrIata) {
        // Using HTTP because the free tier of AviationStack often does not support HTTPS
        const response = await fetch(
          `http://api.aviationstack.com/v1/flights?access_key=${API_KEY}&dep_iata=${depIata}&arr_iata=${arrIata}`
        );
        const data = await response.json();
        console.log('AviationStack Data:', data);

        if (data.error) {
          setError(`API Error: ${data.error.info}`);
        } else {
          setSearchResults(data.data || []);
        }
      } else {
        setError('Please select valid airports from the dropdown.');
      }
    } catch (error) {
      console.error('Error fetching flight data:', error);
      setError('Failed to fetch flight data. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // Inline styles for professional UI
  const styles = {
    container: {
      maxWidth: '900px',
      margin: '40px auto',
      padding: '40px',
      backgroundColor: '#1a1a1a',
      borderRadius: '16px',
      boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
      fontFamily: "'Inter', 'Segoe UI', sans-serif",
      color: 'rgba(255, 255, 255, 0.87)',
    },
    header: {
      marginBottom: '30px',
      textAlign: 'center',
      color: '#ffffff',
      fontSize: '2rem',
      fontWeight: '700',
    },
    tabGroup: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: '35px',
      backgroundColor: '#09090b',
      padding: '6px',
      borderRadius: '12px',
      width: 'fit-content',
      margin: '0 auto 35px auto',
    },
    tab: (isActive) => ({
      padding: '10px 24px',
      cursor: 'pointer',
      borderRadius: '8px',
      border: 'none',
      backgroundColor: isActive ? '#242424' : 'transparent',
      color: isActive ? '#ffffff' : '#a1a1aa',
      fontWeight: isActive ? '600' : '500',
      boxShadow: isActive ? '0 4px 6px -1px rgba(0, 0, 0, 0.3)' : 'none',
      transition: 'all 0.2s ease',
      fontSize: '0.95rem',
    }),
    flightRow: {
      display: 'flex',
      gap: '20px',
      alignItems: 'flex-end',
      marginBottom: '20px',
      padding: tripType === 'multi-city' ? '36px 24px 24px 24px' : '24px',
      backgroundColor: '#242424',
      borderRadius: '12px',
      border: '1px solid #3f3f46',
      position: 'relative',
    },
    inputGroup: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    },
    label: {
      fontSize: '0.75rem',
      fontWeight: '700',
      color: '#a1a1aa',
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
    },
    input: {
      padding: '12px 16px',
      borderRadius: '8px',
      border: '1px solid #3f3f46',
      backgroundColor: '#09090b',
      fontSize: '1rem',
      color: 'rgba(255, 255, 255, 0.87)',
      outline: 'none',
      transition: 'border-color 0.2s, box-shadow 0.2s',
      width: '100%',
      boxSizing: 'border-box',
    },
    removeBtn: {
      padding: '12px',
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      color: '#fca5a5',
      border: '1px solid rgba(239, 68, 68, 0.2)',
      borderRadius: '8px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background-color 0.2s',
      height: '45px',
      width: '45px',
    },
    addBtn: {
      backgroundColor: 'transparent',
      color: '#646cff',
      border: '2px dashed #646cff',
      padding: '12px 24px',
      borderRadius: '8px',
      cursor: 'pointer',
      fontWeight: '600',
      fontSize: '0.95rem',
      marginTop: '10px',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'all 0.2s',
    },
    searchBtn: {
      width: '100%',
      padding: '18px',
      backgroundColor: '#646cff',
      color: 'white',
      border: 'none',
      borderRadius: '12px',
      fontSize: '1.1rem',
      fontWeight: '600',
      cursor: 'pointer',
      marginTop: '30px',
      boxShadow: '0 10px 15px -3px rgba(100, 108, 255, 0.4)',
      transition: 'transform 0.1s, box-shadow 0.1s',
    },
    filterSection: {
      marginTop: '25px',
      padding: '25px',
      backgroundColor: '#242424',
      borderRadius: '12px',
      border: '1px solid #3f3f46',
    },
    filterGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      gap: '25px',
    },
    filterGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    },
    filterTitle: {
      fontSize: '0.9rem',
      fontWeight: '600',
      color: '#ffffff',
      marginBottom: '5px',
    },
    checkboxLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '0.85rem',
      cursor: 'pointer',
    },
    resultsContainer: {
      marginTop: '40px',
      borderTop: '1px solid #3f3f46',
      paddingTop: '30px',
    },
    resultCard: {
      backgroundColor: '#242424',
      borderRadius: '12px',
      padding: '20px',
      marginBottom: '15px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      border: '1px solid #3f3f46',
      transition: 'transform 0.2s',
    },
    airlineInfo: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      minWidth: '150px',
    },
    airlineName: {
      fontWeight: '700',
      fontSize: '1.1rem',
      color: '#fff',
    },
    flightNumber: {
      color: '#a1a1aa',
      fontSize: '0.9rem',
    },
    routeInfo: {
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
      flex: 1,
      justifyContent: 'center',
      padding: '0 20px',
    },
    timeLoc: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    },
    time: {
      fontWeight: '600',
      fontSize: '1.2rem',
      color: '#fff',
    },
    airport: {
      color: '#a1a1aa',
      fontSize: '0.9rem',
      marginTop: '4px',
    },
    duration: {
      color: '#646cff',
      fontSize: '0.9rem',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
    },
    priceSection: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '10px',
      minWidth: '120px',
    },
    price: {
      fontSize: '1.4rem',
      fontWeight: '700',
      color: '#fff',
    },
    bookButton: {
      backgroundColor: '#646cff',
      color: 'white',
      border: 'none',
      padding: '8px 20px',
      borderRadius: '8px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
    },
    loading: {
      textAlign: 'center',
      color: '#a1a1aa',
      padding: '20px',
      fontSize: '1.1rem',
    },
    error: {
      color: '#fca5a5',
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      padding: '15px',
      borderRadius: '8px',
      textAlign: 'center',
      border: '1px solid rgba(239, 68, 68, 0.2)',
    },
    noResults: {
      textAlign: 'center',
      color: '#a1a1aa',
      padding: '20px',
      fontStyle: 'italic',
    },
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.header}>Book Your Flight</h1>
      
      <div style={styles.tabGroup}>
        {['one-way', 'round-trip', 'multi-city'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => handleTripTypeChange(type)}
            style={styles.tab(tripType === type)}
          >
            {type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </button>
        ))}
      </div>

      <form onSubmit={handleSearch}>
        {flights.map((flight, index) => (
          <div key={index} style={styles.flightRow}>
            {tripType === 'multi-city' && (
              <div style={{ 
                position: 'absolute', 
                top: '0', 
                left: '0', 
                backgroundColor: '#3f3f46', 
                padding: '6px 16px', 
                borderTopLeftRadius: '11px', 
                borderBottomRightRadius: '12px', 
                fontSize: '0.75rem', 
                fontWeight: '700', 
                color: '#ffffff', 
                letterSpacing: '0.05em' 
              }}>
                FLIGHT {index + 1}
              </div>
            )}
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>From</label>
              <SearchableDropdown
                options={indianAirports}
                placeholder="City or Airport"
                value={flight.from}
                onChange={(val) => handleFlightChange(index, 'from', val)}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>To</label>
              <SearchableDropdown
                options={indianAirports}
                placeholder="City or Airport"
                value={flight.to}
                onChange={(val) => handleFlightChange(index, 'to', val)}
                style={styles.input}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Departure</label>
              <input 
                type="date" 
                value={flight.date} 
                onChange={(e) => handleFlightChange(index, 'date', e.target.value)} 
                required 
                style={styles.input}
                onFocus={(e) => e.target.style.borderColor = '#646cff'}
                onBlur={(e) => e.target.style.borderColor = '#3f3f46'} 
              />
            </div>

            {tripType === 'round-trip' && (
              <div style={styles.inputGroup}>
                <label style={styles.label}>Return</label>
                <input 
                  type="date" 
                  value={returnDate} 
                  onChange={(e) => setReturnDate(e.target.value)} 
                  required 
                  style={styles.input}
                  onFocus={(e) => e.target.style.borderColor = '#646cff'}
                  onBlur={(e) => e.target.style.borderColor = '#3f3f46'} 
                />
              </div>
            )}
            
            {tripType === 'multi-city' && flights.length > 1 && (
              <button 
                type="button" 
                onClick={() => removeFlight(index)} 
                style={styles.removeBtn}
                title="Remove Flight"
              >
                ✕
              </button>
            )}
          </div>
        ))}

        {tripType === 'multi-city' && flights.length < 3 && (
          <button 
            type="button" 
            onClick={addFlight} 
            style={styles.addBtn}
          >
            + Add Another Flight
          </button>
        )}

        {/* Advanced Filters Section */}
        <div style={styles.filterSection}>
          <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '20px', marginTop: 0 }}>Advanced Filters</h3>
          <div style={styles.filterGrid}>
            {/* Price Range */}
            <div style={styles.filterGroup}>
              <label style={styles.filterTitle}>Max Price: ₹{priceRange.toLocaleString()}</label>
              <input 
                type="range" 
                min="2000" 
                max="100000" 
                step="1000" 
                value={priceRange} 
                onChange={(e) => setPriceRange(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#646cff', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#a1a1aa' }}>
                <span>₹2k</span>
                <span>₹100k</span>
              </div>
            </div>

            {/* Stops */}
            <div style={styles.filterGroup}>
              <label style={styles.filterTitle}>Stops</label>
              {stopOptions.map(option => (
                <label key={option} style={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    checked={selectedStops.includes(option)}
                    onChange={() => handleCheckboxChange(setSelectedStops, selectedStops, option)}
                  />
                  {option}
                </label>
              ))}
            </div>

            {/* Airlines */}
            <div style={styles.filterGroup}>
              <label style={styles.filterTitle}>Airlines</label>
              {airlines.map(airline => (
                <label key={airline} style={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    checked={selectedAirlines.includes(airline)}
                    onChange={() => handleCheckboxChange(setSelectedAirlines, selectedAirlines, airline)}
                  />
                  {airline}
                </label>
              ))}
            </div>

            {/* Departure Time */}
            <div style={styles.filterGroup}>
              <label style={styles.filterTitle}>Departure Time</label>
              {timeSlots.map(slot => (
                <label key={slot} style={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    checked={selectedDepartureTimes.includes(slot)}
                    onChange={() => handleCheckboxChange(setSelectedDepartureTimes, selectedDepartureTimes, slot)}
                  />
                  {slot.split(' (')[0]}
                </label>
              ))}
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          style={styles.searchBtn}
          onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          Search Flights
        </button>
      </form>

      {/* Results Section */}
      <div style={styles.resultsContainer}>
        {loading && <div style={styles.loading}>Searching for flights...</div>}
        
        {error && <div style={styles.error}>{error}</div>}
        
        {!loading && !error && searchResults && (
          searchResults.length > 0 ? (
            searchResults.map((flight, index) => (
              <div key={index} style={styles.resultCard}>
                <div style={styles.airlineInfo}>
                  <span style={styles.airlineName}>{flight.airline?.name || 'Unknown Airline'}</span>
                  <span style={styles.flightNumber}>{flight.flight?.iata || 'N/A'}</span>
                </div>
                
                <div style={styles.routeInfo}>
                  <div style={styles.timeLoc}>
                    <span style={styles.time}>{flight.departure?.scheduled ? new Date(flight.departure.scheduled).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}</span>
                    <span style={styles.airport}>{flight.departure?.iata}</span>
                  </div>
                  <div style={styles.duration}>
                    <span>------- ✈ -------</span>
                  </div>
                  <div style={styles.timeLoc}>
                    <span style={styles.time}>{flight.arrival?.scheduled ? new Date(flight.arrival.scheduled).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}</span>
                    <span style={styles.airport}>{flight.arrival?.iata}</span>
                  </div>
                </div>

                <div style={styles.priceSection}>
                  {/* Random price for demo since API doesn't provide booking price */}
                  <span style={styles.price}>₹{(Math.floor(Math.random() * (15000 - 3000 + 1)) + 3000).toLocaleString()}</span>
                  <button style={styles.bookButton}>Book Now</button>
                </div>
              </div>
            ))
          ) : (
            <div style={styles.noResults}>No flights found for this route.</div>
          )
        )}
      </div>
    </div>
  );
};

const MyBookings = () => <div className="card"><h1>My Bookings</h1></div>;
const ManageFlights = () => <div className="card"><h1>Manage Flights (Admin)</h1></div>;
const AllBookings = () => <div className="card"><h1>All Bookings (Admin)</h1></div>;

function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <div className="app-container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* Protected Routes */}
          <Route path="/" element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } />

          {/* User Routes */}
          <Route path="/book-ticket" element={
            <ProtectedRoute allowedRoles={['user']}>
              <BookTicket />
            </ProtectedRoute>
          } />
          <Route path="/my-bookings" element={
            <ProtectedRoute allowedRoles={['user']}>
              <MyBookings />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="/manage-flights" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <ManageFlights />
            </ProtectedRoute>
          } />
          <Route path="/all-bookings" element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AllBookings />
            </ProtectedRoute>
          } />
        </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
