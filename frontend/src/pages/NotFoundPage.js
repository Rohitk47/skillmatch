import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';

const NotFoundPage = () => (
  <div style={{ minHeight: '100vh', background: '#0a0f1e' }}>
    <Navbar />
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 64px)', textAlign: 'center', padding: 24 }}>
      <div style={{ fontSize: '6rem', marginBottom: 20 }}>🔍</div>
      <h1 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: 12 }}>404</h1>
      <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: 32 }}>Page not found. This route doesn't exist!</p>
      <div style={{ display: 'flex', gap: 12 }}>
        <Link to="/" className="btn-secondary" style={{ textDecoration: 'none' }}>← Home</Link>
        <Link to="/dashboard" className="btn-primary" style={{ textDecoration: 'none' }}>Go to Dashboard</Link>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
