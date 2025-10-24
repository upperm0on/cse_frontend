import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import ContainerList from './components/containers/ContainerList';
import ContainerView from './components/containers/ContainerView';
import NodeList from './components/nodes/NodeList';
import TaskList from './components/tasks/TaskList';
import Dashboard from './components/Dashboard';
import OrganizationalTree from './components/OrganizationalTree';
import UserManagement from './components/admin/UserManagement';

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen">
          <Router>
            <Layout>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/tree" element={<OrganizationalTree />} />
                <Route path="/containers" element={<ContainerList />} />
                <Route path="/containers/:id" element={<ContainerView />} />
                <Route path="/nodes" element={<NodeList />} />
                <Route path="/tasks" element={<TaskList />} />
                <Route path="/users" element={<UserManagement />} />
                <Route path="/reports" element={<div className="text-center py-8"><h2 className="text-xl font-semibold text-primary">Reports & Analytics</h2><p className="text-muted">Coming soon...</p></div>} />
                <Route path="/profile" element={<div className="text-center py-8"><h2 className="text-xl font-semibold text-primary">My Profile</h2><p className="text-muted">Coming soon...</p></div>} />
              </Routes>
            </Layout>
          </Router>
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;