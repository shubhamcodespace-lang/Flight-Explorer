import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logout } from '../store/authSlice';
import FlightList from '../components/FlightList';
import BookingForm from '../components/BookingForm';
import { mockFlights } from '../data/mockFlights';

const UserDashboard = () => {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const handleBook = (booking) => {
    console.log('Booking:', booking);
    // TODO: Save booking
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  return (
    <div>
      <h1>User Dashboard</h1>
      <p>Welcome, {user.username}!</p>
      <button onClick={handleLogout}>Logout</button>
      <FlightList flights={mockFlights} />
      {/* Example: <BookingForm flight={mockFlights[0]} onBook={handleBook} /> */}
    </div>
  );
};

export default UserDashboard;