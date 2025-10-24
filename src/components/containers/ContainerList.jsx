import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Building, Users, Home } from 'lucide-react';
import { containerService, handleApiError } from '../../services/api';
import { Card, CardHeader, CardBody } from '../ui/Card';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import ContainerForm from './ContainerForm';

const ContainerList = () => {
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingContainer, setEditingContainer] = useState(null);
  const [filters, setFilters] = useState({
    type: '',
    search: '',
  });
  

  // Load containers
  const loadContainers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await containerService.getAll(filters);
      setContainers(data);
    } catch (err) {
      setError(handleApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContainers();
  }, [filters]);

  // Handle create/edit
  const handleSave = async (formData) => {
    try {
      if (editingContainer) {
        await containerService.update(editingContainer.id, formData);
      } else {
        await containerService.create(formData);
      }
      setShowForm(false);
      setEditingContainer(null);
      loadContainers();
    } catch (err) {
      throw handleApiError(err);
    }
  };

  // Handle delete
  const handleDelete = async (container) => {
    if (window.confirm(`Are you sure you want to delete "${container.name}"?`)) {
      try {
        await containerService.delete(container.id);
        loadContainers();
      } catch (err) {
        setError(handleApiError(err));
      }
    }
  };

  // Handle edit
  const handleEdit = (container) => {
    setEditingContainer(container);
    // Small delay to ensure refs are set
    setTimeout(() => {
      setShowForm(true);
    }, 50);
  };

  // Handle create
  const handleCreate = () => {
    setEditingContainer(null);
    // Small delay to ensure refs are set
    setTimeout(() => {
      setShowForm(true);
    }, 50);
  };


  // Get type icon
  const getTypeIcon = (type) => {
    switch (type) {
      case 'office': return <Building size={16} />;
      case 'team': return <Users size={16} />;
      case 'physical': return <Home size={16} />;
      default: return null;
    }
  };

  // Get type badge variant
  const getTypeBadgeVariant = (type) => {
    switch (type) {
      case 'office': return 'primary';
      case 'team': return 'success';
      case 'physical': return 'info';
      default: return 'primary';
    }
  };

  // Table columns
  const columns = [
    {
      key: 'name',
      header: 'Name',
      width: '25%',
    },
    {
      key: 'type',
      header: 'Type',
      width: '15%',
      render: (value) => (
        <Badge variant={getTypeBadgeVariant(value)}>
          {getTypeIcon(value)}
          <span className="ml-1">{value}</span>
        </Badge>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      width: '30%',
      render: (value) => (
        <span className="text-muted" title={value}>
          {value.length > 50 ? `${value.substring(0, 50)}...` : value}
        </span>
      ),
    },
    {
      key: 'parent_office',
      header: 'Parent Office',
      width: '20%',
      render: (value) => (
        <span className="text-muted">
          {value ? value.name : 'None'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '10%',
      render: (_, container) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="primary"
            onClick={() => handleEdit(container)}
            icon={<Edit size={14} />}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDelete(container)}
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
          <h1 className="text-2xl font-bold text-primary">Containers</h1>
          <p className="text-muted">Manage organizational containers</p>
        </div>
        <Button
          variant="primary"
          onClick={handleCreate}
          icon={<Plus size={16} />}
        >
          Add Container
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="row">
            <div className="col-6">
              <div className="form-group">
                <label className="form-label">Type</label>
                <select
                  className="form-input form-select"
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                >
                  <option value="">All Types</option>
                  <option value="office">Office</option>
                  <option value="team">Team</option>
                  <option value="physical">Physical</option>
                </select>
              </div>
            </div>
            <div className="col-6">
              <div className="form-group">
                <label className="form-label">Search</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search by name or description..."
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
          <h3 className="text-lg font-semibold">Container List</h3>
        </CardHeader>
        <CardBody>
          <Table
            data={containers}
            columns={columns}
            loading={loading}
            emptyMessage="No containers found"
          />
        </CardBody>
      </Card>

      {/* Form Modal */}
      {showForm && (
        <ContainerForm
          container={editingContainer}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingContainer(null);
          }}
        />
      )}
    </div>
  );
};

export default ContainerList;
