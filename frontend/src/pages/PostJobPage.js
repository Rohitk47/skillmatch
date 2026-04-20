import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { recruiterAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const PostJobPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', company: user?.company || '', location: '', workType: 'onsite', jobType: 'full-time', category: '', salaryMin: '', salaryMax: '', requiredSkills: '', niceToHaveSkills: '', requirements: '', benefits: '', experience_min: 0, experience_max: '', isFreelance: false, budget_min: '', budget_max: '', duration: '', difficultyLevel: 'mid'
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = async () => {
    if (!form.title || !form.description || !form.location) return toast.error('Title, description and location required');
    setLoading(true);
    try {
      const payload = {
        ...form,
        requiredSkills: form.requiredSkills.split(',').map(s => s.trim()).filter(Boolean),
        niceToHaveSkills: form.niceToHaveSkills.split(',').map(s => s.trim()).filter(Boolean),
        requirements: form.requirements.split('\n').filter(Boolean),
        benefits: form.benefits.split(',').map(s => s.trim()).filter(Boolean),
        salaryMin: form.salaryMin ? parseInt(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? parseInt(form.salaryMax) : undefined,
        experience: { min: parseInt(form.experience_min) || 0, max: form.experience_max ? parseInt(form.experience_max) : undefined },
        budget: form.isFreelance && form.budget_min ? { min: parseInt(form.budget_min), max: parseInt(form.budget_max), type: 'fixed' } : undefined,
      };
      await recruiterAPI.createJob(payload);
      toast.success('Job posted! +30 pts 🎉');
      navigate('/recruiter');
    } catch (e) { toast.error(e.response?.data?.message || 'Post failed'); }
    finally { setLoading(false); }
  };

  const inp = (label, key, type = 'text', opts = {}) => (
    <div>
      <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6, fontWeight: 500 }}>{label}</label>
      <input className="input-field" type={type} value={form[key]} onChange={e => set(key, e.target.value)} {...opts} />
    </div>
  );

  const sel = (label, key, options) => (
    <div>
      <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6, fontWeight: 500 }}>{label}</label>
      <select value={form[key]} onChange={e => set(key, e.target.value)}
        style={{ width: '100%', background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 8, padding: '10px 14px', color: '#f1f5f9', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit' }}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );

  const Section = ({ title, children }) => (
    <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 24, marginBottom: 18 }}>
      <h3 style={{ fontWeight: 700, marginBottom: 18, fontSize: '0.95rem', color: '#a5b4fc', borderBottom: '1px solid #1e293b', paddingBottom: 10 }}>{title}</h3>
      {children}
    </div>
  );

  return (
    <Layout>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 4 }}>➕ Post a New Job</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Fill in the details to attract the best candidates</p>
        </div>

        <Section title="📋 Basic Information">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {inp('Job Title *', 'title', 'text', { placeholder: 'e.g. Senior React Developer' })}
            {inp('Company Name *', 'company', 'text', { placeholder: 'Your company' })}
            {inp('Location *', 'location', 'text', { placeholder: 'e.g. Bangalore, India or Remote' })}
            {inp('Category', 'category', 'text', { placeholder: 'e.g. Engineering, Design' })}
            {sel('Work Type', 'workType', [['onsite','Onsite'],['remote','Remote'],['hybrid','Hybrid']])}
            {sel('Job Type', 'jobType', [['full-time','Full-Time'],['part-time','Part-Time'],['contract','Contract'],['freelance','Freelance'],['internship','Internship']])}
            {sel('Difficulty Level', 'difficultyLevel', [['entry','Entry Level'],['mid','Mid Level'],['senior','Senior'],['lead','Lead'],['executive','Executive']])}
          </div>
        </Section>

        <Section title="📝 Description & Requirements">
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6, fontWeight: 500 }}>Job Description *</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={6}
              placeholder="Describe the role, responsibilities, and team culture..."
              style={{ width: '100%', background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 8, padding: '10px 14px', color: '#f1f5f9', fontSize: '0.88rem', resize: 'vertical', outline: 'none', fontFamily: 'inherit' }}
              onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#1e293b'} />
          </div>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6, fontWeight: 500 }}>Requirements (one per line)</label>
            <textarea value={form.requirements} onChange={e => set('requirements', e.target.value)} rows={4}
              placeholder="Bachelor's degree in CS&#10;3+ years of experience&#10;Strong problem-solving skills"
              style={{ width: '100%', background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 8, padding: '10px 14px', color: '#f1f5f9', fontSize: '0.88rem', resize: 'vertical', outline: 'none', fontFamily: 'inherit' }}
              onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#1e293b'} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6, fontWeight: 500 }}>Required Skills (comma-separated) *</label>
            <input className="input-field" value={form.requiredSkills} onChange={e => set('requiredSkills', e.target.value)} placeholder="React, TypeScript, Node.js, MongoDB" />
          </div>
          <div style={{ marginTop: 14 }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6, fontWeight: 500 }}>Nice-to-Have Skills (comma-separated)</label>
            <input className="input-field" value={form.niceToHaveSkills} onChange={e => set('niceToHaveSkills', e.target.value)} placeholder="Docker, AWS, GraphQL" />
          </div>
        </Section>

        <Section title="💰 Compensation & Experience">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {inp('Min Salary (₹)', 'salaryMin', 'number', { placeholder: '800000' })}
            {inp('Max Salary (₹)', 'salaryMax', 'number', { placeholder: '1500000' })}
            {inp('Min Experience (years)', 'experience_min', 'number', { placeholder: '0', min: 0 })}
            {inp('Max Experience (years)', 'experience_max', 'number', { placeholder: '5', min: 0 })}
          </div>
          <div style={{ marginTop: 14 }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: 6, fontWeight: 500 }}>Benefits (comma-separated)</label>
            <input className="input-field" value={form.benefits} onChange={e => set('benefits', e.target.value)} placeholder="Health Insurance, Stock Options, Flexible Hours" />
          </div>
        </Section>

        {/* Freelance */}
        <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 24, marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <input type="checkbox" id="freelance" checked={form.isFreelance} onChange={e => set('isFreelance', e.target.checked)} style={{ width: 16, height: 16 }} />
            <label htmlFor="freelance" style={{ fontWeight: 700, cursor: 'pointer' }}>🔧 This is a Freelance/Gig posting</label>
          </div>
          {form.isFreelance && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
              {inp('Min Budget (₹)', 'budget_min', 'number', { placeholder: '50000' })}
              {inp('Max Budget (₹)', 'budget_max', 'number', { placeholder: '150000' })}
              {inp('Duration', 'duration', 'text', { placeholder: '3 months' })}
            </div>
          )}
        </div>

        <button onClick={submit} disabled={loading} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: '1rem' }}>
          {loading ? <><div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Posting...</> : '🚀 Post Job'}
        </button>
      </div>
    </Layout>
  );
};

export default PostJobPage;
