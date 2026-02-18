// c:\My Folder\Project\Flight-Explorer-app\src\context\AuthContext.jsx
import React, { createContext, useState, useEffect, useContext } from 'react';
import bcrypt from 'bcryptjs';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('currentUser');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Session management: Auto logout after 5 minutes of inactivity
  useEffect(() => {
    let timeout;
    
    const resetTimer = () => {
      if (user) {
        clearTimeout(timeout);
        // 5 minutes = 300,000 ms
        timeout = setTimeout(() => {
          logout();
          alert("Session expired due to inactivity");
        }, 5 * 60 * 1000); 
      }
    };

    // Listen for user activity
    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('keydown', resetTimer);

    if (user) resetTimer(); // Start timer immediately if logged in

    return () => {
      clearTimeout(timeout);
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keydown', resetTimer);
    };
  }, [user]);

  const signup = (username, password, role) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    if (users.find(u => u.username === username)) {
      throw new Error('User already exists');
    }

    // Encrypt password
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const newUser = { username, password: hashedPassword, role };
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto-login after signup
    login(username, password);
  };

  const login = (username, password) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const foundUser = users.find(u => u.username === username);

    if (!foundUser) {
      throw new Error('User not found');
    }

    // Verify encrypted password
    const isMatch = bcrypt.compareSync(password, foundUser.password);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    const userData = { username: foundUser.username, role: foundUser.role };
    setUser(userData);
    localStorage.setItem('currentUser', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;