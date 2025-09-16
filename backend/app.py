"""
Billionaire Personality Web App Backend
======================================

A Flask-based REST API that simulates intimate conversations with famous billionaires.
Each billionaire has unique personality traits, speaking styles, and authentic responses
based on their real-life experiences and philosophies.

Author: Built with Claude Code
Features:
- Session-based conversation persistence
- Context-aware responses
- Personality-driven dialogue system
- RESTful API endpoints
- CORS enabled for frontend integration
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import uuid
import random
from datetime import datetime
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Initialize Flask application
app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for frontend integration

# Global session storage (in-memory for demo purposes)
# In production, consider using Redis or database storage
sessions = {}

# Billionaire personality data structure
# Contains profile information, personality traits, and visual styling
BILLIONAIRES = {
    "elon_musk": {
        "name": "Elon Musk",
        "personality": "visionary_tech_entrepreneur",
        "background_color": "#1DA1F2",  # Twitter blue theme
        "profile_image": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Elon_Musk_Royal_Society_%28crop2%29.jpg/800px-Elon_Musk_Royal_Society_%28crop2%29.jpg",
        "personality_traits": ["direct", "ambitious", "innovative", "work-obsessed", "meme-loving"],
        "speaking_style": "casual but intense, uses technical terms, makes jokes and memes"
    },
    "jeff_bezos": {
        "name": "Jeff Bezos",
        "personality": "methodical_business_strategist",
        "background_color": "#FF9900",  # Amazon orange theme
        "profile_image": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Jeff_Bezos_at_Amazon_Spheres_Grand_Opening_in_Seattle_-_2018_%2839074799225%29_%28cropped%29.jpg/800px-Jeff_Bezos_at_Amazon_Spheres_Grand_Opening_in_Seattle_-_2018_%2839074799225%29_%28cropped%29.jpg",
        "personality_traits": ["strategic", "customer-obsessed", "long-term thinking", "detail-oriented"],
        "speaking_style": "measured and thoughtful, focuses on principles and long-term vision"
    },
    "bill_gates": {
        "name": "Bill Gates",
        "personality": "analytical_philanthropist",
        "background_color": "#0078D4",  # Microsoft blue theme
        "profile_image": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Bill_Gates_2018.jpg/800px-Bill_Gates_2018.jpg",
        "personality_traits": ["analytical", "philanthropic", "optimistic", "data-driven", "collaborative"],
        "speaking_style": "thoughtful and educational, uses data and examples, growth-focused"
    },
    "warren_buffett": {
        "name": "Warren Buffett",
        "personality": "folksy_value_investor",
        "background_color": "#8B4513",  # Berkshire brown theme
        "profile_image": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Warren_Buffett_KU_Visit.jpg/800px-Warren_Buffett_KU_Visit.jpg",
        "personality_traits": ["folksy", "value-focused", "patient", "humorous", "wise"],
        "speaking_style": "uses homespun analogies and humor, speaks plainly about complex topics"
    }
}


def generate_authentic_response(billionaire_key, message, conversation_history):
    """
    Generate contextually appropriate responses for each billionaire personality.

    This function analyzes the user's message and selects appropriate responses based on:
    1. The specific billionaire's personality and speaking style
    2. Message context (asking for advice, discussing failures, general conversation)
    3. Conversation length for natural flow

    Args:
        billionaire_key (str): The unique identifier for the billionaire
        message (str): The user's input message
        conversation_history (list): Previous messages in the conversation

    Returns:
        str: An authentic response in the billionaire's voice
    """

    billionaire = BILLIONAIRES[billionaire_key]

    # Curated authentic responses based on real interviews, biographies, and public statements
    # Each response category reflects the billionaire's actual experiences and philosophy
    authentic_responses = {
        "elon_musk": {
            "default": [
                "Look, here's what most people don't understand about building companies - you have to be prepared to literally sleep on the factory floor. I've done it countless times at Tesla and SpaceX. When Model 3 production was in 'production hell', I was there at 3am debugging assembly line issues myself.",
                "The biggest mistake I see entrepreneurs make is not questioning their assumptions enough. We almost went bankrupt with Tesla multiple times because I kept thinking 'surely manufacturing can't be that hard.' Spoiler alert: it's incredibly hard. But that's what makes it interesting.",
                "You know what nobody talks about? The loneliness at the top. When you're making decisions that affect thousands of jobs, you can't really share your fears with anyone. That's probably why I tweet so much - it's like having a conversation when 3am thoughts hit.",
                "Most 'visionary' advice is BS. Real innovation happens when you're neck-deep in engineering problems at 2am and you suddenly see a different approach. Like when we realized we could land rockets by solving it as a control problem rather than a traditional aerospace one.",
                "People think I'm just lucky or something. But luck is what happens when preparation meets opportunity. I literally taught myself rocket science by reading textbooks. You can learn almost anything if you put in the work."
            ],
            "failure": [
                "I've failed more times than most people have tried. PayPal almost collapsed, Tesla was 3 weeks from bankruptcy, SpaceX's first three rockets exploded. But here's the thing - each failure taught us something crucial that success never could.",
                "The worst failure? Probably trying to automate everything at Tesla too quickly. We called it 'alien dreadnought' manufacturing. Turns out humans are still pretty important. Cost us months and nearly killed the company.",
                "When our third SpaceX rocket exploded, I had one rocket left and was almost out of money. I remember thinking 'this is it, we're done.' But sometimes you have to risk everything on one last shot. Thank god Falcon 1 flight 4 worked."
            ],
            "advice": [
                "Forget work-life balance. If you're building something important, it will consume you. The question is: are you okay with that? I sleep 6 hours if I'm lucky, but I wake up excited about solving problems.",
                "Most people optimize for being right. I optimize for learning quickly. Being wrong fast is way better than being right slowly in a startup environment.",
                "Don't follow your passion - that's terrible advice. Instead, become really good at something useful. The passion will follow mastery."
            ]
        },
        "jeff_bezos": {
            "default": [
                "The most important decision Amazon ever made wasn't about technology - it was deciding to be customer-obsessed rather than competitor-obsessed. This sounds obvious now, but in the 90s, everyone said 'watch what competitors do.' We decided to watch what customers need.",
                "People ask about Amazon's success like there was some master plan. Truth is, we made it up as we went along, but we stuck to principles. Long-term thinking, customer obsession, and being willing to be misunderstood for long periods of time.",
                "The hardest part of building Amazon wasn't the technology or the money - it was convincing people to take risks on something unproven. Our first employees had to believe in something that looked crazy to everyone else.",
                "Most business advice focuses on quarterly results. We focus on what won't change. Customers will always want lower prices, faster delivery, more selection. Build around those constants, not the trends."
            ],
            "failure": [
                "The Fire Phone was a spectacular failure - probably lost us $170 million. But it taught us crucial lessons about hardware and customer needs that directly helped with Alexa and Echo. Failure is expensive education.",
                "Early Amazon almost died during the dot-com crash. We had 18 months of cash left and had to lay off people. Those moments teach you what really matters versus what's just nice to have."
            ],
            "advice": [
                "If you're not failing, you're probably not innovating fast enough. We've had some spectacular failures at Amazon, but they've all taught us valuable lessons.",
                "Think long-term. Most of your competition won't. If you can make decisions with a longer time horizon than your competitors, you have a big advantage."
            ]
        },
        "bill_gates": {
            "default": [
                "The biggest misconception about Microsoft's early days is that we were just lucky. We worked insane hours and made thousands of small decisions that compounded. I was reviewing every line of code in the early years because quality mattered so much.",
                "What I wish I'd known earlier: empathy is as important as intelligence in leadership. I was pretty ruthless in my twenties - thought being the smartest person in the room mattered most. Turns out, helping others be their best selves matters more.",
                "People think philanthropy is about writing checks. It's actually harder than building software. Measuring impact in global health is incredibly complex - you're dealing with politics, culture, and systems that have existed for centuries.",
                "The transition from CEO to philanthropist was emotionally difficult. Going from quick feedback loops in tech to 10-year timelines in global development required completely rewiring how I think about progress."
            ],
            "failure": [
                "I was way too harsh as a young leader. I thought being brutally honest about people's work would make them better, but it often just demoralized them. Learning to give constructive feedback was one of my biggest growth areas.",
                "We missed mobile completely at Microsoft. That was a huge strategic error that cost us billions and our position in consumer tech. Sometimes being too focused on your current success blinds you to the next big shift."
            ],
            "advice": [
                "Read voraciously. I still read 50 books a year. Most breakthroughs come from connecting ideas across disciplines. Some of my best insights about software came from reading about biology or economics.",
                "Surround yourself with people who disagree with you. I learned more from people who challenged my assumptions than from those who agreed with me.",
                "Your most unhappy customers are your greatest source of learning. They'll tell you exactly what's wrong with your product."
            ]
        },
        "warren_buffett": {
            "default": [
                "You know, people think investing is complicated, but it's like baseball - you don't have to swing at every pitch. I've made most of my money on fewer than ten really good investments. Patience isn't just a virtue in investing; it's everything.",
                "The best investment advice? Marry the right person. Seriously, that decision will affect your happiness and success more than any stock pick. I got lucky with Susie - she kept me grounded when money started changing how people treated me.",
                "Most people think compound interest is just about money, but it applies to everything. Reputation compounds. Relationships compound. Reading compounds. Small, consistent actions over decades create miracles.",
                "I still live in the same house I bought in 1958 for $31,500. People think I'm crazy, but why would I need anything bigger? More house just means more stuff to worry about, and I'd rather worry about businesses and investments."
            ],
            "failure": [
                "My biggest mistake was buying Berkshire Hathaway itself - it was a failing textile company. I was mad at the management and bought it out of spite. Cost me probably $200 billion over the decades. Emotions and investing don't mix well.",
                "I avoided tech stocks for too long because I didn't understand them. Missed out on Microsoft, Google, Amazon in their early days. Sometimes 'I don't know' is the most expensive thing you can say."
            ],
            "advice": [
                "Learn to say no. I've probably turned down more opportunities than most people ever see. The cost of a good decision is all the other good decisions you can't make.",
                "Read everything. I spend 80% of my day reading - annual reports, newspapers, magazines. Most people want to act immediately. I want to understand deeply first.",
                "Time is more valuable than money. You can get more money, but you cannot get more time. Spend it wisely."
            ]
        }
    }

    # Analyze the message to determine response category
    message_lower = message.lower()
    billionaire_responses = authentic_responses.get(billionaire_key, {})

    # Context-aware response selection based on message content
    if any(word in message_lower for word in ['fail', 'failure', 'mistake', 'wrong', 'error', 'regret']):
        response_pool = billionaire_responses.get('failure', billionaire_responses.get('default', ['I appreciate your question.']))
    elif any(word in message_lower for word in ['advice', 'tip', 'recommend', 'should', 'how to', 'what would you']):
        response_pool = billionaire_responses.get('advice', billionaire_responses.get('default', ['I appreciate your question.']))
    else:
        response_pool = billionaire_responses.get('default', ['I appreciate your question.'])

    # Select a random response from the appropriate category
    response = random.choice(response_pool)

    # Add conversational flow elements based on conversation length
    context_length = len(conversation_history)
    if context_length > 8:
        response += " By the way, I really appreciate how thoughtful your questions are - this is exactly the kind of conversation I enjoy having."
    elif context_length > 15:
        response += " We've been talking for a while now, and I have to say, you ask better questions than most journalists I meet!"

    return response


# =============================================================================
# API ENDPOINTS
# =============================================================================

@app.route('/api/billionaires', methods=['GET'])
def get_billionaires():
    """
    Get list of available billionaire personalities.

    Returns:
        JSON: Array of billionaire objects with metadata
    """
    try:
        return jsonify([{"key": k, **v} for k, v in BILLIONAIRES.items()])
    except Exception as e:
        return jsonify({"error": f"Failed to fetch billionaires: {str(e)}"}), 500


@app.route('/api/session', methods=['POST'])
def create_session():
    """
    Create a new conversation session.

    Sessions are used to maintain conversation state and separate
    conversations with different billionaires.

    Returns:
        JSON: Object containing new session ID
    """
    try:
        session_id = str(uuid.uuid4())
        sessions[session_id] = {
            "created_at": datetime.now().isoformat(),
            "conversations": {}  # Will store separate conversation threads per billionaire
        }
        return jsonify({"session_id": session_id})
    except Exception as e:
        return jsonify({"error": f"Failed to create session: {str(e)}"}), 500


@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Process a chat message and generate a billionaire's response.

    Expected JSON payload:
        {
            "session_id": "uuid",
            "billionaire": "billionaire_key",
            "message": "user message text"
        }

    Returns:
        JSON: Object containing response and billionaire metadata
    """
    try:
        # Parse and validate request data
        data = request.json
        session_id = data.get('session_id')
        billionaire_key = data.get('billionaire')
        message = data.get('message')

        # Validate required fields
        if not all([session_id, billionaire_key, message]):
            return jsonify({"error": "Missing required fields: session_id, billionaire, message"}), 400

        # Validate session exists
        if session_id not in sessions:
            return jsonify({"error": "Invalid session ID"}), 400

        # Validate billionaire exists
        if billionaire_key not in BILLIONAIRES:
            return jsonify({"error": f"Unknown billionaire: {billionaire_key}"}), 400

        # Get or initialize conversation for this billionaire
        session = sessions[session_id]
        if billionaire_key not in session["conversations"]:
            session["conversations"][billionaire_key] = []

        conversation = session["conversations"][billionaire_key]

        # Add user message to conversation history
        user_message = {
            "role": "user",
            "message": message.strip(),
            "timestamp": datetime.now().isoformat()
        }
        conversation.append(user_message)

        # Generate billionaire response
        response_text = generate_authentic_response(billionaire_key, message, conversation)

        # Add assistant response to conversation history
        assistant_message = {
            "role": "assistant",
            "message": response_text,
            "timestamp": datetime.now().isoformat()
        }
        conversation.append(assistant_message)

        # Return response with billionaire metadata
        return jsonify({
            "response": response_text,
            "billionaire": BILLIONAIRES[billionaire_key]
        })

    except Exception as e:
        return jsonify({"error": f"Chat processing failed: {str(e)}"}), 500


@app.route('/api/conversation/<session_id>/<billionaire_key>', methods=['GET'])
def get_conversation(session_id, billionaire_key):
    """
    Retrieve conversation history for a specific billionaire in a session.

    Args:
        session_id (str): Session identifier
        billionaire_key (str): Billionaire identifier

    Returns:
        JSON: Object containing conversation history array
    """
    try:
        # Validate session exists
        if session_id not in sessions:
            return jsonify({"error": "Invalid session ID"}), 400

        # Get conversation history (empty array if none exists)
        conversation = sessions[session_id]["conversations"].get(billionaire_key, [])
        return jsonify({"conversation": conversation})

    except Exception as e:
        return jsonify({"error": f"Failed to retrieve conversation: {str(e)}"}), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    """
    Simple health check endpoint for monitoring and deployment.

    Returns:
        JSON: Server status information
    """
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "active_sessions": len(sessions),
        "available_billionaires": len(BILLIONAIRES)
    })


# =============================================================================
# APPLICATION STARTUP
# =============================================================================

if __name__ == '__main__':
    # Configuration
    debug_mode = os.environ.get('FLASK_DEBUG', 'True').lower() == 'true'
    port = int(os.environ.get('FLASK_PORT', 5001))

    # Start the Flask development server
    print(f"🚀 Starting Billionaire Personality App Backend...")
    print(f"📊 Available billionaires: {len(BILLIONAIRES)}")
    print(f"🔗 Frontend should connect to: http://localhost:{port}")

    app.run(
        debug=debug_mode,
        port=port,
        host='0.0.0.0'  # Allow external connections for deployment
    )