import { useState, useEffect, useCallback } from 'react';
import { messageApi } from '../api';
import { useMessageStore } from '../store/messageStore';
import toast from 'react-hot-toast';

/**
 * Handles paginated message loading with infinite scroll support.
 */
export const useMessages = (chatId) => {
  const [loadingMore, setLoadingMore] = useState(false);
  const { setMessages, prependMessages, getMessages, getPagination, setLoading, loading } = useMessageStore();

  const fetchMessages = useCallback(async (page = 1) => {
    if (!chatId) return;
    page === 1 ? setLoading(true) : setLoadingMore(true);

    try {
      const res = await messageApi.getMessages(chatId, page, 30);
      const { messages } = res.data.data;
      const { pagination } = res.data;

      if (page === 1) {
        setMessages(chatId, messages, pagination);
      } else {
        prependMessages(chatId, messages, pagination);
      }
    } catch (err) {
      toast.error('Failed to load messages.');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [chatId, setMessages, prependMessages, setLoading]);

  useEffect(() => {
    if (chatId) fetchMessages(1);
  }, [chatId]);

  const loadMore = useCallback(() => {
    const pagination = getPagination(chatId);
    if (!pagination.hasMore || loadingMore) return;
    fetchMessages(pagination.page + 1);
  }, [chatId, getPagination, loadingMore, fetchMessages]);

  return {
    messages: getMessages(chatId),
    pagination: getPagination(chatId),
    loading,
    loadingMore,
    loadMore,
    refetch: () => fetchMessages(1),
  };
};
