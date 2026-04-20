import React, { useState } from 'react';
import Layout from '../components/common/Layout';
import { aiAPI } from '../services/api';
import toast from 'react-hot-toast';

const PortfolioPage = () => {
  const [loading, setLoading] = useState(false);
  const [portfolio, setPortfolio] = useState(null);
  const [suggestions, setSuggestions] = useState([]);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await aiAPI.generatePortfolio();
      setPortfolio(res.data.portfolio.html);
      setSuggestions(res.data.portfolio.suggestions || []);
      toast.success('Portfolio generated! 🌐');
    } catch (e) { toast.error(e.response?.data?.message || 'Generation failed'); }
    finally { setLoading(false); }
  };

  const download = () => {
    const blob = new Blob([portfolio], { type: 'text/html' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'my-portfolio.html';
    a.click();
    toast.success('Portfolio downloaded!');
  };

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 6 }}>🌐 AI Portfolio Generator</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>AI creates a beautiful portfolio website from your profile data. Download and deploy instantly.</p>
        </div>

        {!portfolio ? (
          <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 48, textAlign: 'center' }}>
            <div style={{ fontSize: '4rem', marginBottom: 20 }}>🌐</div>
            <h2 style={{ fontWeight: 700, marginBottom: 12 }}>Generate Your Portfolio</h2>
            <p style={{ color: '#94a3b8', maxWidth: 460, margin: '0 auto 28px', lineHeight: 1.7, fontSize: '0.92rem' }}>
              Your AI portfolio will be generated based on your profile data — skills, projects, and experience. Make sure your profile is complete for the best results!
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 12, maxWidth: 500, margin: '0 auto 28px' }}>
              {[['🎨', 'Dark Modern Theme'], ['📱', 'Fully Responsive'], ['⚡', 'One-File HTML'], ['🔗', 'Instant Download']].map(([icon, label]) => (
                <div key={label} style={{ padding: 14, background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 10, fontSize: '0.82rem', color: '#94a3b8' }}>
                  <div style={{ fontSize: '1.4rem', marginBottom: 6 }}>{icon}</div>
                  {label}
                </div>
              ))}
            </div>
            <button onClick={generate} disabled={loading} className="btn-primary" style={{ padding: '13px 36px', fontSize: '1rem' }}>
              {loading ? <><div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Generating Portfolio...</> : '🤖 Generate My Portfolio'}
            </button>
          </div>
        ) : (
          <div className="animate-fade-in">
            {/* Actions */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap' }}>
              <button onClick={download} className="btn-primary">📥 Download HTML</button>
              <button onClick={() => setPortfolio(null)} className="btn-secondary">🔄 Regenerate</button>
              <button onClick={() => { const w = window.open(); w.document.write(portfolio); }} className="btn-secondary">🔗 Preview in New Tab</button>
            </div>

            {/* Suggestions */}
            {suggestions.length > 0 && (
              <div style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, padding: 16, marginBottom: 18 }}>
                <p style={{ fontWeight: 600, fontSize: '0.85rem', color: '#a5b4fc', marginBottom: 8 }}>💡 AI Suggestions:</p>
                <ul style={{ paddingLeft: 20, color: '#94a3b8', fontSize: '0.82rem', lineHeight: 2 }}>
                  {suggestions.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            )}

            {/* Preview */}
            <div style={{ border: '1px solid #1e293b', borderRadius: 14, overflow: 'hidden' }}>
              <div style={{ padding: '10px 16px', background: '#0f172a', borderBottom: '1px solid #1e293b', display: 'flex', gap: 6, alignItems: 'center' }}>
                {['#ef4444','#f59e0b','#22c55e'].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
                <span style={{ fontSize: '0.75rem', color: '#475569', marginLeft: 8 }}>Portfolio Preview</span>
              </div>
              <iframe srcDoc={portfolio} title="Portfolio Preview" style={{ width: '100%', height: 500, border: 'none', background: 'white' }} sandbox="allow-scripts allow-same-origin" />
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default PortfolioPage;
