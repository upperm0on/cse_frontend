import React, { useState, useEffect } from 'react';
import { CheckSquare, Clock, User, Building, TrendingUp, AlertCircle, Calendar, Target } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../contexts/AuthContext';
import { taskService, nodeService, containerService, handleApiError } from '../../services/api';

const WorkerDashboard = () => {
  const { user, isWorker } = useAuth();
  const [myTasks, setMyTasks] = useState([]);
  const [myNode, setMyNode] = useState(null);
  const [myContainer, setMyContainer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0
  });

  useEffect(() => {
    if (isWorker() && user) {
      loadWorkerData();
    }
  }, [isWorker, user]);

  const loadWorkerData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Find user's node/role
      const nodes = await nodeService.getAll();
      const userNode = nodes.find(node => node.individual === user.name);
      
      if (!userNode) {
        setError('No role assigned to you. Please contact your administrator.');
        return;
      }

      setMyNode(userNode);

      // Get user's container/department
      const containers = await containerService.getAll();
      const userContainer = containers.find(container => container.id === userNode.container);
      setMyContainer(userContainer);

      // Get user's tasks
      const tasks = await taskService.getAll();
      const userTasks = tasks.filter(task => task.assigned_to === user.name);
      setMyTasks(userTasks);

      // Calculate stats
      const now = new Date();
      const overdueTasks = userTasks.filter(task => 
        !task.is_completed && 
        task.due_date && 
        new Date(task.due_date) < now
      );

      setStats({
        totalTasks: userTasks.length,
        completedTasks: userTasks.filter(task => task.is_completed).length,
        pendingTasks: userTasks.filter(task => !task.is_completed).length,
        overdueTasks: overdueTasks.length
      });

    } catch (err) {
      const errorObj = handleApiError(err);
      setError(errorObj.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskToggle = async (taskId, isCompleted) => {
    try {
      await taskService.update(taskId, { is_completed: isCompleted });
      loadWorkerData(); // Refresh data
    } catch (err) {
      const errorObj = handleApiError(err);
      setError(errorObj.message || 'Failed to update task');
    }
  };

  if (!isWorker()) {
    return (
      <div className="text-center py-8">
        <AlertCircle size={48} className="mx-auto text-muted mb-4" />
        <h2 className="text-xl font-semibold text-primary mb-2">Access Denied</h2>
        <p className="text-muted">This dashboard is for workers only.</p>
      </div>
    );
  }

  if (loading) return <div className="text-center text-muted py-8">Loading your dashboard...</div>;
  if (error) return <div className="text-center text-danger py-8">Error: {error}</div>;

  return (
    <div className="space-y-6 p-6">
      {/* Welcome Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <User size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-primary">Welcome back, {user.name}!</h1>
              <p className="text-muted">
                {myNode?.role} • {myContainer?.name || 'No Department'}
              </p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <CheckSquare size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Total Tasks</p>
              <p className="text-primary text-2xl font-bold">{stats.totalTasks}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <Target size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Completed</p>
              <p className="text-primary text-2xl font-bold">{stats.completedTasks}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Pending</p>
              <p className="text-primary text-2xl font-bold">{stats.pendingTasks}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-red-100 text-red-600">
              <AlertCircle size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Overdue</p>
              <p className="text-primary text-2xl font-bold">{stats.overdueTasks}</p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-primary">Your Progress</h2>
        </CardHeader>
        <CardBody>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted">Task Completion</span>
              <span className="font-semibold text-primary">
                {stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${stats.totalTasks > 0 ? (stats.completedTasks / stats.totalTasks) * 100 : 0}%` 
                }}
              ></div>
            </div>
            <div className="flex justify-between text-sm text-muted">
              <span>{stats.completedTasks} completed</span>
              <span>{stats.pendingTasks} remaining</span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* My Tasks */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-primary">My Tasks ({myTasks.length})</h2>
            <Button variant="outline" size="sm">
              <Calendar size={16} className="mr-2" />
              View All Tasks
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          {myTasks.length === 0 ? (
            <div className="text-center py-8">
              <CheckSquare size={48} className="mx-auto text-muted mb-4" />
              <p className="text-muted">No tasks assigned to you yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {myTasks.slice(0, 5).map(task => (
                <div key={task.id} className="p-4 border rounded-lg">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <input
                          type="checkbox"
                          checked={task.is_completed}
                          onChange={(e) => handleTaskToggle(task.id, e.target.checked)}
                          className="w-4 h-4 text-primary rounded"
                        />
                        <h3 className="font-semibold text-primary">{task.title}</h3>
                        <Badge variant={task.is_completed ? 'success' : 'warning'}>
                          {task.is_completed ? 'Completed' : 'Pending'}
                        </Badge>
                      </div>
                      {task.description && (
                        <p className="text-muted text-sm mb-2">{task.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-sm text-muted">
                        <span>Assigned to: {task.assigned_to}</span>
                        {task.due_date && (
                          <span>Due: {new Date(task.due_date).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {myTasks.length > 5 && (
                <div className="text-center pt-4">
                  <Button variant="outline">
                    View {myTasks.length - 5} more tasks
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-primary">Quick Actions</h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <CheckSquare size={24} className="mb-2" />
              <span>View All Tasks</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <Building size={24} className="mb-2" />
              <span>Company Structure</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <User size={24} className="mb-2" />
              <span>My Profile</span>
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default WorkerDashboard;
