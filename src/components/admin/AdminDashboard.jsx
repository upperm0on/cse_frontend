import React, { useState, useEffect } from 'react';
import { Shield, Users, Building, CheckSquare, TrendingUp, AlertTriangle, UserPlus, Settings, BarChart3, Activity } from 'lucide-react';
import { Card, CardHeader, CardBody } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../contexts/AuthContext';
import { containerService, nodeService, taskService, handleApiError } from '../../services/api';

const AdminDashboard = () => {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState({
    totalContainers: 0,
    totalNodes: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0,
    assignedUsers: 0,
    unassignedRoles: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    if (isAdmin()) {
      loadAdminData();
    }
  }, [isAdmin]);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load all data
      const [containers, nodes, tasks] = await Promise.all([
        containerService.getAll(),
        nodeService.getAll(),
        taskService.getAll()
      ]);

      // Calculate stats
      const now = new Date();
      const overdueTasks = tasks.filter(task => 
        !task.is_completed && 
        task.due_date && 
        new Date(task.due_date) < now
      );

      const assignedUsers = nodes.filter(node => node.individual).length;
      const unassignedRoles = nodes.filter(node => !node.individual).length;

      setStats({
        totalContainers: containers.length,
        totalNodes: nodes.length,
        totalTasks: tasks.length,
        completedTasks: tasks.filter(task => task.is_completed).length,
        pendingTasks: tasks.filter(task => !task.is_completed).length,
        overdueTasks: overdueTasks.length,
        assignedUsers,
        unassignedRoles
      });

      // Generate recent activity (mock data for now)
      setRecentActivity([
        { id: 1, type: 'user_created', message: 'New user "John Doe" created', time: '2 hours ago' },
        { id: 2, type: 'task_completed', message: 'Task "Project Setup" completed by Jane Smith', time: '4 hours ago' },
        { id: 3, type: 'role_assigned', message: 'Role "Software Engineer" assigned to Mike Johnson', time: '6 hours ago' },
        { id: 4, type: 'container_created', message: 'New department "Marketing" created', time: '1 day ago' }
      ]);

    } catch (err) {
      const errorObj = handleApiError(err);
      setError(errorObj.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin()) {
    return (
      <div className="text-center py-8">
        <Shield size={48} className="mx-auto text-muted mb-4" />
        <h2 className="text-xl font-semibold text-primary mb-2">Access Denied</h2>
        <p className="text-muted">This dashboard is for administrators only.</p>
      </div>
    );
  }

  if (loading) return <div className="text-center text-muted py-8">Loading admin dashboard...</div>;
  if (error) return <div className="text-center text-danger py-8">Error: {error}</div>;

  return (
    <div className="space-y-6 p-6">
      {/* Welcome Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <Shield size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
              <p className="text-muted">System overview and management controls</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <Building size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Departments</p>
              <p className="text-primary text-2xl font-bold">{stats.totalContainers}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <Users size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Total Roles</p>
              <p className="text-primary text-2xl font-bold">{stats.totalNodes}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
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
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-muted text-sm">Completion Rate</p>
              <p className="text-primary text-2xl font-bold">
                {stats.totalTasks > 0 ? Math.round((stats.completedTasks / stats.totalTasks) * 100) : 0}%
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* System Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold text-primary">User Management</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted">Assigned Users</span>
                <Badge variant="success">{stats.assignedUsers}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Unassigned Roles</span>
                <Badge variant={stats.unassignedRoles > 0 ? 'warning' : 'success'}>
                  {stats.unassignedRoles}
                </Badge>
              </div>
              <div className="pt-4">
                <Button variant="primary" size="sm" className="w-full">
                  <UserPlus size={16} className="mr-2" />
                  Create New User
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-bold text-primary">Task Status</h2>
          </CardHeader>
          <CardBody>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted">Completed Tasks</span>
                <Badge variant="success">{stats.completedTasks}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Pending Tasks</span>
                <Badge variant="warning">{stats.pendingTasks}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted">Overdue Tasks</span>
                <Badge variant={stats.overdueTasks > 0 ? 'danger' : 'success'}>
                  {stats.overdueTasks}
                </Badge>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-bold text-primary">Quick Actions</h2>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <UserPlus size={24} className="mb-2" />
              <span>Create User</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <Building size={24} className="mb-2" />
              <span>Manage Departments</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <Users size={24} className="mb-2" />
              <span>Manage Roles</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col items-center justify-center">
              <Settings size={24} className="mb-2" />
              <span>System Settings</span>
            </Button>
          </div>
        </CardBody>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-primary">Recent Activity</h2>
            <Button variant="outline" size="sm">
              <Activity size={16} className="mr-2" />
              View All
            </Button>
          </div>
        </CardHeader>
        <CardBody>
          <div className="space-y-4">
            {recentActivity.map(activity => (
              <div key={activity.id} className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                  <BarChart3 size={16} />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-primary">{activity.message}</p>
                  <p className="text-xs text-muted">{activity.time}</p>
                </div>
                <Badge variant="outline" size="sm">
                  {activity.type.replace('_', ' ')}
                </Badge>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* System Alerts */}
      {stats.overdueTasks > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle size={20} className="text-yellow-600" />
              <h2 className="text-xl font-bold text-primary">System Alerts</h2>
            </div>
          </CardHeader>
          <CardBody>
            <div className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertTriangle size={20} className="text-yellow-600" />
              <div>
                <p className="font-semibold text-yellow-800">
                  {stats.overdueTasks} overdue task{stats.overdueTasks > 1 ? 's' : ''} require attention
                </p>
                <p className="text-sm text-yellow-700">
                  Review and reassign overdue tasks to maintain productivity.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};

export default AdminDashboard;
