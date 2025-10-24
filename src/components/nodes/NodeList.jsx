import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, User, Building } from 'lucide-react';
import { nodeService, containerService, handleApiError } from '../../services/api';
import { Card, CardHeader, CardBody } from '../ui/Card';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import NodeForm from './NodeForm';

const NodeList = () => {
  const [nodes, setNodes] = useState([]);
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingNode, setEditingNode] = useState(null);
  const [filters, setFilters] = useState({
    container: '',
    role: '',
    search: '',
  });
  

  // Load nodes and containers
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [nodesData, containersData] = await Promise.all([
        nodeService.getAll(filters),
        containerService.getAll(),
      ]);
      
      setNodes(nodesData);
      setContainers(containersData);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filters]);

  // Handle create/edit
  const handleSave = async (formData) => {
    try {
      if (editingNode) {
        await nodeService.update(editingNode.id, formData);
      } else {
        await nodeService.create(formData);
      }
      setShowForm(false);
      setEditingNode(null);
      loadData();
    } catch (err) {
      throw handleApiError(err);
    }
  };

  // Handle edit
  const handleEdit = (node) => {
    setEditingNode(node);
    // Small delay to ensure refs are set
    setTimeout(() => {
      setShowForm(true);
    }, 10);
  };

  // Handle create
  const handleCreate = () => {
    setEditingNode(null);
    // Small delay to ensure refs are set
    setTimeout(() => {
      setShowForm(true);
    }, 10);
  };


  // Handle delete
  const handleDelete = async (node) => {
    if (window.confirm(`Are you sure you want to delete the node "${node.role}"?`)) {
      try {
        await nodeService.delete(node.id);
        loadData();
      } catch (err) {
        setError(handleApiError(err));
      }
    }
  };



  // Get container name
  const getContainerName = (containerId) => {
    const container = containers.find(c => c.id === containerId);
    return container ? container.name : 'Unknown';
  };

  // Get user name
  const getUserName = (individual) => {
    if (!individual) return 'Unassigned';
    const { first_name, last_name, username } = individual;
    const fullName = `${first_name || ''} ${last_name || ''}`.trim();
    return fullName || username;
  };

  // Table columns
  const columns = [
    {
      key: 'role',
      header: 'Role',
      width: '25%',
      render: (value) => (
        <div className="flex items-center gap-2">
          <User size={16} className="text-muted" />
          <span className="font-medium">{value}</span>
        </div>
      ),
    },
    {
      key: 'individual',
      header: 'User',
      width: '20%',
      render: (value) => (
        <span className={value ? 'text-primary' : 'text-muted'}>
          {getUserName(value)}
        </span>
      ),
    },
    {
      key: 'container',
      header: 'Container',
      width: '20%',
      render: (value) => (
        <div className="flex items-center gap-2">
          <Building size={16} className="text-muted" />
          <span>{getContainerName(value)}</span>
        </div>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      width: '25%',
      render: (value) => (
        <span className="text-muted" title={value || ''}>
          {value && value.length > 40 ? `${value.substring(0, 40)}...` : (value || 'No description')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '10%',
      render: (_, node) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={() => handleEdit(node)}
            icon={<Edit size={14} />}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDelete(node)}
            icon={<Trash2 size={14} />}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary">Nodes</h1>
          <p className="text-muted">Manage organizational nodes and roles</p>
        </div>
        <Button
          variant="primary"
          onClick={handleCreate}
          icon={<Plus size={16} />}
        >
          Add Node
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="row">
            <div className="col-4">
              <div className="form-group">
                <label className="form-label">Container</label>
                <select
                  className="form-input form-select"
                  value={filters.container}
                  onChange={(e) => setFilters({ ...filters, container: e.target.value })}
                >
                  <option value="">All Containers</option>
                  {containers.map(container => (
                    <option key={container.id} value={container.id}>
                      {container.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-4">
              <div className="form-group">
                <label className="form-label">Role</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Filter by role..."
                  value={filters.role}
                  onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                />
              </div>
            </div>
            <div className="col-4">
              <div className="form-group">
                <label className="form-label">Search</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search by role or description..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Error Message */}
      {error && (
        <Card>
          <CardBody>
            <div className="text-danger">
              <strong>Error:</strong> {error.message}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Table */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold">Node List</h3>
        </CardHeader>
        <CardBody>
          <Table
            data={nodes}
            columns={columns}
            loading={loading}
            emptyMessage="No nodes found"
          />
        </CardBody>
      </Card>

      {/* Form Modal */}
      {showForm && (
        <NodeForm
          node={editingNode}
          containers={containers}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingNode(null);
          }}
        />
      )}
    </div>
  );
};

export default NodeList;
