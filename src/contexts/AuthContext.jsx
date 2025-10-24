import React, { createContext, useContext, useState, useEffect } from 'react';
import { nodeService, containerService } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState({
    canViewContainers: false,
    canEditContainers: false,
    canDeleteContainers: false,
    canViewNodes: false,
    canEditNodes: false,
    canDeleteNodes: false,
    canViewTasks: false,
    canEditTasks: false,
    canDeleteTasks: false,
    canViewTree: false,
    canEditTree: false,
    canDeleteTree: false,
    canCreateUsers: false,
    canManageUsers: false,
    canViewReports: false,
    canManageSystem: false,
  });

  // Load user from localStorage on mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          const userData = JSON.parse(savedUser);
          setUser(userData);
          await calculatePermissions(userData);
        }
      } catch (error) {
        console.error('Error loading user:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const calculatePermissions = async (userData) => {
    try {
      // Check if user is admin (special admin users)
      const adminUsers = ['admin', 'administrator', 'system admin', 'super admin'];
      const isAdmin = adminUsers.some(adminRole => 
        userData.role?.toLowerCase().includes(adminRole) || 
        userData.name?.toLowerCase().includes('admin')
      );

      if (isAdmin) {
        // Admin permissions - full access
        setPermissions({
          canViewContainers: true,
          canEditContainers: true,
          canDeleteContainers: true,
          canViewNodes: true,
          canEditNodes: true,
          canDeleteNodes: true,
          canViewTasks: true,
          canEditTasks: true,
          canDeleteTasks: true,
          canViewTree: true,
          canEditTree: true,
          canDeleteTree: true,
          canCreateUsers: true,
          canManageUsers: true,
          canViewReports: true,
          canManageSystem: true,
        });
        return;
      }

      // Get user's node/role information for workers
      const nodesResponse = await nodeService.getAll();
      const userNode = nodesResponse.find(node => node.individual === userData.name);
      
      if (!userNode) {
        // Default worker permissions - limited access
        setPermissions({
          canViewContainers: true,
          canEditContainers: false,
          canDeleteContainers: false,
          canViewNodes: true,
          canEditNodes: false,
          canDeleteNodes: false,
          canViewTasks: true,
          canEditTasks: true,
          canDeleteTasks: false,
          canViewTree: true,
          canEditTree: false,
          canDeleteTree: false,
          canCreateUsers: false,
          canManageUsers: false,
          canViewReports: false,
          canManageSystem: false,
        });
        return;
      }

      // Get user's container/department
      const containersResponse = await containerService.getAll();
      const userContainer = containersResponse.find(container => container.id === userNode.container);
      
      // Worker role-based permissions
      const role = userNode.role.toLowerCase();
      const department = userContainer?.type?.toLowerCase() || 'general';

      let newPermissions = {
        canViewContainers: true,
        canEditContainers: false,
        canDeleteContainers: false,
        canViewNodes: true,
        canEditNodes: false,
        canDeleteNodes: false,
        canViewTasks: true,
        canEditTasks: true,
        canDeleteTasks: false,
        canViewTree: true,
        canEditTree: false,
        canDeleteTree: false,
        canCreateUsers: false,
        canManageUsers: false,
        canViewReports: false,
        canManageSystem: false,
      };

      // Team Lead roles - more permissions
      if (role.includes('lead') || role.includes('supervisor') || role.includes('manager')) {
        newPermissions = {
          ...newPermissions,
          canEditContainers: department === 'team',
          canEditNodes: true,
          canEditTasks: true,
          canDeleteTasks: true,
          canEditTree: true,
          canViewReports: true,
        };
      }

      // HR roles - user management
      if (role.includes('hr') || role.includes('human resources')) {
        newPermissions = {
          ...newPermissions,
          canEditNodes: true,
          canDeleteNodes: true,
          canEditTasks: true,
          canEditTree: true,
          canCreateUsers: true,
          canManageUsers: true,
          canViewReports: true,
        };
      }

      setPermissions(newPermissions);
    } catch (error) {
      console.error('Error calculating permissions:', error);
    }
  };

  const login = async (userData) => {
    try {
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      await calculatePermissions(userData);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setPermissions({
      canViewContainers: false,
      canEditContainers: false,
      canDeleteContainers: false,
      canViewNodes: false,
      canEditNodes: false,
      canDeleteNodes: false,
      canViewTasks: false,
      canEditTasks: false,
      canDeleteTasks: false,
      canViewTree: false,
      canEditTree: false,
      canDeleteTree: false,
    });
    localStorage.removeItem('user');
  };

  const hasPermission = (permission) => {
    return permissions[permission] || false;
  };

  const isAdmin = () => {
    return permissions.canManageSystem && permissions.canCreateUsers;
  };

  const isWorker = () => {
    return !isAdmin();
  };

  const getUserType = () => {
    return isAdmin() ? 'admin' : 'worker';
  };

  const value = {
    user,
    loading,
    permissions,
    login,
    logout,
    hasPermission,
    isAdmin,
    isWorker,
    getUserType,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
