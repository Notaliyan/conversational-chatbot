/*
 * ChatHeader component.
 * Shows the app title and the two action buttons: Export (download chat as JSON)
 * and Reset (clear the conversation). The actual logic lives in App.jsx and is
 * passed down as props, keeping this component focused on presentation.
 */
import React from 'react';

function ChatHeader({ onExport, onReset }) {
  return (
    <div className="chat-header d-flex justify-content-between align-items-center p-3">
      <h1 className="h5 mb-0 d-flex align-items-center gap-2">
        <span role="img" aria-label="muscle">💪</span> GymMate
      </h1>

      <div className="d-flex gap-2">
        {/* Export the current conversation as a .json file. */}
        <button className="btn btn-sm btn-outline-light" onClick={onExport}>
          Export
        </button>
        {/* Clear the conversation and start over. */}
        <button className="btn btn-sm btn-light" onClick={onReset}>
          Reset
        </button>
      </div>
    </div>
  );
}

export default ChatHeader;
