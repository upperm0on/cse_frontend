import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import AdminDashboard from './admin/AdminDashboard';
import WorkerDashboard from './worker/WorkerDashboard';

const Dashboard = () => {
  const { isAdmin, isWorker, user } = useAuth();

  // Show login prompt when no user is authenticated
  if (!user) {
    return (
      <div className="text-center py-8">
        <div className="max-w-md mx-auto">
          <div className="p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
            <div className="mb-6">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-primary mb-2">Welcome to Orgness</h2>
              <p className="text-muted">Please log in to access your dashboard</p>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-muted">
                Click the <strong>"Login"</strong> button in the top navigation to get started.
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-muted">
                <span>👆</span>
                <span>Look for the Login button in the top-right corner</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show appropriate dashboard based on user type
  if (isAdmin()) {
    return <AdminDashboard />;
  } else if (isWorker()) {
    return <WorkerDashboard />;
  }

  // Fallback for unknown user types
  return (
    <div className="text-center py-8">
      <h2 className="text-xl font-semibold text-primary mb-2">Welcome!</h2>
      <p className="text-muted">Your dashboard is being prepared.</p>
    </div>
  );
};

export default Dashboard;