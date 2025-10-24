import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TreePine, Building, Users, CheckSquare, BarChart3, Home, UserPlus, Shield, UserCog, Settings } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Sidebar = () => {
  const location = useLocation();
  const { user, loading, isAdmin, hasPermission } = useAuth();

  // Admin navigation items
  const adminNavItems = [
    {
      path: '/dashboard',
      label: 'Admin Dashboard',
      icon: <BarChart3 size={20} />,
      description: 'System overview and analytics',
      adminOnly: true
    },
    {
      path: '/tree',
      label: 'Organizational Tree',
      icon: <TreePine size={20} />,
      description: 'Manage company structure'
    },
    {
      path: '/containers',
      label: 'Offices & Departments',
      icon: <Building size={20} />,
      description: 'Manage organizational units'
    },
    {
      path: '/nodes',
      label: 'Roles & Positions',
      icon: <Users size={20} />,
      description: 'Manage roles and employees'
    },
    {
      path: '/tasks',
      label: 'Tasks & Projects',
      icon: <CheckSquare size={20} />,
      description: 'Oversee all tasks and projects'
    },
    {
      path: '/users',
      label: 'User Management',
      icon: <UserCog size={20} />,
      description: 'Create and manage users',
      adminOnly: true
    },
    {
      path: '/reports',
      label: 'Reports & Analytics',
      icon: <Shield size={20} />,
      description: 'System reports and insights',
      adminOnly: true
    }
  ];

  // Worker navigation items
  const workerNavItems = [
    {
      path: '/dashboard',
      label: 'My Dashboard',
      icon: <BarChart3 size={20} />,
      description: 'Personal overview and tasks'
    },
    {
      path: '/tree',
      label: 'Company Structure',
      icon: <TreePine size={20} />,
      description: 'View organizational structure'
    },
    {
      path: '/tasks',
      label: 'My Tasks',
      icon: <CheckSquare size={20} />,
      description: 'View and manage my tasks'
    },
    {
      path: '/profile',
      label: 'My Profile',
      icon: <Users size={20} />,
      description: 'View and update my profile'
    }
  ];

  // Get navigation items based on user type
  const getNavItems = () => {
    // If no user is logged in, show basic navigation
    if (!user) {
      console.log('No user logged in, showing basic navigation');
      return [
        {
          path: '/tree',
          label: 'Organizational Tree',
          icon: <TreePine size={20} />,
          description: 'View company structure'
        },
        {
          path: '/containers',
          label: 'Offices & Departments',
          icon: <Building size={20} />,
          description: 'View organizational units'
        },
        {
          path: '/nodes',
          label: 'Roles & Positions',
          icon: <Users size={20} />,
          description: 'View roles and employees'
        },
        {
          path: '/tasks',
          label: 'Tasks & Projects',
          icon: <CheckSquare size={20} />,
          description: 'View tasks and projects'
        }
      ];
    }

    if (isAdmin()) {
      return adminNavItems.filter(item => 
        !item.adminOnly || hasPermission('canManageSystem')
      );
    } else {
      return workerNavItems;
    }
  };

  const navItems = getNavItems();
  console.log('Sidebar navItems:', navItems);

  const isActive = (path) => {
    if (path === '/tree') {
      return location.pathname === '/tree' || location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  // Show loading state
  if (loading) {
    return (
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <TreePine size={24} className="sidebar-brand-icon" />
            <span className="sidebar-brand-text">Orgness</span>
          </div>
        </div>
        <div className="p-4 text-center text-muted">
          Loading navigation...
        </div>
      </div>
    );
  }

  return (
    <div className="sidebar">
      {/* Logo/Brand */}
      <div className="sidebar-header">
        <div className="sidebar-brand">
          <TreePine size={24} className="sidebar-brand-icon" />
          <span className="sidebar-brand-text">Orgness</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <ul className="sidebar-nav-list">
          {navItems.map((item) => (
            <li key={item.path} className="sidebar-nav-item">
              <Link
                to={item.path}
                className={`sidebar-nav-link ${isActive(item.path) ? 'active' : ''}`}
                title={item.description}
              >
                <div className="sidebar-nav-icon">
                  {item.icon}
                </div>
                <div className="sidebar-nav-content">
                  <span className="sidebar-nav-label">{item.label}</span>
                  <span className="sidebar-nav-description">{item.description}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
