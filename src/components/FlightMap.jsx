import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { indianAirports } from './BookTicket';
import './FlightMap.css';

// Fix for default marker icon in React-Leaflet
let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});

L.Marker.prototype.options.icon = DefaultIcon;

const FlightMap = ({ departureAirport, arrivalAirport, segments, tripType }) => {
  const [isFullScreen, setIsFullScreen] = useState(false);

  let polylines = [];
  let markers = [];
  let bounds = [];

  if (segments && segments.length > 0) {
    const uniqueIatas = new Set();
    segments.forEach((seg, idx) => {
      const dep = indianAirports.find(a => a.code === seg.departure.iata);
      const arr = indianAirports.find(a => a.code === seg.arrival.iata);
      if (dep && arr) {
        uniqueIatas.add(seg.departure.iata);
        uniqueIatas.add(seg.arrival.iata);
        const isReturn = tripType === 'round-trip' && idx === 1;
        polylines.push({
          positions: [[dep.lat, dep.lon], [arr.lat, arr.lon]],
          color: isReturn ? '#ef4444' : 'var(--primary)',
          dashArray: isReturn ? '10, 10' : null,
          key: idx
        });
      }
    });

    uniqueIatas.forEach(code => {
      const a = indianAirports.find(a => a.code === code);
      if (a) {
        markers.push({ position: [a.lat, a.lon], text: `${a.city} (${a.code})` });
        bounds.push([a.lat, a.lon]);
      }
    });
  } else if (departureAirport && arrivalAirport && departureAirport.lat && arrivalAirport.lon) {
    const depPos = [departureAirport.lat, departureAirport.lon];
    const arrPos = [arrivalAirport.lat, arrivalAirport.lon];
    polylines.push({ positions: [depPos, arrPos], color: 'var(--primary)', key: 'single' });
    markers.push({ position: depPos, text: `${departureAirport.city} (${departureAirport.code})` });
    markers.push({ position: arrPos, text: `${arrivalAirport.city} (${arrivalAirport.code})` });
    bounds = [depPos, arrPos];
  }

  if (bounds.length === 0) {
    return <div className="map-placeholder">Airport location data not available for map.</div>;
  }

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
    // Trigger a resize event to ensure Leaflet updates its tile size calculations
    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);
  };

  return (
    <div className={`flight-map-wrapper ${isFullScreen ? 'fullscreen' : ''}`}>
      <button 
        className="map-fullscreen-btn" 
        onClick={toggleFullScreen}
        title={isFullScreen ? "Exit Full Screen" : "View Full Screen"}
      >
        {isFullScreen ? '✕' : '⛶'}
      </button>
      <MapContainer bounds={bounds} className="flight-map-container" scrollWheelZoom={isFullScreen}>
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      {markers.map((marker, idx) => (
        <Marker key={idx} position={marker.position}>
          <Popup>{marker.text}</Popup>
        </Marker>
      ))}
      {polylines.map((line) => (
        <Polyline key={line.key} pathOptions={{ color: line.color, weight: 2, dashArray: line.dashArray }} positions={line.positions} />
      ))}
    </MapContainer>
    </div>
  );
};

export default FlightMap;