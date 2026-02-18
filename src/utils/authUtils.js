// Utility functions for authentication

import CryptoJS from 'crypto-js';

// Encrypt password
export const encryptPassword = (password) => {
  return CryptoJS.SHA256(password).toString();
};

// Validate password
export const validatePassword = (inputPassword, storedHash) => {
  return encryptPassword(inputPassword) === storedHash;
};

// Save user to localStorage
export const saveUser = (user) => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  users.push(user);
  localStorage.setItem('users', JSON.stringify(users));
};

// Get user from localStorage
export const getUser = (username) => {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  return users.find(user => user.username === username);
};