import { useState, useCallback, useRef } from 'react';
import { getSocket } from '../api/socket';
import { messageApi } from '../api';
import { useMessageStore } from '../store/messageStore';
import { useChatStore } from '../store/chatStore';
import toast from 'react-hot-toast';

/**
 * Handles sending messages and debounced typing events.
 */
export const useChat = (chatId) => {
  const [sending, setSending] = useState(false);
  const { appendMessage } = useMessageStore();
  const { updateLastMessage } = useChatStore();
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const sendMessage = useCallback(async ({ message, messageType = 'text', fileUrl, fileName, fileSize, replyTo }) => {
    if (!chatId || (!message?.trim() && !fileUrl)) return;

    const socket = getSocket();
    setSending(true);

    try {
      if (socket?.connected) {
        // Optimistic emit via socket
        socket.emit('message:send', { chatId, message: message?.trim(), messageType, fileUrl, fileName, fileSize, replyTo },
          (ack) => {
            if (ack?.status === 'error') toast.error(ack.message);
          }
        );
      } else {
        // Fallback to HTTP
        const res = await messageApi.sendMessage({ chatId, message: message?.trim(), messageType, fileUrl, fileName, fileSize, replyTo });
        const newMsg = res.data.data.message;
        appendMessage(chatId, newMsg);
        updateLastMessage(chatId, newMsg);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  }, [chatId, appendMessage, updateLastMessage]);

  const emitTyping = useCallback(() => {
    const socket = getSocket();
    if (!socket || !chatId) return;

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit('typing:start', { chatId });
    }

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socket.emit('typing:stop', { chatId });
    }, 5000);
  }, [chatId]);

  const stopTyping = useCallback(() => {
    clearTimeout(typingTimeoutRef.current);
    if (isTypingRef.current) {
      isTypingRef.current = false;
      getSocket()?.emit('typing:stop', { chatId });
    }
  }, [chatId]);

  return { sendMessage, sending, emitTyping, stopTyping };
};
