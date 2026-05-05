import React, { useState, useRef } from 'react';
import { useAuthStore } from '../store/authStore';
import { userApi, messageApi } from '../api';
import toast from 'react-hot-toast';
import Avatar from './Avatar';

const ProfileModal = ({ isOpen, onClose }) => {
  const { user, updateUser } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      return toast.error('Image too large. Max 5MB.');
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await messageApi.uploadFile(formData);
      const { fileUrl } = res.data.data;
      
      const updateRes = await userApi.updateProfile({ avatar: fileUrl });
      updateUser(updateRes.data.data.user);
      toast.success('Profile picture updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile picture.');
      console.error(err);
    } finally {
      setUploading(false);
      e.target.value = ''; // Reset input
    }
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!name.trim() || name.trim() === user?.name) return;

    setSaving(true);
    try {
      const res = await userApi.updateProfile({ name: name.trim() });
      updateUser(res.data.data.user);
      toast.success('Username updated!');
    } catch (err) {
      toast.error('Failed to update username.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card" style={{ maxWidth: '400px' }}>
        <div className="modal-header">
          <h3>Profile Settings</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', paddingTop: '20px' }}>
          
          {/* Avatar Upload */}
          <div className="relative cursor-pointer" style={{ display: 'inline-block' }} onClick={() => fileInputRef.current?.click()} title="Change Profile Picture">
            <Avatar user={user} size="xxl" />
            <div style={{ position: 'absolute', bottom: '0px', right: '0px', background: 'var(--color-primary)', borderRadius: '50%', padding: '8px', color: '#fff', border: '3px solid var(--color-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-md)' }}>
              {uploading ? (
                <span className="spinner" style={{ width: 16, height: 16, display: 'block' }} />
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              )}
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} style={{ display: 'none' }} accept="image/*" />
          </div>

          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
            Click the image to change your profile picture
          </p>

          {/* Name Update Form */}
          <form onSubmit={handleSaveName} style={{ width: '100%' }}>
            <div className="form-group">
              <label>Your Name</label>
              <input 
                type="text" 
                className="modal-input" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="Enter your name"
                required
              />
            </div>
          </form>
          
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button 
            type="button" 
            className="btn-primary" 
            onClick={handleSaveName}
            disabled={saving || name.trim() === user?.name}
          >
            {saving ? 'Saving...' : 'Save Name'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
