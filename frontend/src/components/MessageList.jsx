import React, { useEffect, useRef } from 'react';
import Message from './Message.jsx';

function MessageList({ messages }) {
  // Ref to an empty div at the bottom; we scroll it into view on new messages.
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="message-list p-3">
      {messages.map((msg, index) => (
        <Message key={index} sender={msg.sender} text={msg.text} time={msg.time} />
      ))}
      {/* Invisible anchor used for auto-scrolling. */}
      <div ref={bottomRef} />
    </div>
  );
}

export default MessageList;
