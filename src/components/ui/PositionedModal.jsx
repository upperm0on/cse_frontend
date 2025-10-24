import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

const PositionedModal = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  className = '',
  triggerRef, // Reference to the button that triggered the modal
}) => {
  const modalRef = useRef(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  // Calculate position relative to trigger button
  useEffect(() => {
    if (isOpen) {
      
      // If no triggerRef, center the modal
      if (!triggerRef?.current) {
        const modalWidth = size === 'sm' ? 320 : size === 'md' ? 400 : 500;
        const modalHeight = size === 'sm' ? 200 : size === 'md' ? 300 : 400;
        const left = (window.innerWidth - modalWidth) / 2;
        const top = (window.innerHeight - modalHeight) / 2;
        setPosition({ top, left });
        return;
      }

      const triggerRect = triggerRef.current.getBoundingClientRect();
      
      const modalWidth = size === 'sm' ? 300 : size === 'md' ? 350 : 400;
      const modalHeight = size === 'sm' ? 200 : size === 'md' ? 250 : 300;
      
      
      // Position modal relative to button
      let left = triggerRect.left;
      let top = triggerRect.bottom + 8; // 8px below the button
      
      
      
      // Simple viewport adjustments
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // Keep modal on screen
      if (left + modalWidth > viewportWidth) {
        left = viewportWidth - modalWidth - 20;
      }
      if (left < 20) {
        left = 20;
      }
      
      if (top + modalHeight > viewportHeight) {
        top = triggerRect.top - modalHeight - 8; // Above the button
        if (top < 20) {
          top = 20;
        }
      }
      
      setPosition({ top, left });
    }
  }, [isOpen, triggerRef, size]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);
  
  if (!isOpen) return null;
  
  
  const sizeClasses = {
    sm: { width: '320px', minHeight: '200px' },
    md: { width: '400px', minHeight: '300px' },
    lg: { width: '500px', minHeight: '400px' },
  };
  
  return (
    <div 
      className="positioned-modal-overlay"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
        pointerEvents: 'auto' // Enable pointer events for overlay
      }}
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className={`positioned-modal ${className}`}
        style={{
          position: 'fixed',
          top: `${position.top}px`,
          left: `${position.left}px`,
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderRadius: '16px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          overflow: 'hidden',
          pointerEvents: 'auto', // Allow interactions with modal
          ...sizeClasses[size],
          animation: 'slideInFromButton 0.3s ease-out',
          zIndex: 1001 // Ensure it's on top
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div 
          className="positioned-modal-header"
          style={{
            padding: '1.5rem',
            borderBottom: '1px solid rgba(0, 0, 0, 0.1)',
            background: 'rgba(255, 255, 255, 0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <h2 
            className="positioned-modal-title"
            style={{
              margin: 0,
              fontSize: '1.25rem',
              fontWeight: '700',
              color: '#1e293b',
              fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
            }}
          >
            {title}
          </h2>
          <button
            type="button"
            className="positioned-modal-close"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              color: '#64748b',
              padding: '0.5rem',
              width: '2.5rem',
              height: '2.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '8px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(0, 0, 0, 0.1)';
              e.target.style.color = '#1e293b';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'none';
              e.target.style.color = '#64748b';
            }}
          >
            <X size={20} />
          </button>
        </div>
        
        <div 
          className="positioned-modal-body"
          style={{
            padding: '1.5rem',
            maxHeight: '60vh',
            overflowY: 'auto'
          }}
        >
          {children}
        </div>
        
        {footer && (
          <div 
            className="positioned-modal-footer"
            style={{
              padding: '1.5rem',
              borderTop: '1px solid rgba(0, 0, 0, 0.1)',
              background: 'rgba(255, 255, 255, 0.8)',
              display: 'flex',
              gap: '0.75rem',
              justifyContent: 'flex-end'
            }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default PositionedModal;
