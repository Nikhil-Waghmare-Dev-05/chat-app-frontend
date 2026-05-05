import React from 'react';
import ChatSidebar from '../components/ChatSidebar';
import ChatWindow from '../components/ChatWindow';
import { useSocket } from '../hooks/useSocket';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api';
import { disconnectSocket } from '../api/socket';
import toast from 'react-hot-toast';

const ChatPage = () => {
  useSocket(); // Initialize socket connection and global listeners
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  return (
    <div className="chat-layout">
      <ChatSidebar />
      <div className="chat-main">
        <ChatWindow />
      </div>
    </div>
  );
};

export default ChatPage;
