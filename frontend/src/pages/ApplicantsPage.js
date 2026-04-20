import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { recruiterAPI } from '../services/api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['applied', 'shortlisted', 'interview', 'rejected', 'hired'];
const STATUS_COLORS = { applied: '#94a3b8', shortlisted: '#6366f1', interview: '#f59e0b', rejected: '#ef4444', hired: '#22c55e' };

const ApplicantsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState('');

  useEffect(() => {
    recruiterAPI.getApplicants(id).then(r => setData(r.data)).catch(() => { toast.error('Failed to load applicants'); navigate('/recruiter'); }).finally(() => setLoading(false));
  }, [id, navigate]);

  const updateStatus = async (userId, status) => {
    setUpdating(userId);
    try {
      await recruiterAPI.updateApplicantStatus(id, userId, status);
      setData(prev => ({ ...prev, applicants: prev.applicants.map(a => a.user?._id === userId ? { ...a, status } : a) }));
      toast.success(`Status updated to ${status}`);
    } catch { toast.error('Update failed'); }
    finally { setUpdating(''); }
  };

  if (loading) return <Layout><div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div style={{ width: 40, height: 40, border: '3px solid #1e293b', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /></div></Layout>;

  return (
    <Layout>
      <div style={{ maxWidth: 1000, margin: '0 auto' }}>
        <div style={{ marginBottom: 24 }}>
          <button onClick={() => navigate('/recruiter')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.85rem', marginBottom: 10, fontFamily: 'inherit' }}>← Back to Dashboard</button>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>👥 Applicants — {data?.job?.title}</h1>
          <p style={{ color: '#94a3b8', marginTop: 4 }}>{data?.applicants?.length || 0} total applicants · Sorted by AI match score</p>
        </div>

        {!data?.applicants?.length ? (
          <div style={{ textAlign: 'center', padding: 60, background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16 }}>
            <p style={{ fontSize: '2.5rem', marginBottom: 14 }}>📭</p>
            <p style={{ color: '#94a3b8' }}>No applicants yet. Share your job posting!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {data.applicants.map((applicant, i) => {
              const user = applicant.user;
              if (!user) return null;
              const scoreColor = (applicant.matchScore || 0) >= 70 ? '#22c55e' : (applicant.matchScore || 0) >= 40 ? '#f59e0b' : '#ef4444';
              return (
                <div key={applicant._id || i} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22, transition: 'border-color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#334155'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#1e293b'}>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    {/* Rank + avatar */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                      <div style={{ fontWeight: 800, color: i < 3 ? ['#f59e0b','#94a3b8','#cd7c2f'][i] : '#475569', fontSize: i < 3 ? '1.3rem' : '0.9rem', width: 28 }}>
                        {i < 3 ? ['🥇','🥈','🥉'][i] : `#${i+1}`}
                      </div>
                      <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.1rem', color: 'white' }}>
                        {user.name?.charAt(0).toUpperCase()}
                      </div>
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 200 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                        <h3 style={{ fontWeight: 700 }}>{user.name}</h3>
                        <span style={{ fontSize: '0.72rem', color: '#6366f1' }}>Lv.{user.level || 1} · ⭐{user.points || 0}</span>
                        {applicant.status !== 'applied' && (
                          <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: 10, background: `${STATUS_COLORS[applicant.status]}15`, color: STATUS_COLORS[applicant.status], border: `1px solid ${STATUS_COLORS[applicant.status]}30` }}>
                            {applicant.status}
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: 8 }}>
                        {user.email} {user.location && `· 📍 ${user.location}`}
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: applicant.coverLetter ? 10 : 0 }}>
                        {(user.skills || []).slice(0, 6).map(s => <span key={s} className="skill-badge" style={{ fontSize: '0.7rem' }}>{s}</span>)}
                      </div>
                      {applicant.coverLetter && (
                        <div style={{ padding: '8px 12px', background: '#0a0f1e', borderRadius: 8, border: '1px solid #1e293b', fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.6, marginTop: 8 }}>
                          <span style={{ color: '#6366f1', fontWeight: 600 }}>Cover letter: </span>{applicant.coverLetter}
                        </div>
                      )}
                    </div>

                    {/* Match score + actions */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, flexShrink: 0 }}>
                      <div style={{ textAlign: 'center', padding: '8px 14px', borderRadius: 10, background: `${scoreColor}10`, border: `1px solid ${scoreColor}30` }}>
                        <div style={{ fontSize: '1.4rem', fontWeight: 800, color: scoreColor }}>{applicant.matchScore || 0}%</div>
                        <div style={{ fontSize: '0.65rem', color: '#475569' }}>AI Match</div>
                      </div>

                      <select value={applicant.status || 'applied'}
                        onChange={e => updateStatus(user._id, e.target.value)}
                        disabled={updating === user._id}
                        style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid #334155', background: '#0a0f1e', color: STATUS_COLORS[applicant.status] || '#94a3b8', fontSize: '0.8rem', cursor: 'pointer', outline: 'none', fontFamily: 'inherit', fontWeight: 600 }}>
                        {STATUS_OPTIONS.map(s => <option key={s} value={s} style={{ color: STATUS_COLORS[s] }}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                      </select>

                      {user.resume?.path && (
                        <a href={`http://localhost:5000${user.resume.path}`} target="_blank" rel="noreferrer"
                          style={{ fontSize: '0.75rem', padding: '5px 12px', borderRadius: 8, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc', textDecoration: 'none' }}>
                          📄 View Resume
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ApplicantsPage;
