import React, { useState, useRef, useEffect } from 'react';
import { clsx } from 'clsx';
import { X, Grip } from 'lucide-react';

const DraggableModal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  className = '',
  ...props
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const modalRef = useRef(null);
  const headerRef = useRef(null);

  // Center modal on first open
  useEffect(() => {
    if (isOpen && position.x === 0 && position.y === 0) {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const modalWidth = size === 'sm' ? 400 : size === 'md' ? 500 : 600;
      const modalHeight = size === 'sm' ? 300 : size === 'md' ? 400 : 500;
      
      setPosition({
        x: (viewportWidth - modalWidth) / 2,
        y: (viewportHeight - modalHeight) / 2
      });
    }
  }, [isOpen, size]);

  // Handle mouse down on header
  const handleMouseDown = (e) => {
    if (e.target === headerRef.current || headerRef.current.contains(e.target)) {
      setIsDragging(true);
      const rect = modalRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      });
    }
  };

  // Handle mouse move
  const handleMouseMove = (e) => {
    if (isDragging) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      
      // Keep modal within viewport
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const modalWidth = size === 'sm' ? 400 : size === 'md' ? 500 : 600;
      const modalHeight = size === 'sm' ? 300 : size === 'md' ? 400 : 500;
      
      const constrainedX = Math.max(0, Math.min(newX, viewportWidth - modalWidth));
      const constrainedY = Math.max(0, Math.min(newY, viewportHeight - modalHeight));
      
      setPosition({ x: constrainedX, y: constrainedY });
    }
  };

  // Handle mouse up
  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Add event listeners
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.userSelect = '';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.userSelect = '';
    };
  }, [isDragging, dragOffset]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'w-96 h-72',
    md: 'w-[500px] h-96',
    lg: 'w-[600px] h-[500px]'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div
        ref={modalRef}
        className={clsx(
          'draggable-modal',
          sizeClasses[size],
          className
        )}
        style={{
          position: 'fixed',
          left: `${position.x}px`,
          top: `${position.y}px`,
          cursor: isDragging ? 'grabbing' : 'default'
        }}
        onMouseDown={handleMouseDown}
        {...props}
      >
        {/* Header */}
        <div
          ref={headerRef}
          className={clsx(
            'draggable-modal-header',
            isDragging && 'cursor-grabbing'
          )}
        >
          <div className="draggable-modal-title">
            <Grip className="w-4 h-4 text-gray-400" />
            <h3>{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="draggable-modal-close"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="draggable-modal-content">
          {children}
        </div>
      </div>
    </div>
  );
};

export default DraggableModal;
