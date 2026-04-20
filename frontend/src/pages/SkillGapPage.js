import React, { useState } from 'react';
import Layout from '../components/common/Layout';
import { aiAPI, jobAPI } from '../services/api';
import toast from 'react-hot-toast';

const SkillGapPage = () => {
  const [mode, setMode] = useState('custom'); // 'custom' | 'job'
  const [jobDesc, setJobDesc] = useState('');
  const [jobSkills, setJobSkills] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const analyze = async () => {
    if (!jobDesc && !jobSkills) return toast.error('Please enter job description or skills');
    setLoading(true);
    try {
      const res = await aiAPI.analyzeSkillGap({ customJob: { description: jobDesc, skills: jobSkills.split(',').map(s => s.trim()).filter(Boolean) } });
      setResult(res.data.analysis);
      toast.success('Analysis complete! +15 pts 🎯');
    } catch (e) {
      toast.error(e.response?.data?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const priorityColors = { high: '#ef4444', medium: '#f59e0b', low: '#22c55e' };

  const sampleJobs = [
    { title: 'Full Stack Developer', desc: 'Build scalable web applications using React and Node.js', skills: 'React, Node.js, MongoDB, TypeScript, Docker, AWS' },
    { title: 'Data Scientist', desc: 'Analyze large datasets and build ML models', skills: 'Python, TensorFlow, SQL, Statistics, Pandas, PyTorch' },
    { title: 'DevOps Engineer', desc: 'Manage cloud infrastructure and CI/CD pipelines', skills: 'AWS, Docker, Kubernetes, Terraform, Linux, Jenkins' },
  ];

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 6 }}>🎯 AI Skill Gap Analyzer</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Compare your profile against any job. Get exact skill gaps + personalized learning roadmap.</p>
        </div>

        {/* Input Card */}
        <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 28, marginBottom: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 18, fontSize: '1rem' }}>📋 Enter Job Details</h3>

          {/* Quick presets */}
          <div style={{ marginBottom: 16 }}>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 8, fontWeight: 600 }}>QUICK PRESETS</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {sampleJobs.map(j => (
                <button key={j.title} onClick={() => { setJobDesc(j.desc); setJobSkills(j.skills); }}
                  style={{ fontSize: '0.78rem', padding: '5px 12px', borderRadius: 20, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}>
                  {j.title}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: 6, fontWeight: 500 }}>Job Description</label>
              <textarea value={jobDesc} onChange={e => setJobDesc(e.target.value)} rows={4}
                placeholder="Paste the job description here..."
                style={{ width: '100%', background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 8, padding: '10px 14px', color: '#f1f5f9', fontSize: '0.88rem', resize: 'vertical', outline: 'none', fontFamily: 'inherit', transition: 'border-color 0.2s' }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#1e293b'} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: 6, fontWeight: 500 }}>Required Skills (comma-separated)</label>
              <input className="input-field" value={jobSkills} onChange={e => setJobSkills(e.target.value)}
                placeholder="e.g. React, TypeScript, Node.js, AWS, Docker" />
            </div>
          </div>

          <button onClick={analyze} disabled={loading} className="btn-primary" style={{ marginTop: 20, width: '100%', justifyContent: 'center', padding: '12px' }}>
            {loading ? (
              <><div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Analyzing with AI...</>
            ) : '🤖 Analyze My Skill Gap'}
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Score Overview */}
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 28 }}>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                {/* Match Ring */}
                <div style={{ textAlign: 'center', flexShrink: 0 }}>
                  <div style={{ width: 110, height: 110, borderRadius: '50%', background: `conic-gradient(${result.matchPercentage >= 70 ? '#22c55e' : result.matchPercentage >= 40 ? '#f59e0b' : '#ef4444'} ${result.matchPercentage * 3.6}deg, #1e293b 0deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                    <div style={{ width: 84, height: 84, borderRadius: '50%', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                      <span style={{ fontSize: '1.5rem', fontWeight: 800, color: result.matchPercentage >= 70 ? '#22c55e' : result.matchPercentage >= 40 ? '#f59e0b' : '#ef4444' }}>{result.matchPercentage}%</span>
                      <span style={{ fontSize: '0.6rem', color: '#475569' }}>match</span>
                    </div>
                  </div>
                </div>
                <div style={{ flex: 1 }}>
                  <h2 style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: 8 }}>Skill Match Analysis</h2>
                  <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 12 }}>{result.overallAssessment}</p>
                  <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.82rem', color: '#22c55e' }}>✅ {result.matchedSkills?.length || 0} matched</span>
                    <span style={{ fontSize: '0.82rem', color: '#ef4444' }}>❌ {result.missingSkills?.length || 0} missing</span>
                    <span style={{ fontSize: '0.82rem', color: '#f59e0b' }}>🎤 Interview Ready: {result.interviewReadiness}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Matched vs Missing */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { title: '✅ Skills You Have', skills: result.matchedSkills, color: '#22c55e', bg: 'rgba(34,197,94,0.08)' },
                { title: '❌ Missing Skills', skills: result.missingSkills, color: '#ef4444', bg: 'rgba(239,68,68,0.08)' },
              ].map(sec => (
                <div key={sec.title} style={{ background: '#0f172a', border: `1px solid ${sec.color}25`, borderRadius: 14, padding: 20 }}>
                  <h3 style={{ fontWeight: 700, marginBottom: 14, fontSize: '0.9rem', color: sec.color }}>{sec.title}</h3>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                    {(sec.skills || []).map(s => (
                      <span key={s} style={{ fontSize: '0.78rem', padding: '4px 10px', borderRadius: 20, background: sec.bg, border: `1px solid ${sec.color}30`, color: sec.color }}>{s}</span>
                    ))}
                    {(!sec.skills || sec.skills.length === 0) && <p style={{ color: '#475569', fontSize: '0.82rem' }}>None</p>}
                  </div>
                </div>
              ))}
            </div>

            {/* Strengths & Weaknesses */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { title: '💪 Your Strengths', items: result.strengths, color: '#8b5cf6' },
                { title: '⚡ Areas to Improve', items: result.weaknesses, color: '#f97316' },
              ].map(sec => (
                <div key={sec.title} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 20 }}>
                  <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: '0.9rem' }}>{sec.title}</h3>
                  <ul style={{ paddingLeft: 18, color: '#94a3b8', fontSize: '0.85rem', lineHeight: 2 }}>
                    {(sec.items || []).map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>

            {/* Learning Roadmap */}
            {result.learningRoadmap?.length > 0 && (
              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 20, fontSize: '1rem' }}>🗺️ Personalized Learning Roadmap</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {result.learningRoadmap.map((item, i) => (
                    <div key={i} style={{ display: 'flex', gap: 14, padding: 16, background: '#0a0f1e', borderRadius: 12, border: `1px solid ${priorityColors[item.priority]}25` }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: `${priorityColors[item.priority]}15`, border: `2px solid ${priorityColors[item.priority]}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', color: priorityColors[item.priority], flexShrink: 0 }}>{i + 1}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 700 }}>{item.skill}</span>
                          <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: 10, background: `${priorityColors[item.priority]}15`, color: priorityColors[item.priority] }}>{item.priority} priority</span>
                          <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>~{item.estimatedWeeks} weeks</span>
                        </div>
                        <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginBottom: 8, lineHeight: 1.5 }}>{item.reason}</p>
                        {item.resources?.length > 0 && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {item.resources.map((r, j) => <span key={j} style={{ fontSize: '0.72rem', padding: '2px 8px', background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)', borderRadius: 6, color: '#67e8f9' }}>📚 {r}</span>)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default SkillGapPage;
