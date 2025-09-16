/**
 * ChatInterface Component
 * ======================
 *
 * The main chat interface component that handles real-time conversations
 * with billionaire personalities. This component manages message history,
 * API communication, billionaire switching, and provides a rich chat UX
 * with typing indicators, auto-scrolling, and responsive design.
 *
 * Key Features:
 * - Real-time messaging with typing indicators
 * - Conversation history persistence and loading
 * - Seamless billionaire switching without losing context
 * - Auto-scrolling to latest messages
 * - Error handling and graceful degradation
 * - Responsive design for mobile and desktop
 * - Dynamic theming based on selected billionaire
 *
 * Author: Fully vibe-coded by Claude! 🤖
 */

import React, { useState, useEffect, useRef } from 'react';
import { Billionaire, Message } from '../types';
import './ChatInterface.css';

/** Props interface for the ChatInterface component */
interface ChatInterfaceProps {
  /** Currently selected billionaire personality */
  billionaire: Billionaire;

  /** Session ID for conversation persistence */
  sessionId: string;

  /** Callback to return to billionaire selector */
  onBack: () => void;

  /** Callback to switch to a different billionaire */
  onSwitchBillionaire: (billionaire: Billionaire) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  billionaire,
  sessionId,
  onBack,
  onSwitchBillionaire
}) => {
  // ==========================================================================
  // STATE MANAGEMENT
  // ==========================================================================

  /** Array of all messages in the current conversation */
  const [messages, setMessages] = useState<Message[]>([]);

  /** Current user input message */
  const [inputMessage, setInputMessage] = useState('');

  /** Loading state for API requests (shows typing indicator) */
  const [isLoading, setIsLoading] = useState(false);

  /** Toggle state for billionaire switcher dropdown */
  const [showBillionaireSelector, setShowBillionaireSelector] = useState(false);

  /** List of all available billionaires for switching */
  const [billionaires, setBillionaires] = useState<Billionaire[]>([]);

  /** Reference for auto-scrolling to bottom of messages */
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // ==========================================================================
  // EFFECT HOOKS
  // ==========================================================================

  /**
   * Load conversation history when billionaire or session changes
   * This ensures conversation continuity when switching between billionaires
   */
  useEffect(() => {
    loadConversation();
    fetchBillionaires();
  }, [billionaire.key, sessionId]);

  /**
   * Auto-scroll to bottom whenever new messages are added
   * Provides smooth scrolling behavior for better UX
   */
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ==========================================================================
  // API FUNCTIONS
  // ==========================================================================

  /**
   * Fetch list of all available billionaires for the switcher dropdown
   * This data is used to populate the billionaire switching interface
   */
  const fetchBillionaires = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/billionaires');
      const data = await response.json();
      setBillionaires(data);
    } catch (error) {
      console.error('Failed to fetch billionaires:', error);
    }
  };

  /**
   * Load conversation history for the current billionaire and session
   * This maintains conversation continuity across page refreshes and billionaire switches
   */
  const loadConversation = async () => {
    try {
      const response = await fetch(`http://localhost:5001/api/conversation/${sessionId}/${billionaire.key}`);
      const data = await response.json();
      setMessages(data.conversation || []);
    } catch (error) {
      console.error('Failed to load conversation:', error);
      // Initialize with empty conversation if loading fails
      setMessages([]);
    }
  };

  /**
   * Send a message to the billionaire and get a response
   * Handles the full message flow including optimistic updates and error handling
   */
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate input
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage(''); // Clear input immediately for better UX
    setIsLoading(true);

    // Create user message object
    const newUserMessage: Message = {
      role: 'user',
      message: userMessage,
      timestamp: new Date().toISOString()
    };

    // Optimistically update UI with user message
    setMessages(prev => [...prev, newUserMessage]);

    try {
      // Send message to backend and get billionaire response
      const response = await fetch('http://localhost:5001/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          session_id: sessionId,
          billionaire: billionaire.key,
          message: userMessage
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      // Create assistant message object
      const assistantMessage: Message = {
        role: 'assistant',
        message: data.response,
        timestamp: new Date().toISOString()
      };

      // Add billionaire response to conversation
      setMessages(prev => [...prev, assistantMessage]);

    } catch (error) {
      console.error('Failed to send message:', error);

      // Add error message to conversation
      const errorMessage: Message = {
        role: 'assistant',
        message: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================================================
  // UTILITY FUNCTIONS
  // ==========================================================================

  /**
   * Smooth scroll to the bottom of the messages container
   * Called when new messages are added to ensure latest content is visible
   */
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  /**
   * Handle billionaire switching with proper state management
   * Closes the switcher dropdown and triggers the parent callback
   */
  const handleBillionaireSwitch = (newBillionaire: Billionaire) => {
    onSwitchBillionaire(newBillionaire);
    setShowBillionaireSelector(false);
  };

  // ==========================================================================
  // RENDER METHODS
  // ==========================================================================

  /**
   * Render welcome message when no conversation history exists
   * Provides context and encourages user engagement
   */
  const renderWelcomeMessage = () => (
    <div className=\"welcome-message\">
      <h3>Welcome! You're now chatting with {billionaire.name}</h3>
      <p>Ask me anything - I'll share insights, tips, and personal experiences you won't find in interviews.</p>
    </div>
  );

  /**
   * Render individual message with appropriate styling and metadata
   * Handles both user and assistant messages with different layouts
   */
  const renderMessage = (message: Message, index: number) => (
    <div key={index} className={`message ${message.role}`}>
      {/* Show avatar for assistant messages */}
      {message.role === 'assistant' && (
        <img
          src={billionaire.profile_image}
          alt={billionaire.name}
          className=\"message-avatar\"
          onError={(e) => {
            // Fallback avatar if image fails to load
            e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(billionaire.name)}&size=40&background=random`;
          }}
        />
      )}

      <div className=\"message-content\">
        <p>{message.message}</p>
        <span className=\"timestamp\">
          {new Date(message.timestamp).toLocaleTimeString()}
        </span>
      </div>
    </div>
  );

  /**
   * Render typing indicator when waiting for billionaire response
   * Provides visual feedback that the system is processing the request
   */
  const renderTypingIndicator = () => (
    <div className=\"message assistant\">
      <img
        src={billionaire.profile_image}
        alt={billionaire.name}
        className=\"message-avatar\"
        onError={(e) => {
          e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(billionaire.name)}&size=40&background=random`;
        }}
      />
      <div className=\"message-content\">
        <div className=\"typing-indicator\">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </div>
  );

  /**
   * Render billionaire switcher dropdown
   * Shows all available billionaires except the current one
   */
  const renderBillionaireSwitcher = () => (
    <div className=\"billionaire-switcher\">
      <h3>Switch to another billionaire:</h3>
      <div className=\"billionaire-options\">
        {billionaires
          .filter(b => b.key !== billionaire.key) // Exclude current billionaire
          .map(b => (
            <div
              key={b.key}
              className=\"billionaire-option\"
              onClick={() => handleBillionaireSwitch(b)}
            >
              <img
                src={b.profile_image}
                alt={b.name}
                className=\"option-avatar\"
                onError={(e) => {
                  e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(b.name)}&size=40&background=random`;
                }}
              />
              <span>{b.name}</span>
            </div>
          ))}
      </div>
    </div>
  );

  // ==========================================================================
  // MAIN RENDER
  // ==========================================================================

  return (
    <div className=\"chat-container\" style={{ backgroundColor: billionaire.background_color }}>
      {/* Header with billionaire info and navigation */}
      <div className=\"chat-header\">
        <button className=\"back-button\" onClick={onBack}>
          ← Back
        </button>

        <div className=\"billionaire-info\">
          <img
            src={billionaire.profile_image}
            alt={billionaire.name}
            className=\"profile-pic\"
            onError={(e) => {
              e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(billionaire.name)}&size=60&background=random`;
            }}
          />
          <div>
            <h2>{billionaire.name}</h2>
            <p>{billionaire.speaking_style}</p>
          </div>
        </div>

        <button
          className=\"switch-button\"
          onClick={() => setShowBillionaireSelector(!showBillionaireSelector)}
        >
          Switch
        </button>
      </div>

      {/* Billionaire switcher dropdown (conditional) */}
      {showBillionaireSelector && renderBillionaireSwitcher()}

      {/* Messages container with conversation history */}
      <div className=\"messages-container\">
        {messages.length === 0 ? renderWelcomeMessage() : messages.map(renderMessage)}

        {/* Typing indicator while waiting for response */}
        {isLoading && renderTypingIndicator()}

        {/* Invisible element for auto-scrolling */}
        <div ref={messagesEndRef} />
      </div>

      {/* Message input form */}
      <form className=\"message-input-form\" onSubmit={sendMessage}>
        <input
          type=\"text\"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder={`Ask ${billionaire.name} anything...`}
          disabled={isLoading}
          className=\"message-input\"
        />
        <button
          type=\"submit\"
          disabled={isLoading || !inputMessage.trim()}
          className=\"send-button\"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatInterface;