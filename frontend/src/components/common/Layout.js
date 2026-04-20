import React from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import ChatBot from '../ai/ChatBot';
import { useAuth } from '../../context/AuthContext';

const Layout = ({ children, showSidebar = true }) => {
  const { isAuthenticated } = useAuth();
  return (
    <div style={{ minHeight: '100vh', background: '#0a0f1e' }}>
      <Navbar />
      <div style={{ display: 'flex', maxWidth: showSidebar ? '100%' : 1280, margin: showSidebar ? 0 : '0 auto' }}>
        {showSidebar && isAuthenticated && <Sidebar />}
        <main style={{ flex: 1, padding: '28px 28px', minWidth: 0, overflowX: 'hidden' }}>
          {children}
        </main>
      </div>
      {isAuthenticated && <ChatBot />}
    </div>
  );
};

export default Layout;
