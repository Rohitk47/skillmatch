import React from 'react';

const LoadingSpinner = ({ text = 'Loading...' }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 60, gap: 16 }}>
    <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #1e293b', borderTopColor: '#6366f1', animation: 'spin 0.8s linear infinite' }} />
    <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{text}</p>
  </div>
);

export const PageLoader = () => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0f1e' }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ width: 50, height: 50, borderRadius: '50%', border: '3px solid #1e293b', borderTopColor: '#6366f1', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
      <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontSize: '1.1rem', fontWeight: 600 }}>SkillMatch AI</div>
    </div>
  </div>
);

export default LoadingSpinner;
