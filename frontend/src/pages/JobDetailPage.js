import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { jobAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const JobDetailPage = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    jobAPI.getJob(id).then(r => { setJob(r.data.job); setLoading(false); }).catch(() => { toast.error('Job not found'); navigate('/jobs'); });
  }, [id, navigate]);

  const apply = async () => {
    if (!isAuthenticated) return navigate('/login');
    setApplying(true);
    try {
      const res = await jobAPI.applyJob(id, { coverLetter });
      toast.success(`Applied! Match score: ${res.data.matchScore}% 🎯`);
      setShowApplyModal(false);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Application failed');
    } finally {
      setApplying(false);
    }
  };

  const fmt = (n) => n >= 100000 ? `${(n / 100000).toFixed(1)}L` : `${(n / 1000).toFixed(0)}K`;

  if (loading) return <Layout><div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div style={{ width: 40, height: 40, border: '3px solid #1e293b', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /></div></Layout>;

  const workColors = { remote: '#22c55e', onsite: '#94a3b8', hybrid: '#06b6d4' };

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* Back */}
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '0.85rem', marginBottom: 20, fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 6 }}>
          ← Back to Jobs
        </button>

        {/* Job header */}
        <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 28, marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div style={{ width: 60, height: 60, background: 'linear-gradient(135deg, #1e293b, #334155)', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', flexShrink: 0 }}>
                {job.isFreelance ? '🔧' : '🏢'}
              </div>
              <div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 4 }}>{job.title}</h1>
                <p style={{ color: '#94a3b8', fontSize: '0.95rem' }}>{job.company}</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {user?.role === 'jobseeker' && (
                <button onClick={() => isAuthenticated ? setShowApplyModal(true) : navigate('/login')}
                  className="btn-primary" style={{ padding: '10px 24px' }}>
                  Apply Now →
                </button>
              )}
            </div>
          </div>

          {/* Meta chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
            {[
              { label: `📍 ${job.location}`, color: '#94a3b8' },
              { label: job.workType, color: workColors[job.workType] },
              { label: job.jobType, color: '#6366f1' },
              job.experience?.min !== undefined && { label: `${job.experience.min}${job.experience.max ? `-${job.experience.max}` : '+'} yrs exp`, color: '#f59e0b' },
              job.salaryMin && { label: `₹${fmt(job.salaryMin)} - ₹${fmt(job.salaryMax || job.salaryMin)}`, color: '#22c55e' },
              job.isFreelance && job.budget && { label: `Budget: ₹${fmt(job.budget.min)}-₹${fmt(job.budget.max)}`, color: '#8b5cf6' },
              job.duration && { label: `⏱ ${job.duration}`, color: '#06b6d4' },
              { label: `👁 ${job.views} views`, color: '#475569' },
            ].filter(Boolean).map((chip, i) => (
              <span key={i} style={{ padding: '5px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 500, background: `${chip.color}15`, border: `1px solid ${chip.color}30`, color: chip.color }}>
                {chip.label}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
          {/* Left - details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {[
              { title: '📋 Job Description', content: <p style={{ color: '#94a3b8', lineHeight: 1.8, fontSize: '0.9rem', whiteSpace: 'pre-line' }}>{job.description}</p> },
              job.requirements?.length > 0 && { title: '✅ Requirements', content: <ul style={{ paddingLeft: 20, color: '#94a3b8', fontSize: '0.9rem', lineHeight: 2 }}>{job.requirements.map((r, i) => <li key={i}>{r}</li>)}</ul> },
              job.requiredSkills?.length > 0 && {
                title: '🛠️ Required Skills', content: (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {job.requiredSkills.map(s => <span key={s} className="skill-badge">{s}</span>)}
                  </div>
                )
              },
              job.niceToHaveSkills?.length > 0 && {
                title: '✨ Nice to Have', content: (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {job.niceToHaveSkills.map(s => <span key={s} style={{ fontSize: '0.78rem', padding: '3px 10px', borderRadius: 20, background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.25)', color: '#67e8f9' }}>{s}</span>)}
                  </div>
                )
              },
              job.benefits?.length > 0 && {
                title: '🎁 Benefits', content: (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {job.benefits.map(b => <span key={b} style={{ fontSize: '0.78rem', padding: '4px 12px', borderRadius: 8, background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.2)', color: '#86efac' }}>{b}</span>)}
                  </div>
                )
              },
            ].filter(Boolean).map((section, i) => (
              <div key={i} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 14, fontSize: '0.95rem' }}>{section.title}</h3>
                {section.content}
              </div>
            ))}
          </div>

          {/* Right sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Company info */}
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 20 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 14, fontSize: '0.9rem' }}>🏢 About Company</h3>
              <p style={{ fontWeight: 600, marginBottom: 4 }}>{job.company}</p>
              {job.recruiter?.industry && <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: 4 }}>{job.recruiter.industry}</p>}
              {job.recruiter?.website && <a href={job.recruiter.website} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', color: '#6366f1', textDecoration: 'none' }}>Visit Website →</a>}
            </div>

            {/* Apply card */}
            <div style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 14, padding: 20, textAlign: 'center' }}>
              <p style={{ fontWeight: 700, marginBottom: 6 }}>Ready to apply?</p>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 16, lineHeight: 1.5 }}>AI will calculate your match score instantly</p>
              {user?.role === 'jobseeker' ? (
                <button onClick={() => isAuthenticated ? setShowApplyModal(true) : navigate('/login')} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                  Apply Now 🚀
                </button>
              ) : !isAuthenticated ? (
                <button onClick={() => navigate('/login')} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Login to Apply</button>
              ) : null}
              <p style={{ fontSize: '0.7rem', color: '#475569', marginTop: 10 }}>{job.applicants?.length || 0} applicants so far</p>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowApplyModal(false)}>
          <div className="modal-box">
            <h2 style={{ fontWeight: 800, marginBottom: 6 }}>Apply for {job.title}</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 20 }}>at {job.company}</p>
            <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: 8, fontWeight: 500 }}>Cover Letter (Optional)</label>
            <textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)} placeholder="Tell the recruiter why you're a great fit..."
              rows={5} style={{ width: '100%', background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, padding: '10px 14px', color: '#f1f5f9', fontSize: '0.88rem', resize: 'vertical', outline: 'none', fontFamily: 'inherit' }} />
            <div style={{ display: 'flex', gap: 10, marginTop: 16, justifyContent: 'flex-end' }}>
              <button onClick={() => setShowApplyModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={apply} className="btn-primary" disabled={applying}>
                {applying ? 'Submitting...' : '🚀 Submit Application'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default JobDetailPage;
