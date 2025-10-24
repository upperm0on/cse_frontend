import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Settings, Shield, ChevronDown } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const UserMenu = () => {
  const { user, logout, permissions } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  if (!user) {
    return (
      <div className="user-menu">
        <div className="user-menu-trigger">
          <User size={20} />
          <span>Guest</span>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  return (
    <div className="user-menu" ref={menuRef}>
      <button
        className="user-menu-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <div className="user-avatar">
          <User size={18} />
        </div>
        <div className="user-info">
          <span className="user-name">{user.name}</span>
          <span className="user-role">{user.role || 'User'}</span>
        </div>
        <ChevronDown size={16} className={`chevron ${isOpen ? 'open' : ''}`} />
      </button>

      {isOpen && (
        <div className="user-menu-dropdown">
          <div className="user-menu-header">
            <div className="user-avatar-large">
              <User size={24} />
            </div>
            <div className="user-details">
              <h4>{user.name}</h4>
              <p>{user.role || 'User'}</p>
              <p className="user-department">{user.department || 'General'}</p>
            </div>
          </div>

          <div className="user-menu-divider"></div>

          <div className="user-menu-section">
            <h5>Permissions</h5>
            <div className="permissions-grid">
              <div className="permission-item">
                <Shield size={14} />
                <span>View: {permissions.canViewContainers ? '✓' : '✗'}</span>
              </div>
              <div className="permission-item">
                <Shield size={14} />
                <span>Edit: {permissions.canEditContainers ? '✓' : '✗'}</span>
              </div>
              <div className="permission-item">
                <Shield size={14} />
                <span>Delete: {permissions.canDeleteContainers ? '✓' : '✗'}</span>
              </div>
            </div>
          </div>

          <div className="user-menu-divider"></div>

          <div className="user-menu-actions">
            <button className="user-menu-action" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
