import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { recruiterAPI } from '../services/api';
import toast from 'react-hot-toast';

const RecruiterDashboard = () => {
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [dashRes, jobsRes] = await Promise.all([recruiterAPI.getDashboard(), recruiterAPI.getMyJobs()]);
      setStats(dashRes.data.stats);
      setJobs(jobsRes.data.jobs);
    } catch { toast.error('Failed to load dashboard'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const deleteJob = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try { await recruiterAPI.deleteJob(id); toast.success('Job deleted'); load(); }
    catch { toast.error('Delete failed'); }
  };

  const toggleActive = async (job) => {
    try { await recruiterAPI.updateJob(job._id, { isActive: !job.isActive }); toast.success(`Job ${job.isActive ? 'paused' : 'activated'}`); load(); }
    catch { toast.error('Update failed'); }
  };

  return (
    <Layout>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800 }}>📊 Recruiter Dashboard</h1>
          <Link to="/recruiter/post-job" className="btn-primary" style={{ textDecoration: 'none' }}>+ Post New Job</Link>
        </div>

        {/* Stats */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
            {[['💼', 'Total Jobs', stats.totalJobs, '#6366f1'], ['✅', 'Active Jobs', stats.activeJobs, '#22c55e'], ['👥', 'Total Applicants', stats.totalApplicants, '#8b5cf6'], ['👁', 'Total Views', stats.totalViews, '#f59e0b']].map(([icon, label, val, color]) => (
              <div key={label} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, padding: 18 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginBottom: 10 }}>{icon}</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color }}>{val || 0}</div>
                <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Jobs table */}
        <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ padding: '18px 24px', borderBottom: '1px solid #1e293b', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontWeight: 700, fontSize: '1rem' }}>Your Job Listings</h2>
            <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{jobs.length} total</span>
          </div>

          {loading ? (
            <div style={{ padding: 24 }}>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 70, borderRadius: 8, marginBottom: 10 }} />)}</div>
          ) : jobs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 60 }}>
              <p style={{ fontSize: '2.5rem', marginBottom: 14 }}>💼</p>
              <p style={{ color: '#94a3b8', marginBottom: 20 }}>No jobs posted yet.</p>
              <Link to="/recruiter/post-job" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex' }}>Post Your First Job</Link>
            </div>
          ) : (
            <div>
              {jobs.map(job => (
                <div key={job._id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '16px 24px', borderBottom: '1px solid #1e293b', flexWrap: 'wrap', gap: 10 }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontWeight: 700, marginBottom: 2 }}>{job.title}</div>
                    <div style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'flex', gap: 12 }}>
                      <span>📍 {job.location}</span>
                      <span>💼 {job.jobType}</span>
                      <span>👁 {job.views || 0} views</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.8rem', padding: '3px 10px', borderRadius: 8, background: job.isActive ? 'rgba(34,197,94,0.1)' : 'rgba(100,116,139,0.1)', color: job.isActive ? '#22c55e' : '#64748b', border: `1px solid ${job.isActive ? 'rgba(34,197,94,0.25)' : 'rgba(100,116,139,0.25)'}` }}>
                      {job.isActive ? 'Active' : 'Paused'}
                    </span>
                    <Link to={`/recruiter/jobs/${job._id}/applicants`} style={{ fontSize: '0.8rem', padding: '5px 12px', borderRadius: 8, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc', textDecoration: 'none' }}>
                      👥 {job.applicantCount || 0} Applicants
                    </Link>
                    <button onClick={() => toggleActive(job)} style={{ fontSize: '0.75rem', padding: '5px 10px', borderRadius: 8, background: 'transparent', border: '1px solid #1e293b', color: '#94a3b8', cursor: 'pointer', fontFamily: 'inherit' }}>
                      {job.isActive ? 'Pause' : 'Activate'}
                    </button>
                    <button onClick={() => deleteJob(job._id)} className="btn-danger" style={{ fontSize: '0.75rem', padding: '5px 10px' }}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default RecruiterDashboard;
