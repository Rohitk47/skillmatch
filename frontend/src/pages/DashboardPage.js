import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { userAPI, aiAPI, jobAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const StatCard = ({ icon, label, value, sub, color = '#6366f1' }) => (
  <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 20, transition: 'border-color 0.2s' }}
    onMouseEnter={e => e.currentTarget.style.borderColor = '#334155'}
    onMouseLeave={e => e.currentTarget.style.borderColor = '#1e293b'}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6 }}>{label}</p>
        <p style={{ fontSize: '1.8rem', fontWeight: 800, color }}>{value}</p>
        {sub && <p style={{ fontSize: '0.75rem', color: '#475569', marginTop: 4 }}>{sub}</p>}
      </div>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>{icon}</div>
    </div>
  </div>
);

const QuickAction = ({ to, icon, label, desc, color }) => (
  <Link to={to} style={{ textDecoration: 'none' }}>
    <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, padding: 18, transition: 'all 0.2s', cursor: 'pointer' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = '#1e293b'; e.currentTarget.style.transform = 'translateY(0)'; }}>
      <div style={{ fontSize: '1.6rem', marginBottom: 10 }}>{icon}</div>
      <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: '0.78rem', color: '#94a3b8', lineHeight: 1.4 }}>{desc}</div>
    </div>
  </Link>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [dashRes, matchRes] = await Promise.all([userAPI.getDashboard(), aiAPI.getJobMatches()]);
        setStats(dashRes.data.stats);
        setMatches(matchRes.data.matches?.slice(0, 4) || []);
      } catch { toast.error('Failed to load dashboard'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const quickActions = [
    { to: '/skill-gap', icon: '🎯', label: 'Analyze Skill Gap', desc: 'Compare your skills to a job requirement', color: '#6366f1' },
    { to: '/mock-interview', icon: '🎤', label: 'Mock Interview', desc: 'Practice with AI-generated questions', color: '#8b5cf6' },
    { to: '/resume-improve', icon: '📄', label: 'Improve Resume', desc: 'Boost your ATS score with AI', color: '#06b6d4' },
    { to: '/career-path', icon: '🚀', label: 'Career Prediction', desc: 'See your best career paths', color: '#f59e0b' },
    { to: '/tests', icon: '✅', label: 'Skill Tests', desc: 'Prove your skills and earn badges', color: '#22c55e' },
    { to: '/portfolio', icon: '🌐', label: 'Build Portfolio', desc: 'AI-generated portfolio website', color: '#ec4899' },
  ];

  return (
    <Layout>
      <div style={{ maxWidth: 1100, margin: '0 auto' }} className="animate-fade-in">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: '1.7rem', fontWeight: 800 }}>
              Hey {user?.name?.split(' ')[0]} 👋
            </h1>
            <p style={{ color: '#94a3b8', marginTop: 4, fontSize: '0.9rem' }}>
              {user?.streak > 0 ? `🔥 ${user.streak}-day streak! Keep it up!` : 'Welcome back to SkillMatch!'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/jobs" className="btn-secondary" style={{ textDecoration: 'none', fontSize: '0.85rem' }}>Browse Jobs</Link>
            <Link to="/profile" className="btn-primary" style={{ textDecoration: 'none', fontSize: '0.85rem' }}>Edit Profile</Link>
          </div>
        </div>

        {/* Profile completion banner */}
        {stats && stats.profileCompletion < 80 && (
          <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, padding: '14px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: 6 }}>Complete your profile to get better matches</div>
              <div className="progress-bar" style={{ width: '100%', maxWidth: 300 }}>
                <div className="progress-fill" style={{ width: `${stats.profileCompletion}%` }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: 4 }}>{stats.profileCompletion}% complete</div>
            </div>
            <Link to="/profile" className="btn-primary" style={{ textDecoration: 'none', fontSize: '0.8rem', padding: '8px 16px' }}>Complete Profile →</Link>
          </div>
        )}

        {/* Stats grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
            {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton" style={{ height: 90 }} />)}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }} className="stagger-children">
            <StatCard icon="⭐" label="Total Points" value={stats?.points || 0} sub="Keep earning!" color="#f59e0b" />
            <StatCard icon="🎯" label="Level" value={stats?.level || 1} sub={`${stats?.nextLevelPoints || 100} pts to next`} color="#6366f1" />
            <StatCard icon="🔥" label="Day Streak" value={stats?.streak || 0} sub="Login daily!" color="#ef4444" />
            <StatCard icon="🏅" label="Badges" value={stats?.badges || 0} sub="Collected" color="#8b5cf6" />
            <StatCard icon="💼" label="Applied Jobs" value={stats?.appliedJobs || 0} sub="Total applications" color="#06b6d4" />
            <StatCard icon="🛠️" label="Skills Added" value={stats?.skills || 0} sub="On your profile" color="#22c55e" />
          </div>
        )}

        {/* Quick Actions */}
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontWeight: 700, marginBottom: 16, fontSize: '1.1rem' }}>🤖 AI Tools</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
            {quickActions.map(a => <QuickAction key={a.to} {...a} />)}
          </div>
        </div>

        {/* AI Job Matches */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontWeight: 700, fontSize: '1.1rem' }}>🎯 Your Top Job Matches</h2>
            <Link to="/jobs" style={{ fontSize: '0.82rem', color: '#6366f1', textDecoration: 'none' }}>View all →</Link>
          </div>
          {matches.length === 0 ? (
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 40, textAlign: 'center' }}>
              <p style={{ fontSize: '2rem', marginBottom: 12 }}>🎯</p>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Add skills to your profile to see AI-matched jobs</p>
              <Link to="/profile" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex', marginTop: 16, padding: '8px 20px', fontSize: '0.85rem' }}>Add Skills</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
              {matches.map(({ job, matchScore, matchedSkills }) => {
                const scoreColor = matchScore >= 70 ? '#22c55e' : matchScore >= 40 ? '#f59e0b' : '#ef4444';
                return (
                  <Link key={job._id} to={`/jobs/${job._id}`} style={{ textDecoration: 'none' }}>
                    <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, padding: 18, transition: 'all 0.2s' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = '#1e293b'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 2 }}>{job.title}</div>
                          <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{job.company} · {job.location}</div>
                        </div>
                        <div style={{ textAlign: 'center', background: `${scoreColor}15`, border: `1px solid ${scoreColor}40`, borderRadius: 8, padding: '4px 10px', flexShrink: 0 }}>
                          <div style={{ fontSize: '0.85rem', fontWeight: 700, color: scoreColor }}>{matchScore}%</div>
                          <div style={{ fontSize: '0.6rem', color: '#475569' }}>match</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {matchedSkills?.slice(0, 3).map(s => (
                          <span key={s} style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: 20, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)', color: '#86efac' }}>✓ {s}</span>
                        ))}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Badges */}
        {user?.badges?.length > 0 && (
          <div style={{ marginTop: 28 }}>
            <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 14 }}>🏅 Your Badges</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {user.badges.map((badge, i) => (
                <div key={i} title={badge.description} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 10, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem' }}>
                  <span style={{ fontSize: '1.2rem' }}>{badge.icon}</span>
                  <span style={{ fontWeight: 500 }}>{badge.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default DashboardPage;
