import React from 'react';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="card">
      {user && (
        <div>
          <div className="dashboard-header">
            <h1 className="dashboard-title">Welcome back, {user.username}</h1>
            <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Here is what's happening with your flights today.
            </p>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Flights</div>
              <div className="stat-value">1,234</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Active Bookings</div>
              <div className="stat-value">42</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Destinations</div>
              <div className="stat-value">89</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;