import React from 'react';
import Sidebar from './Sidebar';
import Navigation from './Navigation';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-primary">
      <Sidebar />
      <div className="main-content">
        <Navigation />
        <main className="container py-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
