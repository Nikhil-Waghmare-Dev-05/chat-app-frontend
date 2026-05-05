import React from 'react';

const TypingIndicator = ({ name }) => (
  <div className="typing-indicator animate-fade-in">
    <div className="typing-dots">
      <span /><span /><span />
    </div>
    <span className="typing-text">{name || 'Someone'} is typing…</span>
  </div>
);

export default React.memo(TypingIndicator);
