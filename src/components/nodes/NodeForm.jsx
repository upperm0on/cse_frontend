import React, { useState, useEffect } from 'react';
import { nodeService, handleApiError } from '../../services/api';
import DraggableModal from '../ui/DraggableModal';
import { Form, FormField, FormInput, FormTextarea, FormSelect, FormError } from '../ui/Form';
import { Button } from '../ui/Button';

const NodeForm = ({ node, containers, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    individual: '',
    description: '',
    role: '',
    container: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Initialize form data
  useEffect(() => {
    if (node) {
      setFormData({
        individual: node.individual?.id || '',
        description: node.description || '',
        role: node.role || '',
        container: node.container || '',
      });
    }
  }, [node]);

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
    
    if (!formData.role.trim()) {
      newErrors.role = 'Role is required';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    
    if (!formData.container) {
      newErrors.container = 'Container is required';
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
      const submitData = {
        ...formData,
        individual: formData.individual || null,
      };
      
      await onSave(submitData);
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

  // Container options
  const containerOptions = containers.map(container => ({
    value: container.id,
    label: `${container.name} (${container.type})`,
  }));

  return (
    <DraggableModal
      isOpen={true}
      onClose={onCancel}
      title={node ? 'Edit Node' : 'Create Node'}
      size="lg"
    >
      <Form onSubmit={handleSubmit}>
        {/* General Error */}
        {errors.general && (
          <FormError>{errors.general}</FormError>
        )}
        
        {/* Role */}
        <FormField label="Role" required>
          <FormInput
            value={formData.role}
            onChange={(e) => handleChange('role', e.target.value)}
            placeholder="Enter role title"
            error={errors.role}
            disabled={loading}
          />
        </FormField>
        
        {/* Description */}
        <FormField label="Description" required>
          <FormTextarea
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Enter role description"
            error={errors.description}
            disabled={loading}
          />
        </FormField>
        
        {/* Container */}
        <FormField label="Container" required>
          <FormSelect
            value={formData.container}
            onChange={(e) => handleChange('container', e.target.value)}
            options={containerOptions}
            placeholder="Select container"
            error={errors.container}
            disabled={loading}
          />
        </FormField>
        
        {/* Individual (User) - Optional for now */}
        <FormField label="Assigned User">
          <FormInput
            value={formData.individual}
            onChange={(e) => handleChange('individual', e.target.value)}
            placeholder="User ID (optional - leave empty for now)"
            disabled={loading}
          />
          <small className="text-muted">
            User assignment will be implemented in a future update
          </small>
        </FormField>
        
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
            {node ? 'Update' : 'Create'} Node
          </Button>
        </div>
      </Form>
    </DraggableModal>
  );
};

export default NodeForm;
