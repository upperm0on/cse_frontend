import React, { useState, useId } from 'react';
import { clsx } from 'clsx';

const Form = ({
  children,
  onSubmit,
  className = '',
  ...props
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.(e);
  };
  
  return (
    <form
      className={clsx('space-y-4', className)}
      onSubmit={handleSubmit}
      {...props}
    >
      {children}
    </form>
  );
};

const FormGroup = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <div className={clsx('form-group', className)} {...props}>
      {children}
    </div>
  );
};

// Enhanced FormGroup that automatically handles label-input association
const FormField = ({
  label,
  required = false,
  error,
  children,
  className = '',
  ...props
}) => {
  const fieldId = useId();
  
  return (
    <div className={clsx('space-y-2', className)} {...props}>
      {label && (
        <FormLabel htmlFor={fieldId} required={required}>
          {label}
        </FormLabel>
      )}
      <div>
        {children}
      </div>
    </div>
  );
};

const FormLabel = ({
  children,
  required = false,
  className = '',
  htmlFor,
  ...props
}) => {
  return (
    <label 
      className={clsx(
        'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2',
        'transition-colors duration-200',
        className
      )} 
      htmlFor={htmlFor}
      {...props}
    >
      {children}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
  );
};

const FormInput = ({
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error,
  className = '',
  id,
  name,
  ...props
}) => {
  const inputId = useId();
  const finalId = id || inputId;
  const finalName = name || finalId;
  
  const inputClasses = clsx(
    'modern-input',
    {
      'modern-input-error': error,
    },
    className
  );
  
  return (
    <div className="space-y-1">
      <input
        type={type}
        id={finalId}
        name={finalName}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={inputClasses}
        {...props}
      />
      {error && (
        <div className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
          <span className="w-1 h-1 bg-red-500 rounded-full"></span>
          {error}
        </div>
      )}
    </div>
  );
};

const FormTextarea = ({
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error,
  className = '',
  id,
  name,
  ...props
}) => {
  const textareaId = useId();
  const finalId = id || textareaId;
  const finalName = name || finalId;
  
  const textareaClasses = clsx(
    'modern-textarea',
    {
      'modern-input-error': error,
    },
    className
  );
  
  return (
    <div className="space-y-1">
      <textarea
        id={finalId}
        name={finalName}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        disabled={disabled}
        className={textareaClasses}
        rows={4}
        {...props}
      />
      {error && (
        <div className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
          <span className="w-1 h-1 bg-red-500 rounded-full"></span>
          {error}
        </div>
      )}
    </div>
  );
};

const FormSelect = ({
  value,
  onChange,
  options = [],
  placeholder = 'Select an option',
  required = false,
  disabled = false,
  error,
  className = '',
  id,
  name,
  ...props
}) => {
  const selectId = useId();
  const finalId = id || selectId;
  const finalName = name || finalId;
  
  const selectClasses = clsx(
    'modern-select',
    {
      'modern-input-error': error,
    },
    className
  );
  
  return (
    <div className="space-y-1">
      <select
        id={finalId}
        name={finalName}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        className={selectClasses}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <div className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
          <span className="w-1 h-1 bg-red-500 rounded-full"></span>
          {error}
        </div>
      )}
    </div>
  );
};

const FormError = ({
  children,
  className = '',
  ...props
}) => {
  return (
    <div className={clsx('form-error', className)} {...props}>
      {children}
    </div>
  );
};

// Export all form components
export {
  Form,
  FormGroup,
  FormField,
  FormLabel,
  FormInput,
  FormTextarea,
  FormSelect,
  FormError,
};

export default Form;
