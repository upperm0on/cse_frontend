import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Check, X, Clock, User, Building } from 'lucide-react';
import { taskService, nodeService, containerService, handleApiError } from '../../services/api';
import { Card, CardHeader, CardBody } from '../ui/Card';
import { Button } from '../ui/Button';
import { Table } from '../ui/Table';
import { Badge } from '../ui/Badge';
import TaskForm from './TaskForm';

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [containers, setContainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState({
    is_completed: '',
    assigned_to: '',
    container: '',
    search: '',
  });
  

  // Load tasks, nodes, and containers
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [tasksData, nodesData, containersData] = await Promise.all([
        taskService.getAll(filters),
        nodeService.getAll(),
        containerService.getAll(),
      ]);
      
      setTasks(tasksData);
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
      if (editingTask) {
        await taskService.update(editingTask.id, formData);
      } else {
        await taskService.create(formData);
      }
      setShowForm(false);
      setEditingTask(null);
      loadData();
    } catch (err) {
      throw handleApiError(err);
    }
  };

  // Handle edit
  const handleEdit = (task) => {
    setEditingTask(task);
    // Small delay to ensure refs are set
    setTimeout(() => {
      setShowForm(true);
    }, 10);
  };

  // Handle create
  const handleCreate = () => {
    setEditingTask(null);
    // Small delay to ensure refs are set
    setTimeout(() => {
      setShowForm(true);
    }, 10);
  };


  // Handle delete
  const handleDelete = async (task) => {
    if (window.confirm(`Are you sure you want to delete the task "${task.title}"?`)) {
      try {
        await taskService.delete(task.id);
        loadData();
      } catch (err) {
        setError(handleApiError(err));
      }
    }
  };



  // Handle complete/uncomplete
  const handleToggleComplete = async (task) => {
    try {
      if (task.is_completed) {
        await taskService.uncomplete(task.id);
      } else {
        await taskService.complete(task.id);
      }
      loadData();
    } catch (err) {
      setError(handleApiError(err));
    }
  };

  // Get node name
  const getNodeName = (nodeId) => {
    const node = nodes.find(n => n.id === nodeId);
    return node ? node.role : 'Unknown';
  };

  // Get container name
  const getContainerName = (containerId) => {
    const container = containers.find(c => c.id === containerId);
    return container ? container.name : 'Unknown';
  };

  // Get user name from node
  const getUserName = (nodeId) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node || !node.individual) return 'Unassigned';
    const { first_name, last_name, username } = node.individual;
    const fullName = `${first_name || ''} ${last_name || ''}`.trim();
    return fullName || username;
  };

  // Table columns
  const columns = [
    {
      key: 'title',
      header: 'Title',
      width: '25%',
      render: (value, task) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{value}</span>
          {task.is_completed && (
            <Badge variant="success" size="sm">
              <Check size={12} />
              Completed
            </Badge>
          )}
        </div>
      ),
    },
    {
      key: 'assigned_to',
      header: 'Assigned To',
      width: '20%',
      render: (value) => (
        <div className="flex items-center gap-2">
          <User size={16} className="text-muted" />
          <div>
            <div className="font-medium">{getNodeName(value)}</div>
            <div className="text-sm text-muted">{getUserName(value)}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'container',
      header: 'Container',
      width: '15%',
      render: (_, task) => {
        const node = nodes.find(n => n.id === task.assigned_to);
        return (
          <div className="flex items-center gap-2">
            <Building size={16} className="text-muted" />
            <span>{node ? getContainerName(node.container) : 'Unknown'}</span>
          </div>
        );
      },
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
      key: 'created_at',
      header: 'Created',
      width: '10%',
      render: (value) => (
        <span className="text-sm text-muted">
          {new Date(value).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      width: '15%',
      render: (_, task) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={task.is_completed ? 'warning' : 'success'}
            onClick={() => handleToggleComplete(task)}
            icon={task.is_completed ? <X size={14} /> : <Check size={14} />}
          >
            {task.is_completed ? 'Undo' : 'Complete'}
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => handleEdit(task)}
            icon={<Edit size={14} />}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => handleDelete(task)}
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
          <h1 className="text-2xl font-bold text-primary">Tasks</h1>
          <p className="text-muted">Manage organizational tasks and assignments</p>
        </div>
        <Button
          variant="primary"
          onClick={handleCreate}
          icon={<Plus size={16} />}
        >
          Add Task
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardBody>
          <div className="row">
            <div className="col-3">
              <div className="form-group">
                <label className="form-label">Status</label>
                <select
                  className="form-input form-select"
                  value={filters.is_completed}
                  onChange={(e) => setFilters({ ...filters, is_completed: e.target.value })}
                >
                  <option value="">All Tasks</option>
                  <option value="false">Pending</option>
                  <option value="true">Completed</option>
                </select>
              </div>
            </div>
            <div className="col-3">
              <div className="form-group">
                <label className="form-label">Assigned To</label>
                <select
                  className="form-input form-select"
                  value={filters.assigned_to}
                  onChange={(e) => setFilters({ ...filters, assigned_to: e.target.value })}
                >
                  <option value="">All Nodes</option>
                  {nodes.map(node => (
                    <option key={node.id} value={node.id}>
                      {node.role}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="col-3">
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
            <div className="col-3">
              <div className="form-group">
                <label className="form-label">Search</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search by title or description..."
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
          <h3 className="text-lg font-semibold">Task List</h3>
        </CardHeader>
        <CardBody>
          <Table
            data={tasks}
            columns={columns}
            loading={loading}
            emptyMessage="No tasks found"
          />
        </CardBody>
      </Card>

      {/* Form Modal */}
      {showForm && (
        <TaskForm
          task={editingTask}
          nodes={nodes}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
        />
      )}
    </div>
  );
};

export default TaskList;
