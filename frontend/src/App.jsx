/*
 * App component - the top-level container.
 * It owns the conversation state and connects the UI to the backend over
 * Socket.IO. Child components (header, list, input) are kept "dumb" and just
 * receive data and callbacks from here.
 */
import React, { useState, useEffect } from 'react';
import socket from './services/socket.js';
import ChatHeader from './components/ChatHeader.jsx';
import MessageList from './components/MessageList.jsx';
import MessageInput from './components/MessageInput.jsx';

// Small helper: current time as a short, readable string (e.g. "14:05").
function now() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function App() {
  // The full conversation: each message has a sender, text, and timestamp.
  const [messages, setMessages] = useState([]);

  // Subscribe to incoming bot answers once, when the component mounts.
  useEffect(() => {
    const onAnswer = (text) => {
      setMessages((prev) => [...prev, { sender: 'bot', text, time: now() }]);
    };
    socket.on('answer', onAnswer);

    // Clean up the listener if the component unmounts.
    return () => socket.off('answer', onAnswer);
  }, []);

  // Send a user message to the backend and show it in the chat immediately.
  const handleSend = (text) => {
    setMessages((prev) => [...prev, { sender: 'user', text, time: now() }]);
    socket.emit('question', text);
  };

  // Reset: clear the UI and tell the backend to start a fresh conversation.
  const handleReset = () => {
    setMessages([]);
    socket.emit('reset');
  };

  // Export: download the whole conversation as a .json file.
  const handleExport = () => {
    // Build a clean export object with sender, text, and timestamp per message.
    const data = JSON.stringify(messages, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    // Create a temporary link and click it to trigger the download.
    const link = document.createElement('a');
    link.href = url;
    link.download = 'gymmate-conversation.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    // Bootstrap centers the chat card and constrains its width on big screens.
    <div className="app-wrapper d-flex justify-content-center align-items-center">
      <div className="chat-card d-flex flex-column">
        <ChatHeader onExport={handleExport} onReset={handleReset} />
        <MessageList messages={messages} />
        <MessageInput onSend={handleSend} />
      </div>
    </div>
  );
}

export default App;
