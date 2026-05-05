import React, { useState, useRef, useEffect } from 'react';
import EmojiPicker from 'emoji-picker-react';
import { useChat } from '../hooks/useChat';
import { useChatStore } from '../store/chatStore';
import { messageApi } from '../api';
import toast from 'react-hot-toast';

const MessageInput = ({ chatId }) => {
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { sendMessage, sending, emitTyping, stopTyping } = useChat(chatId);
  const { replyingTo, setReplyingTo } = useChatStore();
  const textareaRef = useRef(null);
  const emojiRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 120) + 'px';
  }, [text]);

  // Close emoji picker on outside click
  useEffect(() => {
    const handler = (e) => {
      if (emojiRef.current && !emojiRef.current.contains(e.target)) {
        setShowEmoji(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSend = async () => {
    if (!text.trim()) return;
    stopTyping();
    
    await sendMessage({ 
      message: text.trim(),
      replyTo: replyingTo?._id 
    });
    
    setText('');
    setReplyingTo(null);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    emitTyping();
  };

  const onEmojiClick = (emojiData) => {
    setText((prev) => prev + emojiData.emoji);
    textareaRef.current?.focus();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      return toast.error('File too large. Max 10MB.');
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await messageApi.uploadFile(formData);
      const { fileUrl, fileName, fileSize, mimetype } = res.data.data;
      
      const messageType = mimetype.startsWith('image/') ? 'image' : 'file';
      
      await sendMessage({
        message: '',
        messageType,
        fileUrl,
        fileName,
        fileSize,
        replyTo: replyingTo?._id
      });
      
      setReplyingTo(null);
    } catch (err) {
      toast.error('Failed to upload file.');
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset input
    }
  };

  return (
    <div className="msg-input-container">
      {replyingTo && (
        <div className="reply-preview animate-slide-up">
          <div className="reply-preview-content">
            <span className="reply-preview-name">{replyingTo.senderId?.name || 'User'}</span>
            <span className="reply-preview-text truncate">{replyingTo.message || 'File'}</span>
          </div>
          <button className="reply-preview-close" onClick={() => setReplyingTo(null)}>×</button>
        </div>
      )}

      {showEmoji && (
        <div ref={emojiRef} className="emoji-picker-wrapper">
          <EmojiPicker
            onEmojiClick={onEmojiClick}
            theme="dark"
            width={320}
            height={380}
            searchDisabled={false}
            skinTonesDisabled
            previewConfig={{ showPreview: false }}
          />
        </div>
      )}

      <div className="msg-input-bar">
        <button
          className="btn-icon msg-input-action"
          onClick={() => setShowEmoji((v) => !v)}
          title="Emoji"
          type="button"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>
          </svg>
        </button>

        <button
          className="btn-icon msg-input-action"
          onClick={() => fileInputRef.current?.click()}
          title="Attach file"
          type="button"
          disabled={uploading}
        >
          {uploading ? (
            <span className="spinner" style={{ width: 16, height: 16 }} />
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
            </svg>
          )}
        </button>

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        <textarea
          ref={textareaRef}
          className="msg-textarea"
          placeholder="Type a message… (Enter to send, Shift+Enter for newline)"
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={sending}
        />

        <button
          className={`btn-send ${text.trim() ? 'btn-send-active' : ''}`}
          onClick={handleSend}
          disabled={!text.trim() || sending}
          title="Send"
          type="button"
        >
          {sending
            ? <span className="spinner" style={{ width: 16, height: 16 }} />
            : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            )
          }
        </button>
      </div>
    </div>
  );
};

export default MessageInput;
