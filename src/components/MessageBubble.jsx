import React from 'react';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import Avatar from './Avatar';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { getSocket } from '../api/socket';
import toast from 'react-hot-toast';

const REACTIONS = ['👍','❤️','😂','😮','😢','🎉'];

const MessageBubble = React.memo(({ message, showAvatar = true }) => {
  const { user } = useAuthStore();
  const { activeChat } = useChatStore();
  const isSent = message.senderId?._id === user?._id || message.senderId === user?._id;
  const sender = typeof message.senderId === 'object' ? message.senderId : null;
  const [showReactions, setShowReactions] = React.useState(false);

  const formatTime = (ts) => {
    try {
      const date = typeof ts === 'string' ? parseISO(ts) : new Date(ts);
      return format(date, 'HH:mm');
    } catch { return ''; }
  };

  const handleReact = (emoji) => {
    const socket = getSocket();
    if (!socket || !activeChat) return;
    socket.emit('message:react', { messageId: message._id, chatId: activeChat._id, emoji });
    setShowReactions(false);
  };

  const reactionGroups = (message.reactions || []).reduce((acc, r) => {
    acc[r.emoji] = (acc[r.emoji] || 0) + 1;
    return acc;
  }, {});

  if (message.isDeleted) {
    return (
      <div className={`msg-row ${isSent ? 'msg-sent' : 'msg-recv'}`}>
        <div className="msg-bubble msg-deleted">
          <span style={{ fontStyle: 'italic', opacity: 0.5 }}>This message was deleted</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`msg-row ${isSent ? 'msg-sent' : 'msg-recv'}`}>
      {!isSent && showAvatar && (
        <Avatar user={sender} size="sm" />
      )}

      <div className="msg-content-wrap" style={{ position: 'relative' }}>
        {!isSent && sender?.name && (
          <span className="msg-sender-name">{sender.name}</span>
        )}

        <div
          className={`msg-bubble ${isSent ? 'msg-bubble-sent' : 'msg-bubble-recv'} ${message.messageType === 'image' ? 'msg-bubble-image' : ''}`}
          onMouseEnter={() => setShowReactions(false)}
        >
          {message.replyTo && (
            <div className="msg-reply-preview">
              <span>{message.replyTo.message || 'Attachment'}</span>
            </div>
          )}

          {message.messageType === 'image' && message.fileUrl && (
            <div className="msg-image-container">
              <img 
                src={message.fileUrl.startsWith('http') ? message.fileUrl : `${import.meta.env.VITE_SOCKET_URL}${message.fileUrl}`} 
                alt="attachment" 
                className="msg-image" 
              />
              {!message.message && (
                <div className="msg-meta-overlay">
                  <span className="msg-time">{formatTime(message.createdAt)}</span>
                  {isSent && (
                    <span className={`msg-read-status ${message.readBy?.length > 0 ? 'msg-read-status-seen' : ''}`}>
                      {message.readBy?.length > 0 ? (
                        <svg width="16" height="11" viewBox="0 0 16 11" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
                          <path d="M4.5 9.5L1 6L2 5L4.5 7.5L10.5 1.5L11.5 2.5L4.5 9.5Z" fill="currentColor"/>
                          <path d="M8.5 9.5L5 6L6 5L8.5 7.5L14.5 1.5L15.5 2.5L8.5 9.5Z" fill="currentColor"/>
                        </svg>
                      ) : (
                        <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
                          <path d="M4.5 9.5L1 6L2 5L4.5 7.5L10.5 1.5L11.5 2.5L4.5 9.5Z" fill="currentColor"/>
                        </svg>
                      )}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {message.messageType === 'file' && message.fileUrl && (
            <a 
              href={message.fileUrl.startsWith('http') ? message.fileUrl : `${import.meta.env.VITE_SOCKET_URL}${message.fileUrl}`} 
              target="_blank" 
              rel="noreferrer" 
              className="msg-file-link"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"/><polyline points="13 2 13 9 20 9"/>
              </svg>
              <div className="flex flex-col min-w-0">
                <span className="truncate">{message.fileName || 'File'}</span>
                <span className="text-[10px] opacity-60">{(message.fileSize / 1024 / 1024).toFixed(2)} MB</span>
              </div>
            </a>
          )}

          <div className="msg-bubble-inner">
            {message.message && (
              <span className="msg-text">{message.message}</span>
            )}

            {(message.message || message.messageType !== 'image') && (
              <span className="msg-meta">
                <span className="msg-time">{formatTime(message.createdAt)}</span>
                {isSent && (
                  <span className={`msg-read-status ${message.readBy?.length > 0 ? 'msg-read-status-seen' : ''}`}>
                    {message.readBy?.length > 0 ? (
                      <svg width="16" height="11" viewBox="0 0 16 11" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
                        <path d="M4.5 9.5L1 6L2 5L4.5 7.5L10.5 1.5L11.5 2.5L4.5 9.5Z" fill="currentColor"/>
                        <path d="M8.5 9.5L5 6L6 5L8.5 7.5L14.5 1.5L15.5 2.5L8.5 9.5Z" fill="currentColor"/>
                      </svg>
                    ) : (
                      <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
                        <path d="M4.5 9.5L1 6L2 5L4.5 7.5L10.5 1.5L11.5 2.5L4.5 9.5Z" fill="currentColor"/>
                      </svg>
                    )}
                  </span>
                )}
              </span>
            )}
          </div>
        </div>

        {Object.keys(reactionGroups).length > 0 && (
          <div className={`msg-reactions ${isSent ? 'msg-reactions-sent' : ''}`}>
            {Object.entries(reactionGroups).map(([emoji, count]) => (
              <span key={emoji} className="reaction-chip" onClick={() => handleReact(emoji)}>
                {emoji} {count > 1 && <small>{count}</small>}
              </span>
            ))}
          </div>
        )}

        <div className="msg-actions-wrap">
          <button
            className="msg-action-btn"
            onClick={() => useChatStore.getState().setReplyingTo(message)}
            title="Reply"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="9 17 4 12 9 7"/><path d="M20 18v-2a4 4 0 00-4-4H4"/>
            </svg>
          </button>
          
          <button
            className="msg-action-btn"
            onClick={() => setShowReactions((v) => !v)}
            title="React"
          >
            😊
          </button>

          {isSent && (
            <button
              className="msg-action-btn"
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this message?')) {
                  const socket = getSocket();
                  if (socket) {
                    socket.emit('message:delete', { messageId: message._id, chatId: activeChat._id }, (ack) => {
                      if (ack?.status === 'error') {
                        toast.error(ack.message);
                      }
                    });
                  }
                }
              }}
              title="Delete"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          )}
        </div>

        {showReactions && (
          <div className={`reaction-picker ${isSent ? 'reaction-picker-sent' : ''}`}>
            {REACTIONS.map((e) => (
              <button key={e} className="reaction-option" onClick={() => handleReact(e)}>{e}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

MessageBubble.displayName = 'MessageBubble';
export default MessageBubble;
