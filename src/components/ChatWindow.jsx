import React, { useEffect, useRef, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import { useMessages } from '../hooks/useMessages';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import Avatar from './Avatar';
import { format, isToday, isYesterday, parseISO } from 'date-fns';

import { getSocket } from '../api/socket';
import { messageApi } from '../api';

const DateSeparator = ({ date }) => {
  let label;
  try {
    const d = typeof date === 'string' ? parseISO(date) : new Date(date);
    if (isToday(d)) label = 'Today';
    else if (isYesterday(d)) label = 'Yesterday';
    else label = format(d, 'MMMM d, yyyy');
  } catch { label = ''; }
  return (
    <div className="date-separator">
      <span className="date-separator-label">{label}</span>
    </div>
  );
};

const ChatWindow = () => {
  const { activeChat, isOnline, typingUsers } = useChatStore();
  const { user } = useAuthStore();
  const { messages, loading, loadingMore, loadMore, pagination } = useMessages(activeChat?._id);
  const bottomRef = useRef(null);
  const { ref: topRef, inView } = useInView({ threshold: 0 });
  const [showMenu, setShowMenu] = React.useState(false);
  const [showSearch, setShowSearch] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  // Mark as read when active chat changes or new messages arrive
  useEffect(() => {
    if (!activeChat || !messages.length) return;

    const unreadMessages = messages.filter(
      (m) => m.senderId?._id !== user?._id && m.senderId !== user?._id &&
        !m.readBy?.some((r) => r.userId === user?._id)
    );

    if (unreadMessages.length > 0) {
      const socket = getSocket();
      if (socket?.connected) {
        socket.emit('messages:read', { chatId: activeChat._id });
      }
      messageApi.markAsRead(activeChat._id).catch(() => { });
    }
  }, [activeChat?._id, messages.length, user?._id]);

  useEffect(() => {
    if (bottomRef.current && !loadingMore) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, loadingMore]);
  useEffect(() => {
    if (inView && pagination.hasMore && !loadingMore && !loading) {
      loadMore();
    }
  }, [inView, pagination.hasMore, loadingMore, loading, loadMore]);

  if (!activeChat) {
    return (
      <div className="chat-window-empty">
        <div className="chat-window-empty-content animate-scale-in">
          <div className="chat-window-empty-icon">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
          </div>
          <h2>Welcome to NexChat</h2>
          <p>Select a conversation or search for someone to start messaging</p>
        </div>
      </div>
    );
  }

  const otherUser = !activeChat.isGroup
    ? activeChat.participants?.find((p) => p._id !== user?._id)
    : null;

  const chatName = activeChat.isGroup ? activeChat.groupName : otherUser?.name;
  const online = !activeChat.isGroup && otherUser && isOnline(otherUser._id);
  const typingInfo = typingUsers[activeChat._id];

  const getGroupMembers = () => {
    if (!activeChat.participants) return '';
    return activeChat.participants
      .map((p) => (p._id === user?._id ? 'You' : p.name))
      .join(', ');
  };

  const filteredMessages = searchQuery.trim()
    ? messages.filter(m => m.message?.toLowerCase().includes(searchQuery.toLowerCase()) || m.fileName?.toLowerCase().includes(searchQuery.toLowerCase()))
    : messages;

  const groupedMessages = filteredMessages.reduce((groups, msg) => {
    const dateKey = format(
      typeof msg.createdAt === 'string' ? parseISO(msg.createdAt) : new Date(msg.createdAt),
      'yyyy-MM-dd'
    );
    if (!groups[dateKey]) groups[dateKey] = [];
    groups[dateKey].push(msg);
    return groups;
  }, {});

  const handleClearChat = async () => {
    if (!window.confirm('Are you sure you want to clear all messages in this chat?')) return;
    try {
      await messageApi.clearChat(activeChat._id);
      useMessageStore.getState().clearChat(activeChat._id);
      setShowMenu(false);
    } catch {
      toast.error('Failed to clear chat.');
    }
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="flex items-center gap-3">
          <Avatar
            user={activeChat.isGroup ? { name: activeChat.groupName } : otherUser}
            size="md"
            showStatus={!activeChat.isGroup}
            isOnline={online}
          />
          <div>
            <h2 className="chat-header-name">{chatName}</h2>
            <p className="chat-header-status">
              {typingInfo ? (
                <span className="typing-status">typing...</span>
              ) : activeChat.isGroup ? (
                <span className="truncate block max-w-[200px] md:max-w-[400px]" title={getGroupMembers()}>{getGroupMembers()}</span>
              ) : online ? (
                'Online'
              ) : otherUser?.lastSeen ? (
                `Last seen ${format(new Date(otherUser.lastSeen), 'HH:mm')}`
              ) : (
                'Offline'
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 relative">
          <button 
            className={`btn-icon ${showSearch ? 'btn-icon-active' : ''}`}
            title="Search in conversation"
            onClick={() => {
              setShowSearch(!showSearch);
              if (showSearch) setSearchQuery('');
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>

          <button
            className={`btn-icon ${showMenu ? 'btn-icon-active' : ''}`}
            onClick={() => setShowMenu(!showMenu)}
            title="More options"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="5" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="12" cy="19" r="1" />
            </svg>
          </button>

          {showMenu && (
            <div className="chat-options-menu animate-scale-in">
              <button className="chat-option-item text-danger" onClick={handleClearChat}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
                </svg>
                Clear chat
              </button>
              <button className="chat-option-item" onClick={() => setShowMenu(false)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18.36 6.64a9 9 0 11-12.73 0" /><line x1="12" y1="2" x2="12" y2="12" />
                </svg>
                Delete chat
              </button>
            </div>
          )}
        </div>
      </div>

      {showSearch && (
        <div style={{ padding: '8px 16px', background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}>
          <div className="search-input-wrap">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search messages..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            {searchQuery && (
              <button className="btn-icon" onClick={() => setSearchQuery('')} style={{ width: 24, height: 24 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="divider" />
      <div className="messages-area">
        <div ref={topRef} style={{ height: 1 }} />

        {loadingMore && (
          <div className="messages-load-more">
            <span className="spinner" />
          </div>
        )}

        {loading && (
          <div className="messages-loading">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`msg-skeleton ${i % 2 === 0 ? 'msg-skeleton-recv' : 'msg-skeleton-sent'}`}>
                <div className="skeleton" style={{ width: i % 2 === 0 ? 32 : 0, height: 32, borderRadius: '50%' }} />
                <div className="skeleton" style={{ width: `${40 + Math.random() * 30}%`, height: 48, borderRadius: 12 }} />
              </div>
            ))}
          </div>
        )}

        {!loading && Object.entries(groupedMessages).map(([dateKey, msgs]) => (
          <React.Fragment key={dateKey}>
            <DateSeparator date={dateKey} />
            {msgs.map((msg, idx) => (
              <MessageBubble
                key={msg._id}
                message={msg}
                showAvatar={idx === 0 || msgs[idx - 1]?.senderId?._id !== msg.senderId?._id}
              />
            ))}
          </React.Fragment>
        ))}

        {typingInfo && <TypingIndicator name={typingInfo.name} />}

        <div ref={bottomRef} />
      </div>

      <div className="divider" />
      <MessageInput chatId={activeChat._id} />
    </div>
  );
};

export default ChatWindow;
