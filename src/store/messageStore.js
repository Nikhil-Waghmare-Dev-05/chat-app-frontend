import { create } from 'zustand';

/**
 * Message store — manages paginated messages per chat.
 */
export const useMessageStore = create((set, get) => ({
  messagesByChat: {}, // { chatId: Message[] }
  paginationByChat: {}, // { chatId: { page, hasMore, total } }
  loading: false,

  setMessages: (chatId, messages, pagination) =>
    set((state) => ({
      messagesByChat: { ...state.messagesByChat, [chatId]: messages },
      paginationByChat: { ...state.paginationByChat, [chatId]: pagination },
    })),

  prependMessages: (chatId, messages, pagination) =>
    set((state) => {
      const existing = state.messagesByChat[chatId] || [];
      return {
        messagesByChat: { ...state.messagesByChat, [chatId]: [...messages, ...existing] },
        paginationByChat: { ...state.paginationByChat, [chatId]: pagination },
      };
    }),

  appendMessage: (chatId, message) =>
    set((state) => {
      const existing = state.messagesByChat[chatId] || [];
      // Avoid duplicates
      if (existing.find((m) => m._id === message._id)) return {};
      return {
        messagesByChat: { ...state.messagesByChat, [chatId]: [...existing, message] },
      };
    }),

  updateMessage: (chatId, messageId, updates) =>
    set((state) => ({
      messagesByChat: {
        ...state.messagesByChat,
        [chatId]: (state.messagesByChat[chatId] || []).map((m) =>
          m._id === messageId ? { ...m, ...updates } : m
        ),
      },
    })),

  markChatAsRead: (chatId, userId) =>
    set((state) => ({
      messagesByChat: {
        ...state.messagesByChat,
        [chatId]: (state.messagesByChat[chatId] || []).map((m) => {
          if (m.senderId?._id === userId || m.senderId === userId) return m;
          if (m.readBy?.some((r) => r.userId === userId)) return m;
          return { ...m, readBy: [...(m.readBy || []), { userId, readAt: new Date() }] };
        }),
      },
    })),

  getMessages: (chatId) => get().messagesByChat[chatId] || [],

  getPagination: (chatId) =>
    get().paginationByChat[chatId] || { page: 0, hasMore: true, total: 0 },

  setLoading: (loading) => set({ loading }),

  clearChat: (chatId) =>
    set((state) => {
      const msgs = { ...state.messagesByChat };
      const pages = { ...state.paginationByChat };
      delete msgs[chatId];
      delete pages[chatId];
      return { messagesByChat: msgs, paginationByChat: pages };
    }),
}));
