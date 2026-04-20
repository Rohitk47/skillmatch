import React, { useState } from 'react';
import Layout from '../components/common/Layout';
import { aiAPI } from '../services/api';
import toast from 'react-hot-toast';

const ResumeImprovePage = () => {
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const analyze = async () => {
    setLoading(true);
    try {
      const res = await aiAPI.improveResume({ resumeText, targetRole });
      setResult(res.data.improvements);
      toast.success('Resume analyzed! 📄');
    } catch (e) { toast.error(e.response?.data?.message || 'Analysis failed'); }
    finally { setLoading(false); }
  };

  const priorityColor = { high: '#ef4444', medium: '#f59e0b', low: '#22c55e' };
  const atsColor = result ? (result.atsScore >= 70 ? '#22c55e' : result.atsScore >= 40 ? '#f59e0b' : '#ef4444') : '#6366f1';

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 6 }}>📄 AI Resume Improver</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Boost your ATS score, get keyword suggestions, and improve bullet points with AI.</p>
        </div>

        {/* Input */}
        <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 28, marginBottom: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: 8, fontWeight: 500 }}>Target Role (Optional)</label>
              <input className="input-field" value={targetRole} onChange={e => setTargetRole(e.target.value)} placeholder="e.g. Senior React Developer, Data Scientist" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: 8, fontWeight: 500 }}>Paste Resume Content (Optional - AI will use your profile if empty)</label>
              <textarea value={resumeText} onChange={e => setResumeText(e.target.value)} rows={8}
                placeholder="Paste your resume content here, or leave empty to analyze based on your profile..."
                style={{ width: '100%', background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 8, padding: '12px 16px', color: '#f1f5f9', fontSize: '0.88rem', resize: 'vertical', outline: 'none', fontFamily: 'inherit', lineHeight: 1.6 }}
                onFocus={e => e.target.style.borderColor = '#6366f1'} onBlur={e => e.target.style.borderColor = '#1e293b'} />
            </div>
          </div>
          <button onClick={analyze} disabled={loading} className="btn-primary" style={{ marginTop: 18, width: '100%', justifyContent: 'center', padding: '12px' }}>
            {loading ? <><div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Analyzing resume...</> : '🤖 Analyze & Improve Resume'}
          </button>
        </div>

        {/* Results */}
        {result && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* ATS Score */}
            <div style={{ background: '#0f172a', border: `1px solid ${atsColor}30`, borderRadius: 16, padding: 24, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center', flexShrink: 0 }}>
                <div style={{ width: 90, height: 90, borderRadius: '50%', background: `conic-gradient(${atsColor} ${result.atsScore * 3.6}deg, #1e293b 0deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ width: 68, height: 68, borderRadius: '50%', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                    <span style={{ fontSize: '1.4rem', fontWeight: 800, color: atsColor }}>{result.atsScore}</span>
                    <span style={{ fontSize: '0.6rem', color: '#475569' }}>ATS Score</span>
                  </div>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 8 }}>ATS Compatibility Score</h2>
                <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 12 }}>{result.overallFeedback}</p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '0.8rem', color: result.atsScore >= 70 ? '#22c55e' : '#f59e0b' }}>
                    {result.atsScore >= 70 ? '✅ ATS Optimized' : result.atsScore >= 40 ? '⚠️ Needs Improvement' : '❌ Major Issues'}
                  </span>
                </div>
              </div>
            </div>

            {/* Suggested Summary */}
            {result.suggestedSummary && (
              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: '0.95rem', color: '#6366f1' }}>✨ AI-Suggested Professional Summary</h3>
                <p style={{ color: '#94a3b8', lineHeight: 1.8, fontSize: '0.9rem', fontStyle: 'italic', borderLeft: '3px solid #6366f1', paddingLeft: 14 }}>{result.suggestedSummary}</p>
                <button onClick={() => navigator.clipboard.writeText(result.suggestedSummary).then(() => toast.success('Copied!'))}
                  style={{ marginTop: 10, fontSize: '0.78rem', padding: '5px 12px', borderRadius: 8, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc', cursor: 'pointer', fontFamily: 'inherit' }}>
                  📋 Copy Summary
                </button>
              </div>
            )}

            {/* Missing keywords */}
            {result.missingKeywords?.length > 0 && (
              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>🔑 Missing Keywords to Add</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {result.missingKeywords.map((kw, i) => (
                    <span key={i} style={{ fontSize: '0.8rem', padding: '5px 12px', borderRadius: 20, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#fca5a5' }}>+ {kw}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Improvement suggestions */}
            {result.improvementSuggestions?.length > 0 && (
              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '0.95rem' }}>🔧 Improvement Suggestions</h3>
                {result.improvementSuggestions.map((s, i) => (
                  <div key={i} style={{ padding: 14, background: '#0a0f1e', borderRadius: 10, marginBottom: 10, borderLeft: `3px solid ${priorityColor[s.priority] || '#6366f1'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 8 }}>
                      <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>📌 {s.section}</span>
                      <span style={{ fontSize: '0.72rem', padding: '2px 8px', borderRadius: 10, background: `${priorityColor[s.priority]}15`, color: priorityColor[s.priority] }}>{s.priority} priority</span>
                    </div>
                    <p style={{ color: '#ef4444', fontSize: '0.82rem', marginBottom: 6 }}>Issue: {s.issue}</p>
                    <p style={{ color: '#86efac', fontSize: '0.82rem' }}>Fix: {s.fix}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Improved bullet points */}
            {result.improvedBulletPoints?.length > 0 && (
              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '0.95rem' }}>⚡ Improved Bullet Points</h3>
                {result.improvedBulletPoints.map((bp, i) => (
                  <div key={i} style={{ marginBottom: 16 }}>
                    <div style={{ padding: 12, background: 'rgba(239,68,68,0.05)', borderRadius: 8, marginBottom: 6, borderLeft: '3px solid #ef4444' }}>
                      <p style={{ fontSize: '0.75rem', color: '#ef4444', marginBottom: 4, fontWeight: 600 }}>❌ Original:</p>
                      <p style={{ fontSize: '0.83rem', color: '#94a3b8' }}>{bp.original}</p>
                    </div>
                    <div style={{ padding: 12, background: 'rgba(34,197,94,0.05)', borderRadius: 8, borderLeft: '3px solid #22c55e' }}>
                      <p style={{ fontSize: '0.75rem', color: '#22c55e', marginBottom: 4, fontWeight: 600 }}>✅ Improved:</p>
                      <p style={{ fontSize: '0.83rem', color: '#f1f5f9' }}>{bp.improved}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Formatting tips */}
            {result.formattingTips?.length > 0 && (
              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>📐 Formatting Tips</h3>
                <ul style={{ paddingLeft: 20, color: '#94a3b8', fontSize: '0.88rem', lineHeight: 2.2 }}>
                  {result.formattingTips.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ResumeImprovePage;
