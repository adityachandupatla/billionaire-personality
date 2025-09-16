/**
 * BillionaireSelector Component
 * ============================
 *
 * This component renders the main billionaire selection interface where users
 * can choose which billionaire personality they want to chat with. It features
 * a beautiful grid layout with personality cards, each themed with the
 * billionaire's signature colors and traits.
 *
 * Key Features:
 * - Fetches billionaire data from the backend API
 * - Displays personality cards with images, traits, and styling
 * - Handles image loading errors with fallback avatars
 * - Responsive grid layout that adapts to different screen sizes
 * - Loading states for smooth user experience
 *
 * Author: Fully vibe-coded by Claude! 🤖
 */

import React, { useState, useEffect } from 'react';
import { Billionaire } from '../types';
import './BillionaireSelector.css';

/** Props interface for the BillionaireSelector component */
interface BillionaireSelectorProps {
  /** Callback function called when user selects a billionaire */
  onSelect: (billionaire: Billionaire) => void;
}

const BillionaireSelector: React.FC<BillionaireSelectorProps> = ({ onSelect }) => {
  // State for storing the list of available billionaires
  const [billionaires, setBillionaires] = useState<Billionaire[]>([]);

  // Loading state to show spinner while fetching data
  const [loading, setLoading] = useState(true);

  /**
   * Fetch billionaire data on component mount
   */
  useEffect(() => {
    fetchBillionaires();
  }, []);

  /**
   * Fetch the list of available billionaires from the backend API
   * Handles errors gracefully and updates loading state
   */
  const fetchBillionaires = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/billionaires');
      const data = await response.json();
      setBillionaires(data);
    } catch (error) {
      console.error('Failed to fetch billionaires:', error);
      // In a production app, you might want to show an error message to the user
    } finally {
      setLoading(false);
    }
  };

  /**
   * Render loading state while fetching data
   */
  if (loading) {
    return (
      <div className="selector-container">
        <div className="loading">Loading billionaires...</div>
      </div>
    );
  }

  return (
    <div className="selector-container">
      {/* Header section with title and description */}
      <div className="selector-header">
        <h1>Choose Your Billionaire Mentor</h1>
        <p>Select a billionaire to have an intimate conversation with</p>
      </div>

      {/* Grid of billionaire personality cards */}
      <div className="billionaire-grid">
        {billionaires.map((billionaire) => (
          <div
            key={billionaire.key}
            className="billionaire-card"
            onClick={() => onSelect(billionaire)}
            style={{
              // Dynamic border color based on billionaire's theme
              borderColor: billionaire.background_color
            }}
          >
            {/* Profile image with error handling */}
            <div className="billionaire-image">
              <img
                src={billionaire.profile_image}
                alt={billionaire.name}
                onError={(e) => {
                  // Fallback to generated avatar if main image fails to load
                  e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(billionaire.name)}&size=200&background=random`;
                }}
              />
            </div>

            {/* Billionaire information and traits */}
            <div className="billionaire-info">
              <h3>{billionaire.name}</h3>

              {/* Format personality type for display (replace underscores with spaces) */}
              <p className="personality-type">
                {billionaire.personality.replace(/_/g, ' ')}
              </p>

              {/* Show first 3 personality traits as tags */}
              <div className="traits">
                {billionaire.personality_traits.slice(0, 3).map((trait, index) => (
                  <span key={index} className="trait-tag">{trait}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BillionaireSelector;