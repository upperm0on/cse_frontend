import React, { forwardRef } from 'react';
import { clsx } from 'clsx';

const Button = forwardRef(({
  children,
  variant = 'default',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  onClick,
  type = 'button',
  className = '',
  ...props
}, ref) => {
  const baseClasses = 'btn';
  
  const variantClasses = {
    default: '',
    primary: 'btn-primary',
    danger: 'btn-danger',
    success: 'btn-success',
  };
  
  const sizeClasses = {
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg',
  };
  
  const classes = clsx(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    {
      'opacity-50 cursor-not-allowed': disabled || loading,
    },
    className
  );
  
  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && <span className="loading" />}
      {icon && !loading && <span>{icon}</span>}
      {children}
    </button>
  );
});

export { Button };
export default Button;
