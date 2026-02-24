import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchableDropdown from './SearchableDropdown';
import './BookTicket.css';

export const indianAirports = [
  { code: 'DEL', name: 'Indira Gandhi International Airport', city: 'New Delhi', lat: 28.5562, lon: 77.1000 },
  { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj International Airport', city: 'Mumbai', lat: 19.0896, lon: 72.8656 },
  { code: 'BLR', name: 'Kempegowda International Airport', city: 'Bengaluru', lat: 13.1986, lon: 77.7066 },
  { code: 'MAA', name: 'Chennai International Airport', city: 'Chennai', lat: 12.9941, lon: 80.1709 },
  { code: 'CCU', name: 'Netaji Subhash Chandra Bose International Airport', city: 'Kolkata', lat: 22.6547, lon: 88.4467 },
  { code: 'HYD', name: 'Rajiv Gandhi International Airport', city: 'Hyderabad', lat: 17.2403, lon: 78.4294 },
  { code: 'COK', name: 'Cochin International Airport', city: 'Kochi', lat: 10.1523, lon: 76.4019 },
  { code: 'AMD', name: 'Sardar Vallabhbhai Patel International Airport', city: 'Ahmedabad', lat: 23.0773, lon: 72.6347 },
  { code: 'GOI', name: 'Dabolim Airport', city: 'Goa', lat: 15.3808, lon: 73.8314 },
  { code: 'PNQ', name: 'Pune Airport', city: 'Pune', lat: 18.5821, lon: 73.9197 },
  { code: 'TRV', name: 'Trivandrum International Airport', city: 'Thiruvananthapuram', lat: 8.4821, lon: 76.9200 },
  { code: 'JAI', name: 'Jaipur International Airport', city: 'Jaipur', lat: 26.8242, lon: 75.8122 },
  { code: 'SXR', name: 'Sheikh Ul-Alam International Airport', city: 'Srinagar', lat: 33.9871, lon: 74.7741 },
  { code: 'BBI', name: 'Biju Patnaik International Airport', city: 'Bhubaneswar', lat: 20.2444, lon: 85.8178 },
  { code: 'PAT', name: 'Jay Prakash Narayan Airport', city: 'Patna', lat: 25.5913, lon: 85.0880 },
  { code: 'IND', name: 'Devi Ahilya Bai Holkar Airport', city: 'Indore', lat: 22.7225, lon: 75.8011 },
  { code: 'IXC', name: 'Shaheed Bhagat Singh International Airport', city: 'Chandigarh', lat: 30.6734, lon: 76.7886 },
  { code: 'VTZ', name: 'Visakhapatnam Airport', city: 'Visakhapatnam', lat: 17.7213, lon: 83.2245 },
  { code: 'CNN', name: 'Kannur International Airport', city: 'Kannur', lat: 11.9196, lon: 75.5491 },
  { code: 'STV', name: 'Surat Airport', city: 'Surat', lat: 21.1145, lon: 72.7418 },
];

const BookTicket = () => {
  const [tripType, setTripType] = useState('one-way');
  const [flights, setFlights] = useState([{ from: '', to: '', date: '' }]);
  const [returnDate, setReturnDate] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeSearch, setActiveSearch] = useState(null);

  // Advanced Filters State
  const [priceRange, setPriceRange] = useState(50000);
  const [selectedAirlines, setSelectedAirlines] = useState([]);
  const [selectedStops, setSelectedStops] = useState([]);
  const [selectedDepartureTimes, setSelectedDepartureTimes] = useState([]);
  const navigate = useNavigate();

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
    if (flights.length < 5) {
      setFlights([...flights, { from: '', to: '', date: '' }]);
    }
  };

  const removeFlight = (index) => {
    if (flights.length > 1) {
      setFlights(flights.filter((_, i) => i !== index));
    }
  };

  const executeSearch = useCallback(async (searchParams, isBackground = false) => {
    if (!isBackground) {
      setLoading(true);
      setError(null);
      setSearchResults(null);
    }

    const { flights, tripType, returnDate } = searchParams;
    const API_KEY = 'f1bc3036a0dee16c5debeb38c167a7c8';

    // Log only if it's a manual search to avoid console spam during polling
    if (!isBackground) {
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
    }
    
    try {
      // Extract IATA codes from the first flight segment (e.g., "New Delhi (DEL)" -> "DEL")
      const depIata = flights[0].from.match(/\(([^)]+)\)/)?.[1];
      const arrIata = flights[0].to.match(/\(([^)]+)\)/)?.[1];

      if (depIata && arrIata) {
        // 1. Fetch from LocalStorage
        const storedFlights = JSON.parse(localStorage.getItem('managedFlights')) || [];
        const searchDate = flights[0].date;

        const filteredFlights = storedFlights.filter(flight => {
          const flightDate = new Date(flight.departureTime).toISOString().split('T')[0];
          return flight.origin === depIata && 
                 flight.destination === arrIata && 
                 flightDate === searchDate;
        });

        // Map local storage data to the structure expected by the UI
        const localResults = filteredFlights.map(f => ({
          segments: [{
            airline: { name: f.airline },
            flight: { iata: f.flightNumber },
            departure: { iata: f.origin, scheduled: f.departureTime },
            arrival: { iata: f.destination, scheduled: f.arrivalTime }
          }],
          price: Number(f.price),
          tripType: 'one-way'
        }));

        // 2. Fetch from API
        let apiResults = [];
        try {
          if (tripType === 'round-trip') {
            const outboundRes = await fetch(`http://api.aviationstack.com/v1/flights?access_key=${API_KEY}&dep_iata=${depIata}&arr_iata=${arrIata}`);
            const outboundData = await outboundRes.json();
            
            const returnRes = await fetch(`http://api.aviationstack.com/v1/flights?access_key=${API_KEY}&dep_iata=${arrIata}&arr_iata=${depIata}`);
            const returnData = await returnRes.json();

            const outFlights = outboundData.data || [];
            const retFlights = returnData.data || [];
            const minLen = Math.min(outFlights.length, retFlights.length);

            for(let i=0; i<minLen; i++) {
              apiResults.push({
                segments: [outFlights[i], retFlights[i]],
                tripType: 'round-trip'
              });
            }
          } else if (tripType === 'multi-city') {
            const promises = flights.map(f => {
              const d = f.from.match(/\(([^)]+)\)/)?.[1];
              const a = f.to.match(/\(([^)]+)\)/)?.[1];
              if (!d || !a) return Promise.resolve({ data: [] });
              return fetch(`http://api.aviationstack.com/v1/flights?access_key=${API_KEY}&dep_iata=${d}&arr_iata=${a}`)
                .then(res => res.json())
                .catch(() => ({ data: [] }));
            });
            const results = await Promise.all(promises);
            const minLen = results.reduce((min, res) => Math.min(min, (res.data || []).length), (results[0]?.data || []).length);
            for(let i=0; i<minLen; i++) {
              apiResults.push({
                segments: results.map(r => r.data[i]),
                tripType: 'multi-city'
              });
            }
          } else {
            const response = await fetch(
              `http://api.aviationstack.com/v1/flights?access_key=${API_KEY}&dep_iata=${depIata}&arr_iata=${arrIata}`
            );
            const data = await response.json();
            if (data.data) {
              apiResults = data.data.map(f => ({ segments: [f], tripType: 'one-way' }));
            }
          }
        } catch (apiErr) {
          console.warn('API fetch failed, showing only local results', apiErr);
        }

        const combinedResults = [...localResults, ...apiResults];

        // Fallback to Mock Data if no results found (common with free API tiers)
        if (combinedResults.length === 0) {
          console.log("No live/local flights found. Generating mock data for demo.");
          if (tripType === 'round-trip') {
             const mockOut = [
                { airline: { name: 'IndiGo' }, flight: { iata: '6E-505' }, departure: { iata: depIata, scheduled: `${flights[0].date}T10:00:00` }, arrival: { iata: arrIata, scheduled: `${flights[0].date}T12:30:00` } },
                { airline: { name: 'Air India' }, flight: { iata: 'AI-302' }, departure: { iata: depIata, scheduled: `${flights[0].date}T14:00:00` }, arrival: { iata: arrIata, scheduled: `${flights[0].date}T16:45:00` } }
             ];
             const mockRet = [
                { airline: { name: 'IndiGo' }, flight: { iata: '6E-506' }, departure: { iata: arrIata, scheduled: `${returnDate}T14:00:00` }, arrival: { iata: depIata, scheduled: `${returnDate}T16:30:00` } },
                { airline: { name: 'Air India' }, flight: { iata: 'AI-303' }, departure: { iata: arrIata, scheduled: `${returnDate}T18:00:00` }, arrival: { iata: depIata, scheduled: `${returnDate}T20:45:00` } }
             ];
             const mocks = mockOut.map((out, i) => ({
                 segments: [out, mockRet[i] || mockRet[0]],
                 tripType: 'round-trip',
                 price: 9000 + (i * 1000)
             }));
             setSearchResults(mocks);
          } else if (tripType === 'multi-city') {
             const mockOptions = [0, 1, 2].map(i => {
               const segments = flights.map((f, idx) => ({
                 airline: { name: i === 0 ? 'IndiGo' : (i === 1 ? 'Air India' : 'Vistara') },
                 flight: { iata: `${i === 0 ? '6E' : (i === 1 ? 'AI' : 'UK')}-${100 + idx}` },
                 departure: { iata: f.from.match(/\(([^)]+)\)/)?.[1] || 'DEL', scheduled: `${f.date}T${10 + (idx*4)}:00:00` },
                 arrival: { iata: f.to.match(/\(([^)]+)\)/)?.[1] || 'BOM', scheduled: `${f.date}T${13 + (idx*4)}:00:00` }
               }));
               return {
                 segments,
                 tripType: 'multi-city',
                 price: (5000 * flights.length) + (i * 2000)
               };
             });
             setSearchResults(mockOptions);
          } else {
              const mockFlights = [
                { airline: { name: 'IndiGo' }, flight: { iata: '6E-505' }, departure: { iata: depIata, scheduled: `${flights[0].date}T10:00:00` }, arrival: { iata: arrIata, scheduled: `${flights[0].date}T12:30:00` }, price: 4500 },
                { airline: { name: 'Air India' }, flight: { iata: 'AI-302' }, departure: { iata: depIata, scheduled: `${flights[0].date}T14:00:00` }, arrival: { iata: arrIata, scheduled: `${flights[0].date}T16:45:00` }, price: 5200 },
                { airline: { name: 'Vistara' }, flight: { iata: 'UK-981' }, departure: { iata: depIata, scheduled: `${flights[0].date}T18:30:00` }, arrival: { iata: arrIata, scheduled: `${flights[0].date}T21:00:00` }, price: 6100 }
              ].map(f => ({ segments: [f], price: f.price, tripType: 'one-way' }));
              setSearchResults(mockFlights);
          }
        } else {
          setSearchResults(combinedResults);
        }
      } else {
        setError('Please select valid airports from the dropdown.');
      }
    } catch (error) {
      console.error('Error fetching flight data:', error);
      if (!isBackground) setError('Failed to search flights.');
    } finally {
      if (!isBackground) setLoading(false);
    }
  }, [priceRange, selectedAirlines, selectedStops, selectedDepartureTimes]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {
      tripType,
      flights,
      returnDate
    };
    setActiveSearch(params);
    executeSearch(params, false);
  };

  // Real-time updates: WebSocket with Polling Fallback
  useEffect(() => {
    if (!activeSearch) return;

    let ws;
    let pollInterval;

    const startPolling = () => {
      if (!pollInterval) {
        console.log('Switching to polling for flight updates...');
        pollInterval = setInterval(() => {
          executeSearch(activeSearch, true);
        }, 10000); // Poll every 10 seconds
      }
    };

    try {
      // Attempt to connect to a WebSocket (using echo.websocket.org as a placeholder)
      // In a real production app, this would be your actual flight status websocket endpoint
      ws = new WebSocket('wss://echo.websocket.org');

      ws.onopen = () => {
        console.log('Connected to real-time flight updates');
      };

      ws.onmessage = () => {
        // When a message is received, refresh the search results
        console.log('Real-time update received');
        executeSearch(activeSearch, true);
      };

      ws.onerror = (err) => {
        console.warn('WebSocket error, falling back to polling', err);
        startPolling();
      };

      ws.onclose = () => {
        console.log('WebSocket connection closed');
        startPolling();
      };
    } catch (e) {
      console.error('WebSocket connection failed immediately', e);
      startPolling();
    }

    return () => {
      if (ws) ws.close();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [activeSearch, executeSearch]);

  return (
    <div className="book-ticket-container">
      <h1 className="book-ticket-header">Book Your Flight</h1>
      
      <div className="tab-group">
        {['one-way', 'round-trip', 'multi-city'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => handleTripTypeChange(type)}
            className={`tab-group-button ${tripType === type ? 'active' : ''}`}
          >
            {type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
          </button>
        ))}
      </div>

      <form onSubmit={handleSearch}>
        {flights.map((flight, index) => (
          <div key={index} className={`flight-row ${tripType === 'multi-city' ? 'multi-city' : ''}`}>
            {tripType === 'multi-city' && (
              <div className="flight-label">
                FLIGHT {index + 1}
              </div>
            )}
            
            <div className="input-group">
              <label className="input-label">From</label>
              <SearchableDropdown
                options={indianAirports}
                placeholder="City or Airport"
                value={flight.from}
                onChange={(val) => handleFlightChange(index, 'from', val)}
              />
            </div>

            <div className="input-group">
              <label className="input-label">To</label>
              <SearchableDropdown
                options={indianAirports}
                placeholder="City or Airport"
                value={flight.to}
                onChange={(val) => handleFlightChange(index, 'to', val)}
              />
            </div>

            <div className="input-group">
              <label className="input-label">Departure</label>
              <input 
                type="date" 
                value={flight.date} 
                onChange={(e) => handleFlightChange(index, 'date', e.target.value)} 
                required 
                className="book-ticket-input"
              />
            </div>

            {tripType === 'round-trip' && ( /* Return Date Input Group */
              <div className="input-group">
                <label className="input-label">Return</label>
                <input 
                  type="date" 
                  value={returnDate} 
                  onChange={(e) => setReturnDate(e.target.value)} 
                  required 
                  className="book-ticket-input"
                />
              </div>
            )}
            
            {tripType === 'multi-city' && flights.length > 1 && (
              <button 
                type="button" 
                onClick={() => removeFlight(index)} 
                className="remove-flight-btn"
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
            className="add-flight-btn"
          >
            + Add Another Flight
          </button>
        )}

        {/* Advanced Filters Section */}
        <div className="filter-section">
          <h3>Advanced Filters</h3>
          <div className="filter-grid">
            {/* Price Range */}
            <div className="filter-group">
              <label className="filter-title">Max Price: ₹{priceRange.toLocaleString()}</label>
              <input 
                type="range" 
                min="2000" 
                max="100000" 
                step="1000" 
                value={priceRange} 
                onChange={(e) => setPriceRange(Number(e.target.value))}
                className="price-range-slider"
              />
              <div className="price-range-labels">
                <span>₹2k</span>
                <span>₹100k</span>
              </div>
            </div>

            {/* Stops */}
            <div className="filter-group">
              <label className="filter-title">Stops</label>
              {stopOptions.map(option => (
                <label key={option} className="checkbox-label">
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
            <div className="filter-group">
              <label className="filter-title">Airlines</label>
              {airlines.map(airline => (
                <label key={airline} className="checkbox-label">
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
            <div className="filter-group">
              <label className="filter-title">Departure Time</label>
              {timeSlots.map(slot => (
                <label key={slot} className="checkbox-label">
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
          className="search-flights-btn"
        >
          Search Flights
        </button>
      </form>

      {/* Results Section */}
      <div className="results-container">
        {loading && <div className="loading-message">Searching for flights...</div>}
        
        {error && <div className="error-message">{error}</div>}
        
        {!loading && !error && searchResults && (
          searchResults.length > 0 ? (
            searchResults.map((result, index) => {
              const price = result.price || Math.floor(Math.random() * (15000 - 3000 + 1)) + 3000;
              const outbound = result.segments[0];
              const lastSegment = result.segments[result.segments.length - 1];
              const isRoundTrip = result.tripType === 'round-trip';

              return (
              <div key={index} className="result-card">
                <div className="airline-info">
                  <span className="airline-name">{outbound.airline?.name || 'Unknown Airline'}</span>
                  <span className="flight-number">{outbound.flight?.iata || 'N/A'} {result.segments.length > 1 ? (isRoundTrip ? `+ ${lastSegment.flight?.iata}` : `+ ${result.segments.length - 1} more`) : ''}</span>
                </div>
                
                <div className="route-info">
                  <div className="time-loc">
                    <span className="time">{outbound.departure?.scheduled ? new Date(outbound.departure.scheduled).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}</span>
                    <span className="airport">{outbound.departure?.iata}</span>
                  </div>
                  <div className="duration">
                    <span>------- {isRoundTrip ? '⟲' : '✈'} -------</span>
                  </div>
                  <div className="time-loc">
                    {/* Show arrival of last segment */}
                    <span className="time">{lastSegment.arrival?.scheduled ? new Date(lastSegment.arrival.scheduled).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}</span>
                    <span className="airport">{lastSegment.arrival?.iata}</span>
                  </div>
                </div>

                <div className="price-section">
                  {/* Random price for demo since API doesn't provide booking price */}
                  <span className="price">₹{price.toLocaleString()}</span>
                  <button className="book-now-btn" onClick={() => navigate('/booking-details', { state: { flight: { ...result, price } } })}>Book Now</button>
                </div>
              </div>
            )})
          ) : (
            <div className="no-results-message">No flights found for this route.</div>
          )
        )}
      </div>
    </div>
  );
};

export default BookTicket;