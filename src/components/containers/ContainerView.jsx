import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building, Users, CheckSquare, Plus, Edit, Trash2 } from 'lucide-react';
import { containerService, nodeService, taskService, handleApiError } from '../../services/api';
import { Card, CardHeader, CardBody } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

const ContainerView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [container, setContainer] = useState(null);
  const [subContainers, setSubContainers] = useState([]);
  const [nodes, setNodes] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      loadContainerData();
    }
  }, [id]);

  const loadContainerData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load container details
      const container = await containerService.getById(id);
      setContainer(container);

      // Load sub-containers
      const subContainers = await containerService.getAll({ parent_office: id });
      setSubContainers(subContainers);

      // Load nodes in this container
      const nodes = await nodeService.getAll({ container: id });
      setNodes(nodes);

      // Load tasks for all nodes in this container
      const nodeIds = nodes.map(node => node.id);
      if (nodeIds.length > 0) {
        const tasks = await taskService.getAll({ node__in: nodeIds.join(',') });
        setTasks(tasks);
      }

    } catch (err) {
      const errorObj = handleApiError(err);
      setError(errorObj.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleEditContainer = () => {
    navigate(`/containers/${id}/edit`);
  };

  const handleDeleteContainer = async () => {
    if (window.confirm(`Are you sure you want to delete "${container.name}"?`)) {
      try {
        await containerService.delete(id);
        navigate('/tree');
      } catch (err) {
        setError(handleApiError(err));
      }
    }
  };

  const handleAddSubContainer = () => {
    navigate(`/containers/create?parent=${id}`);
  };

  const handleAddNode = () => {
    navigate(`/nodes/create?container=${id}`);
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '50vh',
        fontSize: '1.125rem',
        color: 'var(--text-muted)'
      }}>
        Loading container details...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '50vh',
        textAlign: 'center'
      }}>
        <p style={{ 
          color: 'var(--danger-color)', 
          fontSize: '1.125rem',
          marginBottom: '1rem'
        }}>
          {error.message}
        </p>
        <Button onClick={loadContainerData}>
          Retry
        </Button>
      </div>
    );
  }

  if (!container) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '50vh',
        fontSize: '1.125rem',
        color: 'var(--text-muted)'
      }}>
        Container not found
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: '2rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Button
            onClick={() => navigate('/tree')}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              padding: '0.5rem 1rem'
            }}
          >
            <ArrowLeft size={16} />
            Back to Tree
          </Button>
          <div>
            <h1 style={{ 
              fontSize: '2rem', 
              fontWeight: '700', 
              color: 'var(--text-primary)',
              margin: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Building size={24} />
              {container.name}
            </h1>
            <p style={{ 
              color: 'var(--text-muted)', 
              fontSize: '1rem',
              margin: '0.5rem 0 0 0'
            }}>
              {container.description || 'No description'}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button onClick={handleEditContainer} variant="outline">
            <Edit size={16} />
            Edit
          </Button>
          <Button onClick={handleDeleteContainer} variant="danger">
            <Trash2 size={16} />
            Delete
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <Card>
          <CardBody style={{ textAlign: 'center', padding: '1.5rem' }}>
            <Building size={32} style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }} />
            <h3 style={{ fontSize: '2rem', fontWeight: '700', margin: '0 0 0.25rem 0' }}>
              {subContainers.length}
            </h3>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Sub Offices</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody style={{ textAlign: 'center', padding: '1.5rem' }}>
            <Users size={32} style={{ color: 'var(--success-color)', marginBottom: '0.5rem' }} />
            <h3 style={{ fontSize: '2rem', fontWeight: '700', margin: '0 0 0.25rem 0' }}>
              {nodes.length}
            </h3>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Roles</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody style={{ textAlign: 'center', padding: '1.5rem' }}>
            <CheckSquare size={32} style={{ color: 'var(--warning-color)', marginBottom: '0.5rem' }} />
            <h3 style={{ fontSize: '2rem', fontWeight: '700', margin: '0 0 0.25rem 0' }}>
              {tasks.length}
            </h3>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Tasks</p>
          </CardBody>
        </Card>
      </div>

      {/* Sub Offices */}
      <Card style={{ marginBottom: '2rem' }}>
        <CardHeader>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Building size={20} />
              <h2 style={{ margin: 0 }}>Sub Offices ({subContainers.length})</h2>
            </div>
            <Button onClick={handleAddSubContainer} size="sm">
              <Plus size={16} />
              Add Office
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          {subContainers.length > 0 ? (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
              gap: '1rem' 
            }}>
              {subContainers.map(subContainer => (
                <div key={subContainer.id} style={{
                  padding: '1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  background: 'var(--glass-bg)'
                }}>
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>{subContainer.name}</h4>
                  <p style={{ 
                    color: 'var(--text-muted)', 
                    fontSize: '0.875rem',
                    margin: 0 
                  }}>
                    {subContainer.description || 'No description'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ 
              color: 'var(--text-muted)', 
              textAlign: 'center',
              padding: '2rem'
            }}>
              No sub offices found
            </p>
          )}
        </CardBody>
      </Card>

      {/* Roles */}
      <Card style={{ marginBottom: '2rem' }}>
        <CardHeader>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Users size={20} />
              <h2 style={{ margin: 0 }}>Roles ({nodes.length})</h2>
            </div>
            <Button onClick={handleAddNode} size="sm">
              <Plus size={16} />
              Add Role
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          {nodes.length > 0 ? (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
              gap: '1rem' 
            }}>
              {nodes.map(node => (
                <div key={node.id} style={{
                  padding: '1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  background: 'var(--glass-bg)'
                }}>
                  <h4 style={{ margin: '0 0 0.5rem 0' }}>{node.role}</h4>
                  <p style={{ 
                    color: 'var(--text-muted)', 
                    fontSize: '0.875rem',
                    margin: '0 0 0.5rem 0' 
                  }}>
                    {node.description || 'No description'}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Badge variant="info">{node.individual}</Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ 
              color: 'var(--text-muted)', 
              textAlign: 'center',
              padding: '2rem'
            }}>
              No roles found
            </p>
          )}
        </CardBody>
      </Card>

      {/* Tasks */}
      <Card>
        <CardHeader>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckSquare size={20} />
            <h2 style={{ margin: 0 }}>Tasks ({tasks.length})</h2>
          </div>
        </CardHeader>
        <CardBody>
          {tasks.length > 0 ? (
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
              gap: '1rem' 
            }}>
              {tasks.map(task => (
                <div key={task.id} style={{
                  padding: '1rem',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  background: 'var(--glass-bg)'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    marginBottom: '0.5rem'
                  }}>
                    <h4 style={{ margin: 0 }}>{task.title}</h4>
                    <Badge variant={task.is_completed ? 'success' : 'warning'}>
                      {task.is_completed ? 'Completed' : 'Pending'}
                    </Badge>
                  </div>
                  <p style={{ 
                    color: 'var(--text-muted)', 
                    fontSize: '0.875rem',
                    margin: '0 0 0.5rem 0' 
                  }}>
                    {task.description || 'No description'}
                  </p>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    fontSize: '0.875rem',
                    color: 'var(--text-muted)'
                  }}>
                    <span>Assigned to: {task.assigned_to}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ 
              color: 'var(--text-muted)', 
              textAlign: 'center',
              padding: '2rem'
            }}>
              No tasks found
            </p>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default ContainerView;
