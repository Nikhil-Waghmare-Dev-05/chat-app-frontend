import React from 'react';

const Avatar = React.memo(({ user, size = 'md', showStatus = false, isOnline = false }) => {
  const sizeClass = `avatar avatar-${size}`;
  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const colors = ['#7c3aed','#06b6d4','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899'];
  const colorIndex = user?.name
    ? user.name.charCodeAt(0) % colors.length
    : 0;

  return (
    <div className="relative" style={{ display: 'inline-flex' }}>
      <div
        className={sizeClass}
        style={{ background: colors[colorIndex] }}
        title={user?.name}
      >
        {user?.avatar
          ? <img 
              src={user.avatar.startsWith('http') ? user.avatar : `${import.meta.env.VITE_SOCKET_URL}${user.avatar}`} 
              alt={user.name} 
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} 
            />
          : initials
        }
      </div>
      {showStatus && (
        <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
      )}
    </div>
  );
});

Avatar.displayName = 'Avatar';
export default Avatar;
