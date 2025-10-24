import React, { useState, useEffect } from 'react';
import { User, Lock, Building, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { nodeService, containerService } from '../../services/api';
import { FormField, FormInput, FormSelect, FormError } from './Form';
import { Button } from './Button';

const LoginModal = ({ isOpen, onClose }) => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    department: '',
    container: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [nodes, setNodes] = useState([]);
  const [containers, setContainers] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = async () => {
    setLoadingData(true);
    try {
      const [nodesResponse, containersResponse] = await Promise.all([
        nodeService.getAll(),
        containerService.getAll()
      ]);
      
      setNodes(nodesResponse);
      setContainers(containersResponse);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      // Validate form
      if (!formData.name.trim()) {
        setErrors({ name: 'Name is required' });
        return;
      }

      if (!formData.role) {
        setErrors({ role: 'Role is required' });
        return;
      }

      // Check for admin login
      const adminUsers = ['admin', 'administrator', 'system admin', 'super admin'];
      const isAdminLogin = adminUsers.some(adminRole => 
        formData.role.toLowerCase().includes(adminRole) || 
        formData.name.toLowerCase().includes('admin')
      );

      if (isAdminLogin) {
        // Admin login - no need to find in nodes
        const userData = {
          name: formData.name,
          role: formData.role,
          department: 'Administration',
          container: null,
          nodeId: null,
          isAdmin: true
        };

        await login(userData);
        onClose();
        return;
      }

      // Worker login - find the selected node
      const selectedNode = nodes.find(node => 
        node.role === formData.role && 
        node.individual === formData.name
      );

      if (!selectedNode) {
        setErrors({ role: 'No matching role found for this name' });
        return;
      }

      // Get container information
      const container = containers.find(c => c.id === selectedNode.container);

      const userData = {
        name: formData.name,
        role: formData.role,
        department: container?.name || 'General',
        container: container?.id,
        nodeId: selectedNode.id,
        isAdmin: false
      };

      await login(userData);
      onClose();
    } catch (error) {
      setErrors({ general: error.message || 'Login failed' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content login-modal">
        <div className="modal-header">
          <div className="modal-title">
            <User size={24} />
            <h2>User Authentication</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            {errors.general && (
              <FormError>{errors.general}</FormError>
            )}

            <FormField label="Full Name" required error={errors.name}>
              <FormInput
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Enter your full name"
                disabled={loading}
              />
            </FormField>

            <FormField label="Role" required error={errors.role}>
              <FormSelect
                value={formData.role}
                onChange={(e) => handleChange('role', e.target.value)}
                options={[
                  { value: 'admin', label: 'Admin (System Administrator)' },
                  { value: 'administrator', label: 'Administrator' },
                  { value: 'system admin', label: 'System Admin' },
                  { value: 'super admin', label: 'Super Admin' },
                  ...nodes.map(node => ({
                    value: node.role,
                    label: `${node.role} (${node.individual || 'Unassigned'})`
                  }))
                ]}
                placeholder="Select your role"
                disabled={loading || loadingData}
              />
            </FormField>

            <div className="login-info">
              <div className="info-item">
                <Building size={16} />
                <span>Department: {formData.department || 'Not selected'}</span>
              </div>
              <div className="info-item">
                <Users size={16} />
                <span>Access level will be determined by your role</span>
              </div>
            </div>

            <div className="modal-actions">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={loading || loadingData}
              >
                {loading ? 'Logging in...' : 'Login'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginModal;
