import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/common/Layout';
import { aiAPI } from '../services/api';
import toast from 'react-hot-toast';

const MockInterviewPage = () => {
  const [phase, setPhase] = useState('setup'); // setup | interview | results
  const [role, setRole] = useState('');
  const [techStack, setTechStack] = useState('');
  const [questions, setQuestions] = useState([]);
  const [tips, setTips] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef();

  const ROLES = ['React Developer', 'Node.js Developer', 'Python Developer', 'Full Stack Developer', 'Data Scientist', 'DevOps Engineer', 'UI/UX Designer', 'Product Manager'];

  useEffect(() => {
    if (phase === 'interview' && questions[currentQ]?.timeLimit) {
      setTimeLeft(questions[currentQ].timeLimit);
      clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current); handleNext(); return 0; } return t - 1; });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [currentQ, phase]);

  const startInterview = async () => {
    if (!role) return toast.error('Select a job role');
    setLoading(true);
    try {
      const res = await aiAPI.mockInterview({ jobRole: role, techStack: techStack.split(',').map(s => s.trim()).filter(Boolean), phase: 'generate' });
      setQuestions(res.data.questions);
      setTips(res.data.tips);
      setAnswers([]);
      setCurrentQ(0);
      setPhase('interview');
      toast.success('Interview started! Good luck 🎤');
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to generate questions'); }
    finally { setLoading(false); }
  };

  const handleNext = () => {
    clearInterval(timerRef.current);
    const updatedAnswers = [...answers, { question: questions[currentQ].question, answer: currentAnswer, questionIndex: currentQ }];
    setAnswers(updatedAnswers);
    setCurrentAnswer('');
    if (currentQ < questions.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      submitForEvaluation(updatedAnswers);
    }
  };

  const submitForEvaluation = async (finalAnswers) => {
    setPhase('evaluating');
    setLoading(true);
    try {
      const res = await aiAPI.mockInterview({ jobRole: role, answers: finalAnswers, phase: 'evaluate' });
      setEvaluation(res.data.evaluation);
      setPhase('results');
      toast.success(`Interview complete! Score: ${res.data.evaluation.overallScore}/100 🎉`);
    } catch (e) { toast.error('Evaluation failed'); setPhase('setup'); }
    finally { setLoading(false); }
  };

  const scoreColor = (s) => s >= 70 ? '#22c55e' : s >= 40 ? '#f59e0b' : '#ef4444';
  const typeColors = { technical: '#6366f1', behavioral: '#f59e0b', situational: '#06b6d4' };
  const hireColors = { strong_yes: '#22c55e', yes: '#86efac', maybe: '#f59e0b', no: '#ef4444' };

  const ScoreBar = ({ label, score }) => (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 4 }}>
        <span style={{ color: '#94a3b8' }}>{label}</span>
        <span style={{ color: scoreColor(score), fontWeight: 600 }}>{score}/100</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${score}%`, background: `linear-gradient(90deg, ${scoreColor(score)}, ${scoreColor(score)}aa)` }} />
      </div>
    </div>
  );

  return (
    <Layout>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 6 }}>🎤 AI Mock Interview</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Practice with AI-generated questions. Get feedback on grammar, confidence & technical accuracy.</p>
        </div>

        {/* SETUP */}
        {phase === 'setup' && (
          <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 28 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Configure Your Interview</h3>
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: 10, fontWeight: 500 }}>Select Job Role *</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {ROLES.map(r => (
                  <button key={r} onClick={() => setRole(r)}
                    style={{ padding: '8px 16px', borderRadius: 8, border: '1px solid', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.83rem', fontWeight: 500, transition: 'all 0.2s',
                      borderColor: role === r ? '#6366f1' : '#1e293b',
                      background: role === r ? 'rgba(99,102,241,0.15)' : 'transparent',
                      color: role === r ? '#a5b4fc' : '#94a3b8' }}>
                    {r}
                  </button>
                ))}
              </div>
              <input className="input-field" placeholder="Or type custom role..." value={role}
                onChange={e => setRole(e.target.value)} style={{ marginTop: 10 }} />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: 8, fontWeight: 500 }}>Tech Stack (comma-separated, optional)</label>
              <input className="input-field" placeholder="e.g. React, TypeScript, Node.js" value={techStack} onChange={e => setTechStack(e.target.value)} />
            </div>
            <div style={{ padding: 16, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 10, marginBottom: 24 }}>
              <p style={{ fontWeight: 600, marginBottom: 8, fontSize: '0.88rem', color: '#a5b4fc' }}>📋 What to expect:</p>
              <ul style={{ paddingLeft: 18, color: '#94a3b8', fontSize: '0.82rem', lineHeight: 2 }}>
                <li>5 questions: mix of technical, behavioral & situational</li>
                <li>Each question has a time limit (shown on screen)</li>
                <li>AI evaluates grammar, confidence & technical accuracy</li>
                <li>Earn points based on your performance</li>
              </ul>
            </div>
            <button onClick={startInterview} disabled={loading || !role} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }}>
              {loading ? <><div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Generating questions...</> : '🚀 Start Interview'}
            </button>
          </div>
        )}

        {/* INTERVIEW */}
        {phase === 'interview' && questions[currentQ] && (
          <div className="animate-fade-in">
            {/* Progress */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: '0.82rem', color: '#94a3b8' }}>
              <span>Question {currentQ + 1} of {questions.length}</span>
              <span style={{ color: timeLeft < 30 ? '#ef4444' : '#94a3b8' }}>⏱ {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}</span>
            </div>
            <div className="progress-bar" style={{ marginBottom: 20 }}>
              <div className="progress-fill" style={{ width: `${((currentQ) / questions.length) * 100}%` }} />
            </div>

            {/* Question */}
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 28, marginBottom: 18 }}>
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <span style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: 10, background: `${typeColors[questions[currentQ].type]}15`, color: typeColors[questions[currentQ].type], border: `1px solid ${typeColors[questions[currentQ].type]}30` }}>{questions[currentQ].type}</span>
                <span style={{ fontSize: '0.75rem', padding: '3px 10px', borderRadius: 10, background: 'rgba(99,102,241,0.1)', color: '#94a3b8' }}>{questions[currentQ].difficulty}</span>
              </div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.5, marginBottom: 14 }}>{questions[currentQ].question}</h2>
              <div style={{ padding: '10px 14px', background: 'rgba(6,182,212,0.05)', border: '1px solid rgba(6,182,212,0.15)', borderRadius: 8, fontSize: '0.8rem', color: '#67e8f9' }}>
                💡 Hint: {questions[currentQ].hint}
              </div>
            </div>

            {/* Answer */}
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 24 }}>
              <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: 10, fontWeight: 500 }}>Your Answer</label>
              <textarea value={currentAnswer} onChange={e => setCurrentAnswer(e.target.value)} rows={6}
                placeholder="Type your answer here..."
                style={{ width: '100%', background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 8, padding: '12px 16px', color: '#f1f5f9', fontSize: '0.9rem', resize: 'vertical', outline: 'none', fontFamily: 'inherit', lineHeight: 1.6 }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#1e293b'} />
              <button onClick={handleNext} className="btn-primary" style={{ marginTop: 14, width: '100%', justifyContent: 'center', padding: '12px' }}>
                {currentQ < questions.length - 1 ? `Next Question →` : '✅ Finish & Get Feedback'}
              </button>
            </div>
          </div>
        )}

        {/* EVALUATING */}
        {phase === 'evaluating' && (
          <div style={{ textAlign: 'center', padding: 80 }}>
            <div style={{ width: 60, height: 60, border: '4px solid #1e293b', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 24px' }} />
            <h2 style={{ fontWeight: 700, marginBottom: 8 }}>🤖 AI is evaluating your answers...</h2>
            <p style={{ color: '#94a3b8' }}>Analyzing grammar, confidence, and technical accuracy</p>
          </div>
        )}

        {/* RESULTS */}
        {phase === 'results' && evaluation && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Overall score */}
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 28, textAlign: 'center' }}>
              <div style={{ width: 120, height: 120, borderRadius: '50%', background: `conic-gradient(${scoreColor(evaluation.overallScore)} ${evaluation.overallScore * 3.6}deg, #1e293b 0deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                <div style={{ width: 90, height: 90, borderRadius: '50%', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                  <span style={{ fontSize: '1.8rem', fontWeight: 800, color: scoreColor(evaluation.overallScore) }}>{evaluation.overallScore}</span>
                  <span style={{ fontSize: '0.7rem', color: '#475569' }}>/ 100</span>
                </div>
              </div>
              <h2 style={{ fontWeight: 800, marginBottom: 8 }}>Interview Complete! 🎉</h2>
              <p style={{ color: '#94a3b8', maxWidth: 500, margin: '0 auto 16px', fontSize: '0.9rem', lineHeight: 1.6 }}>{evaluation.interviewSummary}</p>
              <div style={{ display: 'inline-flex', padding: '6px 16px', borderRadius: 20, fontSize: '0.85rem', fontWeight: 700, background: `${hireColors[evaluation.hireRecommendation]}15`, border: `1px solid ${hireColors[evaluation.hireRecommendation]}40`, color: hireColors[evaluation.hireRecommendation] }}>
                Hire Signal: {evaluation.hireRecommendation?.replace('_', ' ').toUpperCase()}
              </div>
            </div>

            {/* Strengths & Improvements */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { title: '💪 Top Strengths', items: evaluation.topStrengths, color: '#22c55e' },
                { title: '⚡ Areas to Improve', items: evaluation.areasToImprove, color: '#f59e0b' },
              ].map(s => (
                <div key={s.title} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 20 }}>
                  <h3 style={{ fontWeight: 700, marginBottom: 12, fontSize: '0.9rem', color: s.color }}>{s.title}</h3>
                  <ul style={{ paddingLeft: 18, color: '#94a3b8', fontSize: '0.85rem', lineHeight: 2 }}>
                    {(s.items || []).map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              ))}
            </div>

            {/* Per-question feedback */}
            {evaluation.feedback?.map((fb, i) => (
              <div key={i} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                  <h3 style={{ fontWeight: 700, fontSize: '0.95rem', flex: 1 }}>Q{i + 1}: {answers[i]?.question}</h3>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {[['Score', fb.score], ['Grammar', fb.grammar], ['Technical', fb.technicalAccuracy], ['Confidence', fb.confidence]].map(([l, v]) => (
                      <div key={l} style={{ textAlign: 'center', padding: '4px 10px', background: `${scoreColor(v)}10`, border: `1px solid ${scoreColor(v)}30`, borderRadius: 8 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 700, color: scoreColor(v) }}>{v}</div>
                        <div style={{ fontSize: '0.6rem', color: '#475569' }}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>
                {fb.modelAnswer && (
                  <div style={{ padding: 14, background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: 8, marginBottom: 12 }}>
                    <p style={{ fontSize: '0.78rem', color: '#86efac', fontWeight: 600, marginBottom: 4 }}>✅ Model Answer:</p>
                    <p style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.6 }}>{fb.modelAnswer}</p>
                  </div>
                )}
                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.75rem', color: '#22c55e', fontWeight: 600, marginBottom: 4 }}>👍 Good:</p>
                    <ul style={{ paddingLeft: 16, color: '#94a3b8', fontSize: '0.8rem', lineHeight: 1.8 }}>
                      {(fb.positives || []).map((p, j) => <li key={j}>{p}</li>)}
                    </ul>
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 600, marginBottom: 4 }}>🔧 Improve:</p>
                    <ul style={{ paddingLeft: 16, color: '#94a3b8', fontSize: '0.8rem', lineHeight: 1.8 }}>
                      {(fb.improvements || []).map((p, j) => <li key={j}>{p}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            ))}

            <button onClick={() => { setPhase('setup'); setEvaluation(null); setQuestions([]); setAnswers([]); setCurrentQ(0); }} className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }}>
              🔄 Start New Interview
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MockInterviewPage;
