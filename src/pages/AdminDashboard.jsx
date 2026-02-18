import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../store/authSlice';
import FlightList from '../components/FlightList';
import { mockFlights } from '../data/mockFlights';

const AdminDashboard = () => {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  if (!user || user.role !== 'Admin') {
    navigate('/login');
    return null;
  }

  return (
    <div>
      <h1>Admin Dashboard</h1>
      <p>Welcome, {user.username}!</p>
      <button onClick={handleLogout}>Logout</button>
      <FlightList flights={mockFlights} />
      {/* TODO: Add form to manage flights */}
    </div>
  );
};

export default AdminDashboard;