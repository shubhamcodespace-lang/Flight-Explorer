import React, { useState, useEffect, useRef } from 'react';
import './BookTicket.css'; // Importing styles for the dropdown

const SearchableDropdown = ({ options, value, onChange, placeholder }) => {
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
    (option.city && option.city.toLowerCase().includes(searchTerm.toLowerCase())) ||
    option.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    option.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div ref={dropdownRef} className="searchable-dropdown-container">
      <input
        type="text"
        placeholder={placeholder}
        value={isOpen ? searchTerm : value}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          if (!isOpen) setIsOpen(true);
          onChange(e.target.value);
        }}
        onFocus={() => setIsOpen(true)}
        className="book-ticket-input"
        required
      />
      {isOpen && (
        <ul className="searchable-dropdown-list">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <li
                key={option.code}
                onClick={() => {
                  onChange(`${option.city} (${option.code})`);
                  setIsOpen(false);
                  setSearchTerm(`${option.city} (${option.code})`);
                }}
                className="searchable-dropdown-item"
              >
                <div className="searchable-dropdown-item-main-text">{option.city} ({option.code})</div>
                <div className="searchable-dropdown-item-sub-text">{option.name}</div>
              </li>
            ))
          ) : (
            <li className="searchable-dropdown-no-results">No airports found</li>
          )}
        </ul>
      )}
    </div>
  );
};

export default SearchableDropdown;