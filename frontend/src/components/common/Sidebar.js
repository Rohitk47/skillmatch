import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const jobseekerLinks = [
  { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { to: '/jobs', icon: '💼', label: 'Browse Jobs' },
  { to: '/skill-gap', icon: '🎯', label: 'Skill Gap AI' },
  { to: '/mock-interview', icon: '🎤', label: 'Mock Interview' },
  { to: '/resume-improve', icon: '📄', label: 'Resume AI' },
  { to: '/career-path', icon: '🚀', label: 'Career Path' },
  { to: '/tests', icon: '✅', label: 'Skill Tests' },
  { to: '/portfolio', icon: '🌐', label: 'Portfolio' },
  { to: '/leaderboard', icon: '🏆', label: 'Leaderboard' },
  { to: '/profile', icon: '👤', label: 'Profile' },
];

const recruiterLinks = [
  { to: '/recruiter', icon: '📊', label: 'Dashboard' },
  { to: '/recruiter/post-job', icon: '➕', label: 'Post Job' },
  { to: '/jobs', icon: '💼', label: 'All Jobs' },
  { to: '/profile', icon: '👤', label: 'Profile' },
];

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();
  const links = user?.role === 'recruiter' ? recruiterLinks : jobseekerLinks;

  return (
    <aside style={{
      width: 220, minHeight: 'calc(100vh - 64px)', background: '#0a0f1e',
      borderRight: '1px solid #1e293b', padding: '20px 12px', flexShrink: 0,
      position: 'sticky', top: 64, height: 'calc(100vh - 64px)', overflowY: 'auto'
    }} className="hide-mobile">
      {/* User mini card */}
      <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, padding: 14, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', flexShrink: 0 }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontWeight: 600, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize: '0.7rem', color: '#6366f1' }}>Level {user?.level || 1} · ⭐ {user?.points || 0}</div>
          </div>
        </div>
        {user?.streak > 0 && (
          <div style={{ marginTop: 10, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, padding: '4px 10px', fontSize: '0.75rem', color: '#f59e0b', textAlign: 'center' }}>
            🔥 {user.streak}-day streak!
          </div>
        )}
      </div>

      {/* Nav links */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {links.map(link => {
          const active = location.pathname === link.to;
          return (
            <Link key={link.to} to={link.to} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
              borderRadius: 8, textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500,
              color: active ? '#6366f1' : '#94a3b8',
              background: active ? 'rgba(99,102,241,0.1)' : 'transparent',
              borderLeft: active ? '2px solid #6366f1' : '2px solid transparent',
              transition: 'all 0.2s'
            }}>
              <span style={{ fontSize: '1rem' }}>{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
