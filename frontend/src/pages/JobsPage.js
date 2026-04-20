import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/common/Layout';
import JobCard from '../components/jobs/JobCard';
import { jobAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'Engineering', 'Design', 'Data Science', 'Mobile', 'Infrastructure', 'Marketing'];
const WORK_TYPES = ['All', 'remote', 'onsite', 'hybrid'];
const JOB_TYPES = ['All', 'full-time', 'part-time', 'contract', 'freelance', 'internship'];

const JobsPage = () => {
  const { isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({ search: '', location: '', workType: '', jobType: '', category: '', isFreelance: '', page: 1 });
  const [showFilters, setShowFilters] = useState(false);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([k, v]) => { if (v && v !== 'All') params[k] = v; });
      const res = await jobAPI.getJobs(params);
      setJobs(res.data.jobs);
      setPagination(res.data.pagination);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const setFilter = (key, val) => setFilters(p => ({ ...p, [key]: val, page: 1 }));

  const FilterBtn = ({ label, active, onClick }) => (
    <button onClick={onClick} style={{
      padding: '6px 14px', borderRadius: 20, border: '1px solid', fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
      borderColor: active ? '#6366f1' : '#1e293b',
      background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
      color: active ? '#a5b4fc' : '#94a3b8'
    }}>{label}</button>
  );

  return (
    <Layout>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 6 }}>💼 Browse Jobs</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            {pagination.total ? `${pagination.total} opportunities waiting for you` : 'Find your perfect opportunity'}
          </p>
        </div>

        {/* Search bar */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          <input className="input-field" placeholder="🔍 Search jobs, companies, skills..."
            value={filters.search} onChange={e => setFilter('search', e.target.value)}
            style={{ flex: 1, minWidth: 240 }} />
          <input className="input-field" placeholder="📍 Location" value={filters.location}
            onChange={e => setFilter('location', e.target.value)} style={{ width: 180 }} />
          <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary" style={{ padding: '10px 16px', fontSize: '0.85rem' }}>
            {showFilters ? '✕ Hide' : '⚙️ Filters'}
          </button>
          {isAuthenticated && (
            <button onClick={async () => { await jobAPI.seedJobs(); fetchJobs(); }} className="btn-secondary" style={{ padding: '10px 16px', fontSize: '0.85rem' }}>
              🌱 Seed Demo Jobs
            </button>
          )}
        </div>

        {/* Filters */}
        {showFilters && (
          <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, padding: 18, marginBottom: 16, animation: 'fadeIn 0.2s ease' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 8, fontWeight: 600 }}>CATEGORY</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {CATEGORIES.map(c => <FilterBtn key={c} label={c} active={filters.category === (c === 'All' ? '' : c)} onClick={() => setFilter('category', c === 'All' ? '' : c)} />)}
                </div>
              </div>
              <div>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 8, fontWeight: 600 }}>WORK TYPE</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {WORK_TYPES.map(w => <FilterBtn key={w} label={w} active={filters.workType === (w === 'All' ? '' : w)} onClick={() => setFilter('workType', w === 'All' ? '' : w)} />)}
                </div>
              </div>
              <div>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 8, fontWeight: 600 }}>JOB TYPE</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {JOB_TYPES.map(j => <FilterBtn key={j} label={j} active={filters.jobType === (j === 'All' ? '' : j)} onClick={() => setFilter('jobType', j === 'All' ? '' : j)} />)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <FilterBtn label="🔧 Freelance Only" active={filters.isFreelance === 'true'} onClick={() => setFilter('isFreelance', filters.isFreelance === 'true' ? '' : 'true')} />
                <button onClick={() => setFilters({ search: '', location: '', workType: '', jobType: '', category: '', isFreelance: '', page: 1 })}
                  style={{ fontSize: '0.78rem', color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', textDecoration: 'underline' }}>
                  Clear all filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Jobs grid */}
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton" style={{ height: 220, borderRadius: 14 }} />)}
          </div>
        ) : jobs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 80 }}>
            <p style={{ fontSize: '3rem', marginBottom: 16 }}>🔍</p>
            <p style={{ color: '#94a3b8', fontSize: '1rem' }}>No jobs found. Try adjusting your filters.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }} className="stagger-children">
            {jobs.map(job => <JobCard key={job._id} job={job} />)}
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
            {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setFilters(prev => ({ ...prev, page: p }))}
                style={{ width: 36, height: 36, borderRadius: 8, border: '1px solid', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, fontSize: '0.85rem', transition: 'all 0.2s',
                  borderColor: filters.page === p ? '#6366f1' : '#1e293b',
                  background: filters.page === p ? 'rgba(99,102,241,0.15)' : 'transparent',
                  color: filters.page === p ? '#a5b4fc' : '#94a3b8' }}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default JobsPage;
