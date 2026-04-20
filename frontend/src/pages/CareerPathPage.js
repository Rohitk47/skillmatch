import React, { useState } from 'react';
import Layout from '../components/common/Layout';
import { aiAPI } from '../services/api';
import toast from 'react-hot-toast';

const CareerPathPage = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  const predict = async () => {
    setLoading(true);
    try {
      const res = await aiAPI.predictCareerPath();
      setResult(res.data.prediction);
      toast.success('Career path predicted! 🚀');
    } catch (e) { toast.error(e.response?.data?.message || 'Prediction failed'); }
    finally { setLoading(false); }
  };

  const formatSalary = (n) => n ? `₹${(n / 100000).toFixed(1)}L` : '—';
  const demandColors = { high: '#22c55e', medium: '#f59e0b', low: '#ef4444' };
  const fitColors = (s) => s >= 70 ? '#22c55e' : s >= 50 ? '#f59e0b' : '#94a3b8';

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 6 }}>🚀 AI Career Path Predictor</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>AI analyzes your profile and predicts the best career paths with salary projections and milestones.</p>
        </div>

        {!result ? (
          <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 40, textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: 20 }}>🚀</div>
            <h2 style={{ fontWeight: 700, marginBottom: 12 }}>Discover Your Career Potential</h2>
            <p style={{ color: '#94a3b8', maxWidth: 460, margin: '0 auto 28px', lineHeight: 1.7, fontSize: '0.92rem' }}>
              Our AI will analyze your skills, experience, and projects to suggest the best career paths with salary predictions and step-by-step milestones.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, maxWidth: 500, margin: '0 auto 28px' }}>
              {[['🎯', 'Best-fit career paths'], ['💰', 'Salary projections'], ['📈', 'Growth milestones'], ['🏢', 'Top companies']].map(([icon, label]) => (
                <div key={label} style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 10, padding: '14px 10px', fontSize: '0.82rem', color: '#94a3b8' }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: 6 }}>{icon}</div>
                  {label}
                </div>
              ))}
            </div>
            <button onClick={predict} disabled={loading} className="btn-primary" style={{ padding: '13px 36px', fontSize: '1rem' }}>
              {loading ? <><div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Predicting...</> : '🤖 Predict My Career Path'}
            </button>
          </div>
        ) : (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Overview */}
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24 }}>
              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>Current Level</p>
                  <span style={{ fontSize: '1.1rem', fontWeight: 700, padding: '4px 14px', borderRadius: 8, background: 'rgba(99,102,241,0.15)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)' }}>{result.currentLevel?.toUpperCase()}</span>
                </div>
                <div>
                  <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>Market Demand</p>
                  <span style={{ fontSize: '1rem', fontWeight: 700, color: demandColors[result.marketDemand] }}>● {result.marketDemand?.toUpperCase()}</span>
                </div>
                <div>
                  <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>Future-Proof Rating</p>
                  <span style={{ fontSize: '1.2rem', fontWeight: 800, color: result.futureProofRating >= 70 ? '#22c55e' : '#f59e0b' }}>{result.futureProofRating}/100</span>
                </div>
              </div>
            </div>

            {/* Salary Projection */}
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 18, fontSize: '0.95rem' }}>💰 Salary Growth Projection</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                {[['Now', result.salaryPrediction?.current], ['1 Year', result.salaryPrediction?.in1Year], ['3 Years', result.salaryPrediction?.in3Years], ['5 Years', result.salaryPrediction?.in5Years]].map(([label, val]) => {
                  const max = result.salaryPrediction?.in5Years || 1;
                  const pct = Math.round(((val || 0) / max) * 100);
                  return (
                    <div key={label} style={{ textAlign: 'center' }}>
                      <div style={{ height: 80, background: '#0a0f1e', borderRadius: 8, display: 'flex', alignItems: 'flex-end', overflow: 'hidden', marginBottom: 8 }}>
                        <div style={{ width: '100%', background: 'linear-gradient(to top, #6366f1, #8b5cf6)', height: `${pct}%`, borderRadius: '6px 6px 0 0', transition: 'height 1s ease' }} />
                      </div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#f1f5f9' }}>{formatSalary(val)}</div>
                      <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{label}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Career paths - tab view */}
            {result.careerPaths?.length > 0 && (
              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 16, fontSize: '0.95rem' }}>🛤️ Recommended Career Paths</h3>
                {/* Tab buttons */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
                  {result.careerPaths.map((path, i) => (
                    <button key={i} onClick={() => setActiveTab(i)}
                      style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.82rem', fontWeight: 500, transition: 'all 0.2s',
                        borderColor: activeTab === i ? '#6366f1' : '#1e293b',
                        background: activeTab === i ? 'rgba(99,102,241,0.15)' : 'transparent',
                        color: activeTab === i ? '#a5b4fc' : '#94a3b8' }}>
                      {path.path} <span style={{ color: fitColors(path.fitScore) }}>({path.fitScore}%)</span>
                    </button>
                  ))}
                </div>

                {/* Active path detail */}
                {result.careerPaths[activeTab] && (() => {
                  const path = result.careerPaths[activeTab];
                  return (
                    <div className="animate-fade-in">
                      <p style={{ color: '#94a3b8', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 16 }}>{path.description}</p>
                      <p style={{ color: '#6366f1', fontSize: '0.83rem', marginBottom: 20, fontStyle: 'italic' }}>Why this suits you: {path.reason}</p>

                      {/* Timeline */}
                      <div style={{ position: 'relative', paddingLeft: 28 }}>
                        <div style={{ position: 'absolute', left: 10, top: 0, bottom: 0, width: 2, background: 'linear-gradient(to bottom, #6366f1, #8b5cf6)' }} />
                        {path.timeline?.map((step, i) => (
                          <div key={i} style={{ marginBottom: 22, position: 'relative' }}>
                            <div style={{ width: 20, height: 20, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', position: 'absolute', left: -31, top: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', color: 'white', fontWeight: 700 }}>{i+1}</div>
                            <div style={{ background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 12, padding: 16 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                                <div>
                                  <div style={{ fontWeight: 700, marginBottom: 2 }}>{step.role}</div>
                                  <div style={{ fontSize: '0.78rem', color: '#6366f1' }}>⏱ {step.timeframe}</div>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                  <div style={{ fontWeight: 600, color: '#22c55e', fontSize: '0.88rem' }}>{formatSalary(step.salaryRange?.min)} - {formatSalary(step.salaryRange?.max)}</div>
                                </div>
                              </div>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 8 }}>
                                {step.requiredSkills?.map(s => <span key={s} className="skill-badge" style={{ fontSize: '0.7rem' }}>{s}</span>)}
                              </div>
                              {step.milestones?.length > 0 && (
                                <ul style={{ paddingLeft: 16, color: '#94a3b8', fontSize: '0.78rem', lineHeight: 1.9 }}>
                                  {step.milestones.map((m, j) => <li key={j}>{m}</li>)}
                                </ul>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Top companies & skills */}
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 16 }}>
                        {path.topCompanies?.length > 0 && (
                          <div style={{ padding: 14, background: '#0a0f1e', borderRadius: 10, border: '1px solid #1e293b' }}>
                            <p style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: 8, color: '#f59e0b' }}>🏢 Top Companies Hiring</p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                              {path.topCompanies.map(c => <span key={c} style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: 6, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', color: '#fcd34d' }}>{c}</span>)}
                            </div>
                          </div>
                        )}
                        {path.skillsToLearn?.length > 0 && (
                          <div style={{ padding: 14, background: '#0a0f1e', borderRadius: 10, border: '1px solid #1e293b' }}>
                            <p style={{ fontWeight: 600, fontSize: '0.82rem', marginBottom: 8, color: '#06b6d4' }}>📚 Skills to Learn</p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                              {path.skillsToLearn.map(s => <span key={s} style={{ fontSize: '0.75rem', padding: '3px 8px', borderRadius: 6, background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)', color: '#67e8f9' }}>{s}</span>)}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Certifications */}
            {result.recommendedCertifications?.length > 0 && (
              <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22 }}>
                <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: '0.95rem' }}>🏆 Recommended Certifications</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {result.recommendedCertifications.map((cert, i) => (
                    <span key={i} style={{ fontSize: '0.82rem', padding: '6px 14px', borderRadius: 20, background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.25)', color: '#c4b5fd' }}>🎓 {cert}</span>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => { setResult(null); }} className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              🔄 Re-run Prediction
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default CareerPathPage;
