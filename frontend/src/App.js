import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './App.css';

// 1. Connect to the backend server
// This creates the WebSocket connection
const socket = io('http://localhost:4000');

function App() {
  const [username, setUsername] = useState('');
  const [currentMessage, setCurrentMessage] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  
  // Ref for the message list container
  const messagesEndRef = useRef(null);

  // 2. useEffect for handling incoming messages
  useEffect(() => {
    // Listen for 'chat message' events broadcasted from the server
    socket.on('chat message', (msg) => {
      // Add the new message to our state
      setChatMessages(prevMessages => [...prevMessages, msg]);
    });

    // Clean up the event listener when the component unmounts
    return () => {
      socket.off('chat message');
    };
  }, []); // The empty array [] ensures this effect runs only once

  // Auto-scroll to the bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // 3. Function to send a message
  const handleSendMessage = (e) => {
    e.preventDefault(); // Prevent form submission from reloading the page
    
    if (currentMessage && username) {
      // Send ('emit') a 'chat message' event to the server
      socket.emit('chat message', {
        user: username,
        message: currentMessage
      });
      // Clear the input box after sending
      setCurrentMessage('');
    } else if (!username) {
      alert('Please enter your name first.');
    }
  };

  return (
    <div className="chat-container">
      
      <div className="chat-header">
        <h2>Real-Time Chat</h2>
        <input
          type="text"
          className="name-input"
          placeholder="Enter your name..."
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>

      <div className="message-list">
        {chatMessages.map((msg, index) => (
          // Differentiate between 'my' messages and 'other' messages
          <div 
            key={index} 
            className={`message-bubble ${msg.user === username ? 'my-message' : 'other-message'}`}
          >
            <strong>{msg.user}:</strong> {msg.message}
          </div>
        ))}
        {/* Empty div to which we can scroll */}
        <div ref={messagesEndRef} />
      </div>

      <form className="message-form" onSubmit={handleSendMessage}>
        <input
          type="text"
          placeholder="Type a message..."
          value={currentMessage}
          onChange={(e) => setCurrentMessage(e.target.value)}
        />
        <button type="submit">Send</button>
      </form>

    </div>
  );
}

export default App;