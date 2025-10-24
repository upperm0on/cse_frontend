import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, RefreshCw, Building, Users, CheckSquare } from 'lucide-react';
import { Card, CardHeader, CardBody } from './ui/Card';
import { Button } from './ui/Button';
import HorizontalTree from './ui/HorizontalTree';
import DraggableModal from './ui/DraggableModal';
import { Form, FormField, FormInput, FormTextarea, FormSelect, FormError } from './ui/Form';
import { containerService, nodeService, taskService, handleApiError } from '../services/api';
import treeService from '../services/treeService';

const OrganizationalTree = () => {
  const navigate = useNavigate();
  const [treeData, setTreeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedNodes, setExpandedNodes] = useState(new Set());
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formType, setFormType] = useState('container');
  const [parentId, setParentId] = useState(null);
  const [stats, setStats] = useState({ containers: 0, nodes: 0, tasks: 0, total: 0 });

  // Load tree data
  const loadTreeData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await treeService.getTreeData();
      setTreeData(data);
      setStats(treeService.getTreeStats(data));
      
      // Start with all nodes collapsed for better readability
      setExpandedNodes(new Set());
    } catch (err) {
      const errorObj = handleApiError(err);
      setError(errorObj.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTreeData();
  }, []);

  // Handle expand all
  const handleExpandAll = () => {
    const expanded = treeService.expandAll(treeData);
    setExpandedNodes(expanded);
  };

  // Handle collapse all
  const handleCollapseAll = () => {
    setExpandedNodes(new Set());
  };

  // Handle add item
  const handleAdd = (parentId, nodeType) => {
    setFormType(nodeType);
    setParentId(parentId);
    setEditingItem(null);
    setShowForm(true);
  };

  // Handle edit item
  const handleEdit = (item) => {
    setFormType(item.type);
    setEditingItem(item);
    setParentId(item.parent_office || item.container);
    setShowForm(true);
  };

  // Handle delete item
  const handleDelete = async (item) => {
    if (window.confirm(`Are you sure you want to delete this ${item.type}?`)) {
      try {
        switch (item.type) {
          case 'container':
            await containerService.delete(item.id);
            break;
          case 'node':
            await nodeService.delete(item.id);
            break;
          case 'task':
            await taskService.delete(item.id);
            break;
        }
        await loadTreeData();
      } catch (err) {
        setError(handleApiError(err));
      }
    }
  };

  // Handle view item details
  const handleView = (item) => {
    console.log('View item:', item);
    // Navigate to container view page
    navigate(`/containers/${item.id}`);
  };

  // Handle duplicate item
  const handleDuplicate = (item) => {
    console.log('Duplicate item:', item);
    alert(`Duplicating: ${item.name || item.role || item.title}\n\nThis will create a copy of this item.`);
  };

  // Handle form save
  const handleSave = async (formData) => {
    try {
      switch (formType) {
        case 'container':
          if (editingItem) {
            await containerService.update(editingItem.id, formData);
          } else {
            await containerService.create(formData);
          }
          break;
        case 'node':
          if (editingItem) {
            await nodeService.update(editingItem.id, formData);
          } else {
            await nodeService.create(formData);
          }
          break;
        case 'task':
          if (editingItem) {
            await taskService.update(editingItem.id, formData);
          } else {
            await taskService.create(formData);
          }
          break;
      }
      setShowForm(false);
      setEditingItem(null);
      await loadTreeData();
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  if (loading) {
    return (
      <Card>
        <CardBody>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="w-6 h-6 animate-spin text-primary" />
            <span className="ml-2 text-muted">Loading organizational structure...</span>
          </div>
        </CardBody>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardBody>
          <div className="text-center py-8">
            <div className="text-danger mb-4">{error}</div>
            <Button onClick={loadTreeData} variant="primary">
              <RefreshCw size={16} className="mr-2" />
              Retry
            </Button>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-primary">Organizational Structure</h2>
              <p className="text-muted">Interactive tree view of your organization</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <Building size={16} className="text-blue-500" />
                <span>{stats.containers} Offices</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Users size={16} className="text-green-500" />
                <span>{stats.nodes} Roles</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckSquare size={16} className="text-purple-500" />
                <span>{stats.tasks} Tasks</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="flex items-center gap-2 mb-4">
            <Button onClick={handleExpandAll} size="sm" variant="outline">
              <ChevronDown size={14} className="mr-2" />
              Expand All
            </Button>
            <Button onClick={handleCollapseAll} size="sm" variant="outline">
              <ChevronUp size={14} className="mr-2" />
              Collapse All
            </Button>
            <Button onClick={loadTreeData} size="sm" variant="outline">
              <RefreshCw size={14} className="mr-2" />
              Refresh
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Tree View */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-primary">Organizational Structure</h2>
              <p className="text-muted text-sm">Click to expand and explore the office hierarchy</p>
              <div className="flex gap-4 mt-2 text-sm">
                <span className="text-muted">📁 {stats.containers} Containers</span>
                <span className="text-muted">👥 {stats.nodes} Roles</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => setExpandedNodes(treeService.expandAll(treeData))}
                variant="outline"
                size="sm"
                title="Expand all nodes"
              >
                <ChevronDown size={16} strokeWidth={1.5} />
              </Button>
              <Button
                onClick={() => setExpandedNodes(new Set())}
                variant="outline"
                size="sm"
                title="Collapse all nodes"
              >
                <ChevronUp size={16} strokeWidth={1.5} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="overflow-x-auto">
            <HorizontalTree
              data={treeData}
              onAdd={handleAdd}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onView={handleView}
              onDuplicate={handleDuplicate}
              expandedNodes={expandedNodes}
              onToggle={setExpandedNodes}
              className="min-w-full"
            />
          </div>
        </CardBody>
      </Card>

      {/* Form Modal */}
      {showForm && (
        <TreeForm
          type={formType}
          item={editingItem}
          parentId={parentId}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
};

// Form component for tree items
const TreeForm = ({ type, item, parentId, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'office',
    parent_office: '',
    role: '',
    individual: '',
    container: '',
    title: '',
    assigned_to: '',
    is_completed: false,
    node: '' // Add node field for tasks
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [containers, setContainers] = useState([]);
  const [loadingContainers, setLoadingContainers] = useState(false);
  const [nodes, setNodes] = useState([]);
  const [loadingNodes, setLoadingNodes] = useState(false);

  // Load containers and nodes for parent selection
  useEffect(() => {
    const loadData = async () => {
      if (type === 'container' || type === 'node') {
        setLoadingContainers(true);
        try {
          const containers = await containerService.getAll();
          setContainers(containers);
        } catch (err) {
          console.error('Error loading containers:', err);
        } finally {
          setLoadingContainers(false);
        }
      }
      
      if (type === 'task') {
        setLoadingNodes(true);
        try {
          const nodes = await nodeService.getAll();
          setNodes(nodes);
        } catch (err) {
          console.error('Error loading nodes:', err);
        } finally {
          setLoadingNodes(false);
        }
      }
    };
    loadData();
  }, [type]);

  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name || '',
        description: item.description || '',
        type: item.type || 'office',
        parent_office: item.parent_office || '',
        role: item.role || '',
        individual: item.individual || '',
        container: item.container || '',
        title: item.title || '',
        assigned_to: item.assigned_to || '',
        is_completed: item.is_completed || false,
        node: item.node || '' // Set node field for tasks
      });
    } else {
      // Set default values for new items
      setFormData(prev => ({
        ...prev,
        parent_office: parentId || '',
        container: parentId || '',
        node: parentId || '' // Set node field for new tasks
      }));
    }
  }, [item, parentId]);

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
      setErrors({ general: err.message });
    } finally {
      setLoading(false);
    }
  };

  const getFormTitle = () => {
    if (item) {
      return `Edit ${type.charAt(0).toUpperCase() + type.slice(1)}`;
    }
    return `Add ${type.charAt(0).toUpperCase() + type.slice(1)}`;
  };

  return (
    <DraggableModal
      isOpen={true}
      onClose={onCancel}
      title={getFormTitle()}
      size="md"
    >
      <Form onSubmit={handleSubmit}>
        {errors.general && (
          <FormError>{errors.general}</FormError>
        )}

        {type === 'container' && (
          <>
            <FormField label="Name" required>
              <FormInput
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Enter container name"
                error={errors.name}
                disabled={loading}
              />
            </FormField>
            <FormField label="Description" required>
              <FormTextarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Enter container description"
                error={errors.description}
                disabled={loading}
              />
            </FormField>
            <FormField label="Type" required>
              <FormSelect
                value={formData.type}
                onChange={(e) => handleChange('type', e.target.value)}
                options={[
                  { value: 'office', label: 'Office' },
                  { value: 'team', label: 'Team' }
                ]}
                placeholder="Select container type"
                error={errors.type}
                disabled={loading}
              />
            </FormField>
            <FormField label="Parent Office">
              <FormSelect
                value={formData.parent_office}
                onChange={(e) => handleChange('parent_office', e.target.value)}
                options={[
                  { value: '', label: 'No Parent (Root Office)' },
                  ...containers.map(container => ({
                    value: container.id,
                    label: container.name
                  }))
                ]}
                placeholder="Select parent office"
                error={errors.parent_office}
                disabled={loading || loadingContainers}
              />
            </FormField>
          </>
        )}

        {type === 'node' && (
          <>
            <FormField label="Role" required>
              <FormInput
                value={formData.role}
                onChange={(e) => handleChange('role', e.target.value)}
                placeholder="Enter role title"
                error={errors.role}
                disabled={loading}
              />
            </FormField>
            <FormField label="Description" required>
              <FormTextarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Enter role description"
                error={errors.description}
                disabled={loading}
              />
            </FormField>
            <FormField label="Individual">
              <FormInput
                value={formData.individual}
                onChange={(e) => handleChange('individual', e.target.value)}
                placeholder="Enter individual name"
                error={errors.individual}
                disabled={loading}
              />
            </FormField>
            <FormField label="Container" required>
              <FormSelect
                value={formData.container}
                onChange={(e) => handleChange('container', e.target.value)}
                options={containers.map(container => ({
                  value: container.id,
                  label: container.name
                }))}
                placeholder="Select container"
                error={errors.container}
                disabled={loading || loadingContainers}
              />
            </FormField>
          </>
        )}

        {type === 'task' && (
          <>
            <FormField label="Title" required>
              <FormInput
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="Enter task title"
                error={errors.title}
                disabled={loading}
              />
            </FormField>
            <FormField label="Description" required>
              <FormTextarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Enter task description"
                error={errors.description}
                disabled={loading}
              />
            </FormField>
            <FormField label="Assigned To">
              <FormInput
                value={formData.assigned_to}
                onChange={(e) => handleChange('assigned_to', e.target.value)}
                placeholder="Enter assigned person"
                error={errors.assigned_to}
                disabled={loading}
              />
            </FormField>
            <FormField label="Assigned Node" required>
              <FormSelect
                value={formData.node}
                onChange={(e) => handleChange('node', e.target.value)}
                options={nodes.map(node => ({
                  value: node.id,
                  label: `${node.role} (${node.individual || 'No individual'})`
                }))}
                placeholder="Select node"
                error={errors.node}
                disabled={loading || loadingNodes}
              />
            </FormField>
            {item && (
              <FormField label="Completion Status">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    id="is_completed"
                    checked={formData.is_completed}
                    onChange={(e) => handleChange('is_completed', e.target.checked)}
                    disabled={loading}
                    style={{ width: '16px', height: '16px' }}
                  />
                  <label htmlFor="is_completed" style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                    Task is completed
                  </label>
                </div>
              </FormField>
            )}
          </>
        )}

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
            {loading ? 'Saving...' : (item ? 'Update' : 'Create')}
          </Button>
        </div>
      </Form>
    </DraggableModal>
  );
};

export default OrganizationalTree;
