import React from 'react';
import { Link } from 'react-router-dom';

const formatSalary = (min, max, currency = 'INR') => {
  const fmt = (n) => n >= 100000 ? `${(n / 100000).toFixed(1)}L` : `${(n / 1000).toFixed(0)}K`;
  if (!min && !max) return 'Not disclosed';
  if (min && max) return `₹${fmt(min)} - ₹${fmt(max)}`;
  if (min) return `₹${fmt(min)}+`;
  return `Up to ₹${fmt(max)}`;
};

const typeColors = { 'full-time': '#22c55e', 'part-time': '#f59e0b', 'contract': '#06b6d4', 'freelance': '#8b5cf6', 'internship': '#f97316' };
const workTypeColors = { remote: '#22c55e', onsite: '#94a3b8', hybrid: '#06b6d4' };

const JobCard = ({ job, matchScore, matchedSkills, missingSkills, showMatch = false }) => {
  const scoreColor = matchScore >= 70 ? '#22c55e' : matchScore >= 40 ? '#f59e0b' : '#ef4444';
  const daysAgo = Math.floor((Date.now() - new Date(job.createdAt)) / (1000 * 60 * 60 * 24));

  return (
    <Link to={`/jobs/${job._id}`} style={{ textDecoration: 'none' }}>
      <div className="card-hover" style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 20, transition: 'all 0.2s', display: 'flex', flexDirection: 'column', gap: 14 }}
        onMouseEnter={e => e.currentTarget.style.borderColor = '#334155'}
        onMouseLeave={e => e.currentTarget.style.borderColor = '#1e293b'}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <div style={{ width: 38, height: 38, background: 'linear-gradient(135deg, #1e293b, #334155)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                {job.isFreelance ? '🔧' : '🏢'}
              </div>
              <div style={{ minWidth: 0 }}>
                <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#f1f5f9', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{job.title}</h3>
                <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{job.company}</p>
              </div>
            </div>
          </div>
          {showMatch && matchScore !== undefined && (
            <div style={{ width: 52, height: 52, borderRadius: '50%', border: `2px solid ${scoreColor}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, flexDirection: 'column' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: scoreColor }}>{matchScore}%</span>
              <span style={{ fontSize: '0.55rem', color: '#475569' }}>match</span>
            </div>
          )}
        </div>

        {/* Meta */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>📍 {job.location}</span>
          <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: 6, background: `${workTypeColors[job.workType]}20`, color: workTypeColors[job.workType], border: `1px solid ${workTypeColors[job.workType]}30` }}>{job.workType}</span>
          <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: 6, background: `${typeColors[job.jobType] || '#94a3b8'}20`, color: typeColors[job.jobType] || '#94a3b8', border: `1px solid ${typeColors[job.jobType] || '#94a3b8'}30` }}>{job.jobType}</span>
          {job.isFreelance && <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: 6, background: 'rgba(139,92,246,0.15)', color: '#8b5cf6', border: '1px solid rgba(139,92,246,0.3)' }}>Freelance</span>}
        </div>

        {/* Skills */}
        {job.requiredSkills?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {job.requiredSkills.slice(0, 5).map(skill => {
              const isMatched = matchedSkills?.some(m => m.toLowerCase() === skill.toLowerCase());
              return (
                <span key={skill} className="skill-badge" style={isMatched ? { background: 'rgba(34,197,94,0.15)', borderColor: 'rgba(34,197,94,0.3)', color: '#86efac' } : {}}>
                  {isMatched && '✓ '}{skill}
                </span>
              );
            })}
            {job.requiredSkills.length > 5 && <span style={{ fontSize: '0.7rem', color: '#475569', padding: '3px 8px' }}>+{job.requiredSkills.length - 5} more</span>}
          </div>
        )}

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: '1px solid #1e293b' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#6366f1' }}>
            {job.isFreelance && job.budget ? `₹${(job.budget.min/1000).toFixed(0)}K - ₹${(job.budget.max/1000).toFixed(0)}K` : formatSalary(job.salaryMin, job.salaryMax)}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#475569' }}>{daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}</span>
        </div>
      </div>
    </Link>
  );
};

export default JobCard;
