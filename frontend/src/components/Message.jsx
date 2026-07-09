
import React from 'react';

function Message({ sender, text, time }) {
  const isBot = sender === 'bot';

  return (
    <div className={`d-flex mb-2 ${isBot ? 'justify-content-start' : 'justify-content-end'}`}>
      <div className={`message-bubble ${isBot ? 'bubble-bot' : 'bubble-user'}`}>
        {/* The message text. white-space:pre-line (in CSS) keeps line breaks. */}
        <div className="message-text">{text}</div>
        {/* Timestamp shown under each message. */}
        <div className="message-time">{time}</div>
      </div>
    </div>
  );
}

export default Message;
