import React, { useState, useEffect, useCallback } from 'react';
import { format, isToday, isYesterday, parseISO } from 'date-fns';
import Avatar from './Avatar';
import CreateGroupModal from './CreateGroupModal';
import ProfileModal from './ProfileModal';
import { useChatStore } from '../store/chatStore';
import { useAuthStore } from '../store/authStore';
import { chatApi, userApi, authApi } from '../api';
import { disconnectSocket } from '../api/socket';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const formatPreviewTime = (ts) => {
  if (!ts) return '';
  try {
    const d = typeof ts === 'string' ? parseISO(ts) : new Date(ts);
    if (isToday(d)) return format(d, 'HH:mm');
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'dd/MM/yy');
  } catch { return ''; }
};

const ChatSidebar = () => {
  const { chats, setChats, activeChat, setActiveChat, isOnline, typingUsers } = useChatStore();
  const { user, clearAuth } = useAuthStore();
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loadingChats, setLoadingChats] = useState(true);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch { /* silent */ }
    disconnectSocket();
    clearAuth();
    toast.success('Signed out successfully.');
    navigate('/login');
  };

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const res = await chatApi.getChats();
        setChats(res.data.data.chats);
      } catch { toast.error('Failed to load chats.'); }
      finally { setLoadingChats(false); }
    };
    fetchChats();
  }, [setChats]);

  useEffect(() => {
    if (!search.trim()) { setSearchResults([]); return; }
    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await userApi.search(search);
        setSearchResults(res.data.data.users);
      } catch { /* silent */ }
      finally { setSearching(false); }
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const openChatWithUser = useCallback(async (targetUser) => {
    try {
      const res = await chatApi.accessOrCreate(targetUser._id);
      const chat = res.data.data.chat;
      setChats([chat, ...chats.filter((c) => c._id !== chat._id)]);
      setActiveChat(chat);
      setSearch('');
      setSearchResults([]);
    } catch { toast.error('Could not open chat.'); }
  }, [chats, setChats, setActiveChat]);

  const getOtherUser = (chat) => {
    if (chat.isGroup) return null;
    return chat.participants?.find((p) => p._id !== user?._id);
  };

  const getChatName = (chat) => {
    if (chat.isGroup) return chat.groupName || 'Group';
    return getOtherUser(chat)?.name || 'Unknown';
  };

  const getLastMessagePreview = (chat) => {
    const lm = chat.lastMessage;
    if (!lm) return 'No messages yet';
    if (lm.isDeleted) return '🚫 Message deleted';
    if (lm.messageType === 'image') return '📷 Image';
    if (lm.messageType === 'file') return `📎 ${lm.fileName || 'File'}`;
    return lm.message || '';
  };

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div 
          className="flex items-center gap-3 cursor-pointer hover:bg-[rgba(255,255,255,0.05)] p-2 -ml-2 rounded-md transition-colors" 
          onClick={() => setIsProfileModalOpen(true)}
          title="View Profile Settings"
        >
          <div className="relative">
            <Avatar user={user} size="md" showStatus isOnline />
          </div>
          <div className="min-w-0">
            <p className="font-semibold truncate" style={{ fontSize: '0.9375rem' }}>{user?.name}</p>
            <p className="text-xs text-muted">Online</p>
          </div>
        </div>
        <div className="sidebar-header-actions">
          <button className="btn-icon" title="New Group" onClick={() => setIsGroupModalOpen(true)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
              <line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
            </svg>
          </button>
        </div>
      </div>

      <CreateGroupModal
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      {/* Search */}
      <div className="sidebar-search">
        <div className="search-input-wrap">
          <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search people or chats…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => { setSearch(''); setSearchResults([]); }}>×</button>
          )}
        </div>
      </div>

      <div className="divider" />

      {/* Search Results */}
      {search.trim() && (
        <div className="sidebar-section">
          <p className="sidebar-section-label">People</p>
          {searching && <div className="sidebar-loading"><span className="spinner" /></div>}
          {!searching && searchResults.length === 0 && (
            <p className="sidebar-empty-small">No users found</p>
          )}
          {searchResults.map((u) => (
            <button key={u._id} className="chat-item" onClick={() => openChatWithUser(u)}>
              <Avatar user={u} size="md" showStatus isOnline={isOnline(u._id)} />
              <div className="chat-item-body min-w-0">
                <span className="chat-item-name truncate">{u.name}</span>
                <span className="chat-item-preview truncate">{u.email}</span>
              </div>
            </button>
          ))}
          <div className="divider" style={{ margin: '8px 0' }} />
          <p className="sidebar-section-label">Chats</p>
        </div>
      )}

      {/* Chat List */}
      <div className="chat-list">
        {loadingChats && (
          <div className="sidebar-loading"><span className="spinner" /></div>
        )}
        {!loadingChats && chats.length === 0 && (
          <div className="sidebar-empty">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            <p>Search for people to start chatting</p>
          </div>
        )}
        {chats.map((chat) => {
          const other = getOtherUser(chat);
          const isActive = activeChat?._id === chat._id;
          const online = !chat.isGroup && other && isOnline(other._id);
          return (
            <button
              key={chat._id}
              className={`chat-item ${isActive ? 'chat-item-active' : ''}`}
              onClick={() => setActiveChat(chat)}
            >
              <Avatar user={chat.isGroup ? { name: chat.groupName } : other} size="md" showStatus={!chat.isGroup} isOnline={online} />
              <div className="chat-item-body min-w-0">
                <div className="flex justify-between items-center gap-2">
                  <span className="chat-item-name truncate">{getChatName(chat)}</span>
                  <span className="chat-item-time">{formatPreviewTime(chat.lastActivity)}</span>
                </div>
                {typingUsers[chat._id] ? (
                  <span className="chat-item-preview typing-status">typing...</span>
                ) : (
                  <span className="chat-item-preview truncate">{getLastMessagePreview(chat)}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Logout Button */}
      <div className="sidebar-footer">
        <button className="logout-btn-sidebar" onClick={handleLogout} title="Sign out">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default ChatSidebar;
