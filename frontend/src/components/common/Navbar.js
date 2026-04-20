import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => { if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const navLinks = isAuthenticated
    ? user?.role === 'recruiter'
      ? [{ to: '/recruiter', label: 'Dashboard' }, { to: '/jobs', label: 'Browse Jobs' }]
      : [{ to: '/dashboard', label: 'Dashboard' }, { to: '/jobs', label: 'Jobs' }, { to: '/skill-gap', label: 'Skill Gap' }, { to: '/mock-interview', label: 'Mock Interview' }, { to: '/career-path', label: 'Career Path' }, { to: '/tests', label: 'Skill Tests' }]
    : [{ to: '/jobs', label: 'Browse Jobs' }, { to: '/login', label: 'Login' }];

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{ background: 'rgba(10,15,30,0.9)', borderBottom: '1px solid #1e293b', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 40 }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18, color: 'white' }}>S</div>
          <span style={{ fontWeight: 700, fontSize: '1.2rem', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>SkillMatch</span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="hide-mobile">
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} style={{
              padding: '6px 14px', borderRadius: 8, textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500,
              color: isActive(link.to) ? '#6366f1' : '#94a3b8',
              background: isActive(link.to) ? 'rgba(99,102,241,0.1)' : 'transparent',
              transition: 'all 0.2s'
            }}>{link.label}</Link>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {isAuthenticated ? (
            <div ref={profileRef} style={{ position: 'relative' }}>
              <button onClick={() => setProfileOpen(!profileOpen)}
                style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#1e293b', border: '1px solid #334155', borderRadius: 10, padding: '6px 12px', cursor: 'pointer', color: '#f1f5f9' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', color: 'white' }}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span style={{ fontSize: '0.875rem', fontWeight: 500 }} className="hide-mobile">{user?.name?.split(' ')[0]}</span>
                <span style={{ fontSize: '0.7rem', color: '#6366f1' }}>Lv.{user?.level || 1}</span>
              </button>

              {profileOpen && (
                <div style={{ position: 'absolute', right: 0, top: '110%', background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, padding: 8, minWidth: 200, boxShadow: '0 20px 60px rgba(0,0,0,0.5)', zIndex: 50 }}>
                  <div style={{ padding: '10px 12px', borderBottom: '1px solid #1e293b', marginBottom: 4 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user?.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{user?.email}</div>
                    <div style={{ fontSize: '0.75rem', color: '#6366f1', marginTop: 4 }}>⭐ {user?.points || 0} pts · 🔥 {user?.streak || 0} streak</div>
                  </div>
                  {[
                    { to: '/profile', label: '👤 My Profile' },
                    { to: '/leaderboard', label: '🏆 Leaderboard' },
                    { to: '/portfolio', label: '🌐 Portfolio' },
                  ].map(item => (
                    <Link key={item.to} to={item.to} onClick={() => setProfileOpen(false)}
                      style={{ display: 'block', padding: '8px 12px', borderRadius: 8, textDecoration: 'none', color: '#94a3b8', fontSize: '0.875rem', transition: 'all 0.2s' }}
                      onMouseEnter={e => { e.target.style.background = '#1e293b'; e.target.style.color = '#f1f5f9'; }}
                      onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = '#94a3b8'; }}>
                      {item.label}
                    </Link>
                  ))}
                  <button onClick={() => { logout(); setProfileOpen(false); navigate('/'); }}
                    style={{ width: '100%', textAlign: 'left', padding: '8px 12px', borderRadius: 8, background: 'transparent', border: 'none', color: '#ef4444', fontSize: '0.875rem', cursor: 'pointer', marginTop: 4, fontFamily: 'inherit' }}>
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/login" style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid #1e293b', color: '#94a3b8', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 }}>Login</Link>
              <Link to="/signup" style={{ padding: '8px 16px', borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 600 }}>Sign Up</Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button onClick={() => setMenuOpen(!menuOpen)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4, display: 'none' }} className="show-mobile">☰</button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div style={{ background: '#0f172a', borderTop: '1px solid #1e293b', padding: '12px 24px' }}>
          {navLinks.map(link => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
              style={{ display: 'block', padding: '10px 0', color: '#94a3b8', textDecoration: 'none', borderBottom: '1px solid #1e293b', fontSize: '0.9rem' }}>
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
