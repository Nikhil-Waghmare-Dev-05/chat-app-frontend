import { create } from 'zustand';

/**
 * Chat store — manages chat list, active chat, and online users.
 */
export const useChatStore = create((set, get) => ({
  chats: [],
  activeChat: null,
  onlineUsers: [],
  typingUsers: {}, // { chatId: { userId, name } }
  replyingTo: null, // Message object

  setChats: (chats) => set({ chats }),

  setReplyingTo: (message) => set({ replyingTo: message }),

  addOrUpdateChat: (chat) =>
    set((state) => {
      const exists = state.chats.find((c) => c._id === chat._id);
      if (exists) {
        return { chats: state.chats.map((c) => (c._id === chat._id ? { ...c, ...chat } : c)) };
      }
      return { chats: [chat, ...state.chats] };
    }),

  setActiveChat: (chat) => set({ activeChat: chat }),

  setOnlineUsers: (userIds) => set({ onlineUsers: userIds }),

  isOnline: (userId) => get().onlineUsers.includes(userId?.toString()),

  setTyping: (chatId, userId, name) =>
    set((state) => ({
      typingUsers: { ...state.typingUsers, [chatId]: { userId, name } },
    })),

  clearTyping: (chatId) =>
    set((state) => {
      const updated = { ...state.typingUsers };
      delete updated[chatId];
      return { typingUsers: updated };
    }),

  updateLastMessage: (chatId, message) =>
    set((state) => ({
      chats: state.chats.map((c) =>
        c._id === chatId ? { ...c, lastMessage: message, lastActivity: message.createdAt } : c
      ),
    })),
}));
