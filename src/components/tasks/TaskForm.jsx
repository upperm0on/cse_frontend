import React, { useState, useEffect } from 'react';
import { taskService, handleApiError } from '../../services/api';
import DraggableModal from '../ui/DraggableModal';
import { Form, FormField, FormInput, FormTextarea, FormSelect, FormError } from '../ui/Form';
import { Button } from '../ui/Button';

const TaskForm = ({ task, nodes, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assigned_to: '',
    is_completed: false,
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Initialize form data
  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        assigned_to: task.assigned_to || '',
        is_completed: task.is_completed || false,
      });
    }
  }, [task]);

  // Handle input changes
  const handleChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    
    if (!formData.assigned_to) {
      newErrors.assigned_to = 'Assigned node is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      await onSave(formData);
    } catch (err) {
      if (err.details) {
        setErrors(err.details);
      } else {
        setErrors({ general: err.message });
      }
    } finally {
      setLoading(false);
    }
  };

  // Node options
  const nodeOptions = nodes.map(node => ({
    value: node.id,
    label: `${node.role}${node.individual ? ` (${node.individual.username})` : ''}`,
  }));

  return (
    <DraggableModal
      isOpen={true}
      onClose={onCancel}
      title={task ? 'Edit Task' : 'Create Task'}
      size="lg"
    >
      <Form onSubmit={handleSubmit}>
        {/* General Error */}
        {errors.general && (
          <FormError>{errors.general}</FormError>
        )}
        
        {/* Title */}
        <FormField label="Title" required>
          <FormInput
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder="Enter task title"
            error={errors.title}
            disabled={loading}
          />
        </FormField>
        
        {/* Description */}
        <FormField label="Description" required>
          <FormTextarea
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Enter task description"
            error={errors.description}
            disabled={loading}
          />
        </FormField>
        
        {/* Assigned To */}
        <FormField label="Assigned To" required>
          <FormSelect
            value={formData.assigned_to}
            onChange={(e) => handleChange('assigned_to', e.target.value)}
            options={nodeOptions}
            placeholder="Select node to assign task to"
            error={errors.assigned_to}
            disabled={loading}
          />
        </FormField>
        
        {/* Completion Status */}
        {task && (
          <FormField label="Completion Status">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_completed"
                checked={formData.is_completed}
                onChange={(e) => handleChange('is_completed', e.target.checked)}
                disabled={loading}
                className="form-input"
              />
              <label htmlFor="is_completed" className="form-label">
                Task is completed
              </label>
            </div>
          </FormField>
        )}
        
        {/* Form Actions */}
        <div className="flex justify-end gap-2 mt-6">
          <Button
            type="button"
            variant="default"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
          >
            {task ? 'Update' : 'Create'} Task
          </Button>
        </div>
      </Form>
    </DraggableModal>
  );
};

export default TaskForm;
