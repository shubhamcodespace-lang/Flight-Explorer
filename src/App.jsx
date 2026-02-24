// c:\My Folder\Project\Flight-Explorer-app\src\App.jsx
import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import Home from './pages/Home';
import BookingDetails from './pages/BookingDetails';
import BookingConfirmation from './pages/BookingConfirmation';
import BookTicket from './components/BookTicket';
import MyBookings from './pages/MyBookings';
import ManageFlights from './pages/ManageFlights';
import AllBookings from './pages/AllBookings';
import ScrollToTop from './components/ScrollToTop';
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
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };
  
  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span>Flight Explorer</span>
        <span className="nav-role-badge">/ {user.role}</span>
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

        <button onClick={toggleTheme} className="theme-toggle-btn" title="Toggle Theme">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        <button onClick={logout} className="logout-btn">Logout</button>
      </div>
    </nav>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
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
          <Route path="/booking-details" element={
            <ProtectedRoute allowedRoles={['user']}>
              <BookingDetails />
            </ProtectedRoute>
          } />
          <Route path="/booking-confirmation" element={
            <ProtectedRoute allowedRoles={['user']}>
              <BookingConfirmation />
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
