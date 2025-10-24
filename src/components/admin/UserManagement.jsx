import React, { useState, useEffect } from 'react';
import { UserPlus, Edit, Trash2, Shield, Users, Building, CheckSquare } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import DraggableModal from '../ui/DraggableModal';
import { Form, FormField, FormInput, FormTextarea, FormSelect, FormError } from '../ui/Form';
import { nodeService, containerService, handleApiError } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const UserManagement = () => {
  const { isAdmin, hasPermission } = useAuth();
  const [users, setUsers] = useState([]);
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    if (isAdmin()) {
      loadUsers();
    }
  }, [isAdmin]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load nodes (which represent users/roles)
      const nodes = await nodeService.getAll();
      const containers = await containerService.getAll();
      
      setUsers(nodes);
      setContainers(containers);
    } catch (err) {
      const errorObj = handleApiError(err);
      setError(errorObj.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setShowForm(true);
  };

  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowForm(true);
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await nodeService.delete(userId);
        loadUsers();
      } catch (err) {
        const errorObj = handleApiError(err);
        setError(errorObj.message || 'Failed to delete user');
      }
    }
  };

  const handleSaveUser = async (formData) => {
    try {
      if (editingUser) {
        await nodeService.update(editingUser.id, formData);
      } else {
        await nodeService.create(formData);
      }
      setShowForm(false);
      setEditingUser(null);
      loadUsers();
    } catch (err) {
      const errorObj = handleApiError(err);
      setError(errorObj.message || 'Failed to save user');
    }
  };

  if (!isAdmin()) {
    return (
      <div className="text-center py-8">
        <Shield size={48} className="mx-auto text-muted mb-4" />
        <h2 className="text-xl font-semibold text-primary mb-2">Access Denied</h2>
        <p className="text-muted">You don't have permission to access this page.</p>
      </div>
    );
  }

  if (loading) return <div className="text-center text-muted py-8">Loading users...</div>;
  if (error) return <div className="text-center text-danger py-8">Error: {error}</div>;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                <Users size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-primary">User Management</h1>
                <p className="text-muted">Create and manage system users and roles</p>
              </div>
            </div>
            <Button onClick={handleCreateUser} variant="primary">
              <UserPlus size={16} className="mr-2" />
              Create User
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <Users size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Total Users</p>
              <p className="text-primary text-2xl font-bold">{users.length}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <Building size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Departments</p>
              <p className="text-primary text-2xl font-bold">{containers.length}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <Shield size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Active Roles</p>
              <p className="text-primary text-2xl font-bold">{users.filter(u => u.individual).length}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <CheckSquare size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Unassigned</p>
              <p className="text-primary text-2xl font-bold">{users.filter(u => !u.individual).length}</p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Users List */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-primary">All Users ({users.length})</h2>
        </CardHeader>
        <CardBody>
          {users.length === 0 ? (
            <div className="text-center py-8">
              <Users size={48} className="mx-auto text-muted mb-4" />
              <p className="text-muted">No users found. Create your first user to get started.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {users.map(user => {
                const container = containers.find(c => c.id === user.container);
                return (
                  <div key={user.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center">
                          {user.individual ? user.individual.charAt(0).toUpperCase() : '?'}
                        </div>
                        <div>
                          <h3 className="font-semibold text-primary">
                            {user.individual || 'Unassigned'}
                          </h3>
                          <p className="text-sm text-muted">{user.role}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          onClick={() => handleEditUser(user)}
                          variant="secondary"
                          size="sm"
                        >
                          <Edit size={14} />
                        </Button>
                        <Button
                          onClick={() => handleDeleteUser(user.id)}
                          variant="danger"
                          size="sm"
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Building size={14} className="text-muted" />
                        <span className="text-sm text-muted">
                          {container?.name || 'No Department'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={user.individual ? 'success' : 'warning'}>
                          {user.individual ? 'Assigned' : 'Unassigned'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>

      {/* User Form Modal */}
      {showForm && (
        <UserForm
          user={editingUser}
          containers={containers}
          onSave={handleSaveUser}
          onCancel={() => {
            setShowForm(false);
            setEditingUser(null);
          }}
        />
      )}
    </div>
  );
};

// User Form Component
const UserForm = ({ user, containers, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    role: '',
    individual: '',
    description: '',
    container: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        role: user.role || '',
        individual: user.individual || '',
        description: user.description || '',
        container: user.container || ''
      });
    }
  }, [user]);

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
      await onSave(formData);
    } catch (err) {
      setErrors({ general: 'Failed to save user' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DraggableModal
      isOpen={true}
      onClose={onCancel}
      title={user ? 'Edit User' : 'Create User'}
      size="md"
    >
      <Form onSubmit={handleSubmit}>
        {errors.general && (
          <FormError>{errors.general}</FormError>
        )}

        <FormField label="Role Title" required>
          <FormInput
            value={formData.role}
            onChange={(e) => handleChange('role', e.target.value)}
            placeholder="Enter role title (e.g., Software Engineer)"
            error={errors.role}
            disabled={loading}
          />
        </FormField>

        <FormField label="Individual Name">
          <FormInput
            value={formData.individual}
            onChange={(e) => handleChange('individual', e.target.value)}
            placeholder="Enter individual's name"
            error={errors.individual}
            disabled={loading}
          />
        </FormField>

        <FormField label="Description">
          <FormTextarea
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Enter role description"
            error={errors.description}
            disabled={loading}
          />
        </FormField>

        <FormField label="Department" required>
          <FormSelect
            value={formData.container}
            onChange={(e) => handleChange('container', e.target.value)}
            options={containers.map(container => ({
              value: container.id,
              label: container.name
            }))}
            placeholder="Select department"
            error={errors.container}
            disabled={loading}
          />
        </FormField>

        <div className="flex justify-end gap-2 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={loading}
          >
            {loading ? 'Saving...' : (user ? 'Update User' : 'Create User')}
          </Button>
        </div>
      </Form>
    </DraggableModal>
  );
};

export default UserManagement;
