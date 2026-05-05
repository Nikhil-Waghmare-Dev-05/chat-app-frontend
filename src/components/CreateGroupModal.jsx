import React, { useState, useEffect } from 'react';
import { userApi, chatApi } from '../api';
import Avatar from './Avatar';
import toast from 'react-hot-toast';
import { useChatStore } from '../store/chatStore';

const CreateGroupModal = ({ isOpen, onClose }) => {
  const [groupName, setGroupName] = useState('');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const { chats, setChats, setActiveChat } = useChatStore();

  useEffect(() => {
    if (!isOpen) {
      setGroupName('');
      setSearch('');
      setSearchResults([]);
      setSelectedUsers([]);
      return;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!search.trim()) {
      setSearchResults([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await userApi.search(search);
        setSearchResults(res.data.data.users);
      } catch (err) {
        /* silent */
      }
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const toggleUser = (user) => {
    if (selectedUsers.some(u => u._id === user._id)) {
      setSelectedUsers(selectedUsers.filter(u => u._id !== user._id));
    } else {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  const handleCreate = async () => {
    if (!groupName.trim()) return toast.error('Please enter a group name.');
    if (selectedUsers.length < 2) return toast.error('Please select at least 2 other participants.');

    setLoading(true);
    try {
      const res = await chatApi.createGroup({
        groupName: groupName.trim(),
        participants: selectedUsers.map(u => u._id)
      });
      const newChat = res.data.data.chat;
      setChats([newChat, ...chats]);
      setActiveChat(newChat);
      toast.success('Group created!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create group.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Create New Group</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>Group Name</label>
            <input
              type="text"
              placeholder="Enter group name..."
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="modal-input"
            />
          </div>

          <div className="form-group">
            <label>Add Participants</label>
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="modal-input"
            />
          </div>

          {/* Selected Users Chips */}
          {selectedUsers.length > 0 && (
            <div className="selected-chips">
              {selectedUsers.map(u => (
                <div key={u._id} className="user-chip">
                  <span>{u.name}</span>
                  <button onClick={() => toggleUser(u)}>×</button>
                </div>
              ))}
            </div>
          )}

          <div className="search-results-mini">
            {searchResults.map(u => (
              <div
                key={u._id}
                className={`search-result-item ${selectedUsers.some(su => su._id === u._id) ? 'selected' : ''}`}
                onClick={() => toggleUser(u)}
              >
                <Avatar user={u} size="sm" />
                <div className="user-info">
                  <p className="name">{u.name}</p>
                  <p className="email">{u.email}</p>
                </div>
                <div className="checkbox">
                   {selectedUsers.some(su => su._id === u._id) && '✓'}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary"
            onClick={handleCreate}
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Group'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateGroupModal;
