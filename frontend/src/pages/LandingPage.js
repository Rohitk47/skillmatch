import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/common/Navbar';

const features = [
  { icon: '🎯', title: 'AI Skill Gap Analyzer', desc: 'Compare your profile to any job. Get exact missing skills + learning roadmap with timeline.' },
  { icon: '🎤', title: 'Mock Interview AI', desc: 'Practice with AI-generated questions. Get feedback on grammar, confidence & technical accuracy.' },
  { icon: '📄', title: 'Resume Improver', desc: 'Boost your ATS score. Get keyword suggestions and professional bullet point improvements.' },
  { icon: '🚀', title: 'Career Path Predictor', desc: 'AI predicts your best career paths with salary projections and required milestones.' },
  { icon: '✅', title: 'Skill Assessment Tests', desc: 'Take recruiter-created skill tests. Earn badges and level up your profile.' },
  { icon: '🏆', title: 'Gamification System', desc: 'Earn points, maintain streaks, unlock badges. Make job hunting actually fun.' },
  { icon: '🌐', title: 'Portfolio Generator', desc: 'AI creates a beautiful portfolio website from your profile. One click deploy.' },
  { icon: '💼', title: 'Smart Job Matching', desc: 'AI matches you to jobs based on skills. See match % for every listing.' },
];

const stats = [
  { number: '50K+', label: 'Active Job Seekers' },
  { number: '5K+', label: 'Companies Hiring' },
  { number: '92%', label: 'Placement Rate' },
  { number: '4.9★', label: 'User Rating' },
];

const LandingPage = () => (
  <div style={{ minHeight: '100vh', background: '#0a0f1e' }}>
    <Navbar />

    {/* Hero */}
    <section style={{ padding: '100px 24px 80px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 600, height: 600, background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ maxWidth: 800, margin: '0 auto', position: 'relative' }}>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 3.8rem)', fontWeight: 800, lineHeight: 1.15, marginBottom: 24 }}>
          Land Your Dream Job with{' '}
          <span style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            AI-Powered Skill Matching
          </span>
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#94a3b8', maxWidth: 600, margin: '0 auto 40px', lineHeight: 1.7 }}>
          SkillMatch goes beyond traditional job portals. Get AI-driven skill gap analysis, mock interviews, resume optimization, and personalized career roadmaps — all in one platform.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/signup" style={{ padding: '14px 32px', borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', textDecoration: 'none', fontWeight: 700, fontSize: '1rem', boxShadow: '0 4px 20px rgba(99,102,241,0.4)' }}>
            🚀 Get Started Free
          </Link>
          <Link to="/jobs" style={{ padding: '14px 32px', borderRadius: 10, border: '1px solid #1e293b', color: '#94a3b8', textDecoration: 'none', fontWeight: 600, fontSize: '1rem' }}>
            Browse Jobs →
          </Link>
        </div>
      </div>
    </section>

    {/* Stats */}
    <section style={{ padding: '40px 24px', borderTop: '1px solid #1e293b', borderBottom: '1px solid #1e293b' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 32, textAlign: 'center' }}>
        {stats.map(s => (
          <div key={s.label}>
            <div style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.number}</div>
            <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </section>

    {/* Features */}
    <section style={{ padding: '80px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 12 }}>Everything You Need to Succeed</h2>
          <p style={{ color: '#94a3b8', fontSize: '1rem', maxWidth: 500, margin: '0 auto' }}>AI tools that actually move the needle on your career growth</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
          {features.map((f, i) => (
            <div key={i} style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 24, transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#334155'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#1e293b'; e.currentTarget.style.transform = 'translateY(0)'; }}>
              <div style={{ fontSize: '2rem', marginBottom: 14 }}>{f.icon}</div>
              <h3 style={{ fontWeight: 700, marginBottom: 8, fontSize: '1rem' }}>{f.title}</h3>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', lineHeight: 1.6 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section style={{ padding: '80px 24px', textAlign: 'center' }}>
      <div style={{ maxWidth: 600, margin: '0 auto', background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 20, padding: '60px 40px' }}>
        <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 16 }}>Ready to Level Up?</h2>
        <p style={{ color: '#94a3b8', marginBottom: 32, lineHeight: 1.6 }}>Join thousands of developers who found their dream job using SkillMatch AI.</p>
        <Link to="/signup" style={{ padding: '14px 40px', borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', textDecoration: 'none', fontWeight: 700, fontSize: '1rem', display: 'inline-block' }}>
          Start for Free →
        </Link>
      </div>
    </section>

    {/* Footer */}
    <footer style={{ padding: '24px', borderTop: '1px solid #1e293b', textAlign: 'center', color: '#475569', fontSize: '0.85rem' }}>
      <div>Built with ❤️ using React + Node.js · SkillMatch © 2025</div>
    </footer>
  </div>
);

export default LandingPage;