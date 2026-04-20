import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/common/Layout';
import { testAPI } from '../services/api';
import toast from 'react-hot-toast';

const TestAttemptPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [alreadyAttempted, setAlreadyAttempted] = useState(false);
  const [previousScore, setPreviousScore] = useState(null);
  const [phase, setPhase] = useState('intro'); // intro | attempt | results
  const [currentQ, setCurrentQ] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const timerRef = useRef();

  useEffect(() => {
    testAPI.getTest(id).then(r => {
      setTest(r.data.test); setAlreadyAttempted(r.data.alreadyAttempted); setPreviousScore(r.data.previousScore);
    }).catch(() => { toast.error('Test not found'); navigate('/tests'); }).finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => {
    if (phase === 'attempt' && test) {
      setTimeLeft(test.timeLimit * 60);
      setStartTime(Date.now());
      timerRef.current = setInterval(() => {
        setTimeLeft(t => { if (t <= 1) { clearInterval(timerRef.current); submitTest(); return 0; } return t - 1; });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [phase]);

  const startTest = () => { setPhase('attempt'); setCurrentQ(0); setSelectedAnswers({}); };

  const selectAnswer = (answer) => setSelectedAnswers(prev => ({ ...prev, [currentQ]: answer }));

  const next = () => {
    if (currentQ < test.questions.length - 1) setCurrentQ(currentQ + 1);
    else submitTest();
  };

  const submitTest = async () => {
    clearInterval(timerRef.current);
    setSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);
    const answers = test.questions.map((_, i) => ({ answer: selectedAnswers[i] || '' }));
    try {
      const res = await testAPI.submitTest(id, { answers, timeTaken });
      setResult(res.data);
      setPhase('results');
      toast.success(`Test submitted! Score: ${res.data.result.percentage}% ${res.data.result.passed ? '🎉' : '💪'}`);
    } catch (e) { toast.error('Submission failed'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <Layout><div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div style={{ width: 40, height: 40, border: '3px solid #1e293b', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /></div></Layout>;

  const mins = Math.floor(timeLeft / 60), secs = timeLeft % 60;
  const scoreColor = (s) => s >= 70 ? '#22c55e' : s >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <Layout>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>

        {/* INTRO */}
        {phase === 'intro' && test && (
          <div className="animate-fade-in">
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 32, textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>✅</div>
              <h1 style={{ fontWeight: 800, fontSize: '1.5rem', marginBottom: 6 }}>{test.title}</h1>
              <p style={{ color: '#6366f1', marginBottom: 20 }}>🛠️ {test.skill}</p>
              {test.description && <p style={{ color: '#94a3b8', marginBottom: 20, lineHeight: 1.6 }}>{test.description}</p>}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24, maxWidth: 400, margin: '0 auto 24px' }}>
                {[['❓', `${test.questions?.length}`, 'Questions'], ['⏱', `${test.timeLimit}`, 'Minutes'], ['🎯', `${test.passingScore}%`, 'To Pass']].map(([icon, val, label]) => (
                  <div key={label} style={{ padding: 12, background: '#0a0f1e', borderRadius: 10, border: '1px solid #1e293b' }}>
                    <div style={{ fontSize: '1.2rem' }}>{icon}</div>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{val}</div>
                    <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{label}</div>
                  </div>
                ))}
              </div>
              {alreadyAttempted && <p style={{ color: '#f59e0b', marginBottom: 16, fontSize: '0.85rem' }}>⚠️ Previous score: {previousScore}% — You can retake!</p>}
              {test.badgeOnCompletion && <p style={{ color: '#fcd34d', marginBottom: 20, fontSize: '0.85rem' }}>🏆 Earn the "{test.badgeOnCompletion}" badge on passing!</p>}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button onClick={() => navigate('/tests')} className="btn-secondary">← Back</button>
                <button onClick={startTest} className="btn-primary">Start Test →</button>
              </div>
            </div>
          </div>
        )}

        {/* ATTEMPT */}
        {phase === 'attempt' && test && (
          <div className="animate-fade-in">
            {/* Timer & Progress */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: '0.82rem' }}>
              <span style={{ color: '#94a3b8' }}>Question {currentQ + 1} of {test.questions.length}</span>
              <span style={{ color: timeLeft < 60 ? '#ef4444' : '#94a3b8', fontWeight: timeLeft < 60 ? 700 : 400 }}>⏱ {mins}:{String(secs).padStart(2, '0')}</span>
            </div>
            <div className="progress-bar" style={{ marginBottom: 20 }}>
              <div className="progress-fill" style={{ width: `${(currentQ / test.questions.length) * 100}%` }} />
            </div>

            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 28 }}>
              <h2 style={{ fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.5, marginBottom: 24 }}>
                Q{currentQ + 1}. {test.questions[currentQ].question}
              </h2>

              {/* MCQ Options */}
              {test.questions[currentQ].options?.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                  {test.questions[currentQ].options.map((opt, i) => {
                    const selected = selectedAnswers[currentQ] === opt;
                    return (
                      <button key={i} onClick={() => selectAnswer(opt)}
                        style={{ padding: '13px 18px', borderRadius: 10, border: `1px solid ${selected ? '#6366f1' : '#1e293b'}`, background: selected ? 'rgba(99,102,241,0.12)' : '#0a0f1e', color: selected ? '#a5b4fc' : '#94a3b8', cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9rem', textAlign: 'left', transition: 'all 0.2s', fontWeight: selected ? 600 : 400 }}
                        onMouseEnter={e => { if (!selected) e.currentTarget.style.borderColor = '#334155'; }}
                        onMouseLeave={e => { if (!selected) e.currentTarget.style.borderColor = '#1e293b'; }}>
                        <span style={{ marginRight: 10, fontWeight: 700, color: '#6366f1' }}>{String.fromCharCode(65 + i)}.</span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Text answer */}
              {test.questions[currentQ].type === 'text' && (
                <textarea value={selectedAnswers[currentQ] || ''} onChange={e => selectAnswer(e.target.value)} rows={4}
                  placeholder="Type your answer here..."
                  style={{ width: '100%', background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 8, padding: '12px', color: '#f1f5f9', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit', resize: 'vertical', marginBottom: 20 }} />
              )}

              {/* Navigation */}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {test.questions.map((_, i) => (
                    <button key={i} onClick={() => setCurrentQ(i)} style={{ width: 28, height: 28, borderRadius: 6, border: '1px solid', fontSize: '0.72rem', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
                      borderColor: selectedAnswers[i] ? '#6366f1' : i === currentQ ? '#334155' : '#1e293b',
                      background: selectedAnswers[i] ? 'rgba(99,102,241,0.2)' : i === currentQ ? '#1e293b' : 'transparent',
                      color: selectedAnswers[i] ? '#a5b4fc' : '#94a3b8' }}>
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button onClick={next} disabled={submitting} className="btn-primary" style={{ flexShrink: 0 }}>
                  {submitting ? 'Submitting...' : currentQ < test.questions.length - 1 ? 'Next →' : '✅ Submit'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* RESULTS */}
        {phase === 'results' && result && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ background: '#0f172a', border: `1px solid ${result.result.passed ? '#22c55e' : '#ef4444'}30`, borderRadius: 16, padding: 32, textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>{result.result.passed ? '🎉' : '💪'}</div>
              <h2 style={{ fontWeight: 800, fontSize: '1.5rem', marginBottom: 6 }}>{result.result.passed ? 'Passed!' : 'Keep Practicing!'}</h2>
              <div style={{ fontSize: '3rem', fontWeight: 900, color: scoreColor(result.result.percentage), marginBottom: 8 }}>{result.result.percentage}%</div>
              <p style={{ color: '#94a3b8', marginBottom: 20 }}>{result.result.correctAnswers}/{result.result.totalQuestions} correct · +{result.result.pointsEarned} pts</p>
              {result.result.badgeEarned && (
                <div style={{ display: 'inline-flex', padding: '8px 20px', borderRadius: 20, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#fcd34d', fontWeight: 600, gap: 8, marginBottom: 20 }}>
                  🏆 Badge Earned: {result.result.badgeEarned}
                </div>
              )}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                <button onClick={() => navigate('/tests')} className="btn-secondary">← All Tests</button>
                <button onClick={startTest} className="btn-primary">🔄 Retry</button>
              </div>
            </div>

            {/* Question breakdown */}
            <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 22 }}>
              <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Question Breakdown</h3>
              {result.questionFeedback?.map((fb, i) => (
                <div key={i} style={{ padding: 14, background: '#0a0f1e', borderRadius: 10, marginBottom: 10, borderLeft: `3px solid ${fb.isCorrect ? '#22c55e' : '#ef4444'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <p style={{ fontWeight: 600, fontSize: '0.88rem', flex: 1 }}>Q{i+1}: {fb.question}</p>
                    <span style={{ fontSize: '1rem', flexShrink: 0 }}>{fb.isCorrect ? '✅' : '❌'}</span>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: 4 }}>Your answer: <span style={{ color: fb.isCorrect ? '#22c55e' : '#ef4444' }}>{fb.yourAnswer || '(no answer)'}</span></p>
                  {!fb.isCorrect && <p style={{ fontSize: '0.78rem', color: '#86efac' }}>Correct: {fb.correctAnswer}</p>}
                  {fb.explanation && <p style={{ fontSize: '0.75rem', color: '#475569', marginTop: 6, fontStyle: 'italic' }}>💡 {fb.explanation}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TestAttemptPage;
