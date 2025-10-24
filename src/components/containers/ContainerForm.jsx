import React, { useState, useEffect } from 'react';
import { containerService, handleApiError } from '../../services/api';
import DraggableModal from '../ui/DraggableModal';
import { Form, FormField, FormInput, FormTextarea, FormSelect, FormError } from '../ui/Form';
import { Button } from '../ui/Button';

const ContainerForm = ({ container, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'office',
    parent_office: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [parentOffices, setParentOffices] = useState([]);

  // Load parent offices (only office type containers can be parents)
  useEffect(() => {
    const loadParentOffices = async () => {
      try {
        const offices = await containerService.getOffices();
        setParentOffices(offices);
      } catch (err) {
        console.error('Failed to load parent offices:', handleApiError(err));
      }
    };
    
    loadParentOffices();
  }, []);

  // Initialize form data
  useEffect(() => {
    if (container) {
      setFormData({
        name: container.name || '',
        description: container.description || '',
        type: container.type || 'office',
        parent_office: container.parent_office?.id || '',
      });
    }
  }, [container]);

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
    
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    
    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }
    
    if (!formData.type) {
      newErrors.type = 'Type is required';
    }
    
    // If parent_office is selected, ensure it's an office type
    if (formData.parent_office) {
      const parentOffice = parentOffices.find(office => office.id == formData.parent_office);
      if (parentOffice && parentOffice.type !== 'office') {
        newErrors.parent_office = 'Parent must be an office type container';
      }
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
        parent_office: formData.parent_office || null,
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

  // Type options
  const typeOptions = [
    { value: 'office', label: 'Office' },
    { value: 'team', label: 'Team' },
    { value: 'physical', label: 'Physical' },
  ];

  // Parent office options
  const parentOptions = parentOffices.map(office => ({
    value: office.id,
    label: office.name,
  }));

  return (
    <DraggableModal
      isOpen={true}
      onClose={onCancel}
      title={container ? 'Edit Container' : 'Create Container'}
      size="md"
    >
      <Form onSubmit={handleSubmit}>
        {/* General Error */}
        {errors.general && (
          <FormError>{errors.general}</FormError>
        )}
        
        {/* Name */}
        <FormField label="Name" required>
          <FormInput
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Enter container name"
            error={errors.name}
            disabled={loading}
          />
        </FormField>
        
        {/* Description */}
        <FormField label="Description" required>
          <FormTextarea
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Enter container description"
            error={errors.description}
            disabled={loading}
          />
        </FormField>
        
        {/* Type */}
        <FormField label="Type" required>
          <FormSelect
            value={formData.type}
            onChange={(e) => handleChange('type', e.target.value)}
            options={typeOptions}
            placeholder="Select container type"
            error={errors.type}
            disabled={loading}
          />
        </FormField>
        
        {/* Parent Office */}
        <FormField label="Parent Office">
          <FormSelect
            value={formData.parent_office}
            onChange={(e) => handleChange('parent_office', e.target.value)}
            options={parentOptions}
            placeholder="Select parent office (optional)"
            error={errors.parent_office}
            disabled={loading}
          />
          <small className="text-muted">
            Only office type containers can be parent offices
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
            {container ? 'Update' : 'Create'} Container
          </Button>
        </div>
      </Form>
    </DraggableModal>
  );
};

export default ContainerForm;
