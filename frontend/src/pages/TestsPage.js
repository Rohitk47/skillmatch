// TestsPage.js
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { testAPI } from '../services/api';
import toast from 'react-hot-toast';

const diffColors = { beginner: '#22c55e', intermediate: '#f59e0b', advanced: '#ef4444' };

export const TestsPage = () => {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    testAPI.getTests().then(r => setTests(r.data.tests)).catch(() => toast.error('Failed to load tests')).finally(() => setLoading(false));
  }, []);

  const seed = async () => {
    try { await testAPI.seedTests(); const r = await testAPI.getTests(); setTests(r.data.tests); toast.success('Sample tests added!'); }
    catch { toast.error('Seed failed'); }
  };

  const filtered = filter ? tests.filter(t => t.skill.toLowerCase().includes(filter.toLowerCase()) || t.difficulty === filter) : tests;

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>✅ Skill Tests</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Prove your skills and earn badges & points</p>
          </div>
          <button onClick={seed} className="btn-secondary" style={{ fontSize: '0.85rem' }}>🌱 Load Demo Tests</button>
        </div>

        <div style={{ marginBottom: 20, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <input className="input-field" placeholder="🔍 Search by skill..." value={filter} onChange={e => setFilter(e.target.value)} style={{ flex: 1, minWidth: 200 }} />
          {['beginner', 'intermediate', 'advanced'].map(d => (
            <button key={d} onClick={() => setFilter(filter === d ? '' : d)}
              style={{ padding: '10px 14px', borderRadius: 8, border: `1px solid ${filter === d ? diffColors[d] : '#1e293b'}`, background: filter === d ? `${diffColors[d]}15` : 'transparent', color: filter === d ? diffColors[d] : '#94a3b8', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 500, transition: 'all 0.2s' }}>
              {d}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 16 }}>
            {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 180, borderRadius: 14 }} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60 }}>
            <p style={{ fontSize: '2.5rem', marginBottom: 16 }}>📝</p>
            <p style={{ color: '#94a3b8' }}>No tests found. Click "Load Demo Tests" to get started!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }} className="stagger-children">
            {filtered.map(test => (
              <Link key={test._id} to={`/tests/${test._id}`} style={{ textDecoration: 'none' }}>
                <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22, transition: 'all 0.2s', height: '100%', display: 'flex', flexDirection: 'column', gap: 12 }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#1e293b'; e.currentTarget.style.transform = 'translateY(0)'; }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h3 style={{ fontWeight: 700, marginBottom: 4 }}>{test.title}</h3>
                      <p style={{ fontSize: '0.8rem', color: '#6366f1' }}>🛠️ {test.skill}</p>
                    </div>
                    <span style={{ fontSize: '0.72rem', padding: '3px 10px', borderRadius: 10, background: `${diffColors[test.difficulty]}15`, color: diffColors[test.difficulty], border: `1px solid ${diffColors[test.difficulty]}30`, flexShrink: 0 }}>{test.difficulty}</span>
                  </div>
                  {test.description && <p style={{ color: '#94a3b8', fontSize: '0.82rem', lineHeight: 1.5 }}>{test.description}</p>}
                  <div style={{ display: 'flex', gap: 14, fontSize: '0.78rem', color: '#475569', marginTop: 'auto' }}>
                    <span>❓ {test.questions?.length || 0} questions</span>
                    <span>⏱ {test.timeLimit} mins</span>
                    <span>🎯 Pass: {test.passingScore}%</span>
                  </div>
                  {test.badgeOnCompletion && (
                    <div style={{ fontSize: '0.75rem', padding: '4px 10px', borderRadius: 8, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#fcd34d', display: 'inline-fit-content' }}>
                      🏆 Earn: {test.badgeOnCompletion}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TestsPage;
