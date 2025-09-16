/**
 * Main App Component - Billionaire Personality Web Application
 * ===========================================================
 *
 * This is the root component that orchestrates the entire application flow.
 * It manages the global application state including session management,
 * billionaire selection, and dynamic theming based on selected personalities.
 *
 * Key Features:
 * - Session management for conversation persistence
 * - Dynamic background theming per billionaire
 * - Seamless navigation between billionaire selection and chat interface
 * - State management for billionaire switching functionality
 *
 * Author: Fully vibe-coded by Claude! 🤖
 */

import React, { useState, useEffect } from 'react';
import BillionaireSelector from './components/BillionaireSelector';
import ChatInterface from './components/ChatInterface';
import { Billionaire } from './types';
import './App.css';

function App() {
  // State for currently selected billionaire (null means show selector)
  const [selectedBillionaire, setSelectedBillionaire] = useState<Billionaire | null>(null);

  // Session ID for maintaining conversation state across billionaire switches
  const [sessionId, setSessionId] = useState<string>('');

  /**
   * Initialize session on component mount
   * Sessions are used to persist conversations even when switching billionaires
   */
  useEffect(() => {
    createSession();
  }, []);

  /**
   * Create a new session with the backend API
   * This establishes a unique identifier for this user's conversation session
   */
  const createSession = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      setSessionId(data.session_id);
    } catch (error) {
      console.error('Failed to create session:', error);
    }
  };

  return (
    <div
      className="App"
      style={{
        // Dynamic background color based on selected billionaire's theme
        backgroundColor: selectedBillionaire?.background_color || '#1a1a1a',
        minHeight: '100vh',
        transition: 'background-color 0.5s ease' // Smooth color transitions
      }}
    >
      {/* Conditional rendering based on application state */}
      {!selectedBillionaire ? (
        // Show billionaire selection screen
        <BillionaireSelector onSelect={setSelectedBillionaire} />
      ) : (
        // Show chat interface with selected billionaire
        <ChatInterface
          billionaire={selectedBillionaire}
          sessionId={sessionId}
          onBack={() => setSelectedBillionaire(null)} // Return to selector
          onSwitchBillionaire={setSelectedBillionaire} // Switch to different billionaire
        />
      )}
    </div>
  );
}

export default App;
