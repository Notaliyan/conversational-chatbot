import React, { useState } from 'react';

function MessageInput({ onSend }) {
  const [text, setText] = useState('');

  // Send the message, then clear the input. Ignores empty/whitespace-only text.
  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
  };

  return (
    // Using a <form> means Enter submits automatically.
    <form className="message-input d-flex gap-2 p-3" onSubmit={handleSubmit}>
      <input
        type="text"
        className="form-control"
        placeholder="Type your answer..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button type="submit" className="btn btn-primary">Send</button>
    </form>
  );
}
export default MessageInput;
