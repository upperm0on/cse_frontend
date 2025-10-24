import React, { useState } from 'react';
import { Moon, Sun, Palette, User } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import UserMenu from '../ui/UserMenu';
import LoginModal from '../ui/LoginModal';

const Navigation = () => {
  const { theme, isDark, toggleDarkMode, changeTheme } = useTheme();
  const { user } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);

  const themeOptions = [
    { key: 'light', name: 'Light', icon: <Sun size={16} /> },
    { key: 'brown', name: 'Brown', icon: <Palette size={16} /> },
    { key: 'yellow', name: 'Yellow', icon: <Sun size={16} /> },
    { key: 'dark', name: 'Dark', icon: <Moon size={16} /> },
    { key: 'dark-brown', name: 'Dark Brown', icon: <Palette size={16} /> },
    { key: 'dark-yellow', name: 'Dark Yellow', icon: <Moon size={16} /> },
  ];

  return (
    <>
      <nav className="top-nav">
        <div className="top-nav-content">
          {/* User Section */}
          <div className="user-section">
            {user ? (
              <UserMenu />
            ) : (
              <Button
                onClick={() => setShowLoginModal(true)}
                size="sm"
                variant="outline"
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  padding: '0.5rem 1rem'
                }}
              >
                <User size={16} />
                Login
              </Button>
            )}
          </div>

          {/* Theme Controls */}
          <div className="theme-controls">
            <div className="theme-toggle">
              <Button
                onClick={toggleDarkMode}
                size="sm"
                variant="outline"
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem',
                  padding: '0.5rem 1rem'
                }}
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
                {isDark ? 'Light' : 'Dark'}
              </Button>
            </div>
            
            <div className="theme-selector">
              <select
                value={theme}
                onChange={(e) => changeTheme(e.target.value)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--glass-bg)',
                  color: 'var(--text-primary)',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                {themeOptions.map((option) => (
                  <option key={option.key} value={option.key}>
                    {option.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </nav>

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </>
  );
};

export default Navigation;