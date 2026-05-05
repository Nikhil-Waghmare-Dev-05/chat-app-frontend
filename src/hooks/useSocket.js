import { useEffect, useRef, useCallback } from 'react';
import { connectSocket, disconnectSocket, getSocket } from '../api/socket';
import { useChatStore } from '../store/chatStore';
import { useMessageStore } from '../store/messageStore';
import { useAuthStore } from '../store/authStore';

/**
 * Manages socket lifecycle and registers all global event listeners.
 * Should be mounted once at app level after authentication.
 */
export const useSocket = () => {
  const { user } = useAuthStore();
  const { setOnlineUsers, setTyping, clearTyping, addOrUpdateChat, updateLastMessage, activeChat } = useChatStore();
  const { appendMessage, updateMessage } = useMessageStore();
  const socketRef = useRef(null);

  const handleOnlineUsers  = useCallback((ids) => setOnlineUsers(ids), [setOnlineUsers]);
  const handleUserOffline  = useCallback(({ userId, lastSeen }) => {
    // handled via online list update
  }, []);

  const handleMessageReceive = useCallback((message) => {
    appendMessage(message.chatId, message);
    updateLastMessage(message.chatId, message);
  }, [appendMessage, updateLastMessage]);

  const handleTypingStart = useCallback(({ chatId, userId, name }) => {
    if (userId !== user?._id) setTyping(chatId, userId, name);
  }, [setTyping, user]);

  const handleTypingStop = useCallback(({ chatId }) => {
    clearTyping(chatId);
  }, [clearTyping]);

  const handleReactionUpdate = useCallback((message) => {
    updateMessage(message.chatId, message._id, { reactions: message.reactions });
  }, [updateMessage]);

  const handleMessagesRead = useCallback(({ chatId, userId }) => {
    useMessageStore.getState().markChatAsRead(chatId, userId);
  }, []);

  useEffect(() => {
    if (!user) return;

    const socket = connectSocket();
    socketRef.current = socket;

    socket.on('users:online',              handleOnlineUsers);
    socket.on('user:offline',              handleUserOffline);
    socket.on('message:receive',           handleMessageReceive);
    socket.on('message:deleted',           ({ messageId, chatId }) => updateMessage(chatId, messageId, { isDeleted: true }));
    socket.on('typing:start',              handleTypingStart);
    socket.on('typing:stop',               handleTypingStop);
    socket.on('message:reaction_updated',  handleReactionUpdate);
    socket.on('messages:read',             handleMessagesRead);

    return () => {
      socket.off('users:online',             handleOnlineUsers);
      socket.off('user:offline',             handleUserOffline);
      socket.off('message:receive',          handleMessageReceive);
      socket.off('message:deleted');
      socket.off('typing:start',             handleTypingStart);
      socket.off('typing:stop',              handleTypingStop);
      socket.off('message:reaction_updated', handleReactionUpdate);
      socket.off('messages:read',             handleMessagesRead);
    };
  }, [user, handleOnlineUsers, handleUserOffline, handleMessageReceive, handleTypingStart, handleTypingStop, handleReactionUpdate, handleMessagesRead]);

  // Join/leave chat rooms when active chat changes
  useEffect(() => {
    const socket = getSocket();
    if (!socket || !activeChat) return;
    socket.emit('chat:join', activeChat._id);
    return () => socket.emit('chat:leave', activeChat._id);
  }, [activeChat]);

  return socketRef.current;
};
