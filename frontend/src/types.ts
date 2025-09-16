/**
 * TypeScript Type Definitions
 * ==========================
 *
 * This file contains all the TypeScript interfaces and types used throughout
 * the Billionaire Personality Web Application. These definitions ensure
 * type safety and provide clear contracts between components.
 *
 * Author: Fully vibe-coded by Claude! 🤖
 */

/**
 * Billionaire Interface
 * Represents a complete billionaire personality profile with all metadata
 * required for rendering UI components and generating authentic responses.
 */
export interface Billionaire {
  /** Unique identifier for the billionaire (e.g., 'elon_musk') */
  key: string;

  /** Display name (e.g., 'Elon Musk') */
  name: string;

  /** Personality archetype for categorization */
  personality: string;

  /** Hex color code for theming the entire app interface */
  background_color: string;

  /** URL to profile image (with fallback support in components) */
  profile_image: string;

  /** Array of personality traits for UI display */
  personality_traits: string[];

  /** Description of their speaking style and communication approach */
  speaking_style: string;
}

/**
 * Message Interface
 * Represents a single message in a conversation thread.
 * Used for both user inputs and billionaire responses.
 */
export interface Message {
  /** Message sender: 'user' for human input, 'assistant' for billionaire response */
  role: 'user' | 'assistant';

  /** The actual message content */
  message: string;

  /** ISO timestamp string for message ordering and display */
  timestamp: string;
}

/**
 * Conversation Interface
 * Wrapper for conversation history data returned from the API.
 * Contains the complete message thread for a specific billionaire.
 */
export interface Conversation {
  /** Array of all messages in chronological order */
  conversation: Message[];
}