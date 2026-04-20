import React, { useState, useRef, useEffect } from 'react';
import { aiAPI } from '../../services/api';
import toast from 'react-hot-toast';

const ChatBot = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "👋 Hi! I'm SkillBot, your AI career assistant. Ask me anything about jobs, skills, interviews, or career growth!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const res = await aiAPI.chat({ message: userMsg, history: messages });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.reply }]);
    } catch {
      toast.error('Chat error. Try again!');
      setMessages(prev => [...prev, { role: 'assistant', content: '❌ Something went wrong. Please try again!' }]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = ['How to crack React interviews?', 'Best skills for 2025', 'How to negotiate salary?', 'Tips for remote work'];

  return (
    <>
      {/* Toggle button */}
      <button onClick={() => setOpen(!open)} style={{
        position: 'fixed', bottom: 24, right: 24, width: 56, height: 56,
        borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
        border: 'none', cursor: 'pointer', fontSize: '1.4rem',
        boxShadow: '0 4px 20px rgba(99,102,241,0.5)', zIndex: 100,
        transition: 'transform 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center'
      }} onMouseEnter={e => e.target.style.transform = 'scale(1.1)'}
        onMouseLeave={e => e.target.style.transform = 'scale(1)'}>
        {open ? '✕' : '🤖'}
      </button>

      {/* Chat window */}
      {open && (
        <div style={{
          position: 'fixed', bottom: 92, right: 24,
          width: 360, height: 480, background: '#0f172a',
          border: '1px solid #1e293b', borderRadius: 16,
          display: 'flex', flexDirection: 'column', zIndex: 100,
          boxShadow: '0 20px 60px rgba(0,0,0,0.6)', animation: 'fadeIn 0.2s ease'
        }}>
          {/* Header */}
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #1e293b', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem' }}>🤖</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>SkillBot</div>
              <div style={{ fontSize: '0.7rem', color: '#22c55e', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                AI Career Assistant
              </div>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '85%', padding: '10px 14px', fontSize: '0.82rem', lineHeight: 1.5,
                  ...(msg.role === 'user'
                    ? { background: 'linear-gradient(135deg, #6366f1, #4f46e5)', color: 'white', borderRadius: '16px 16px 4px 16px' }
                    : { background: '#1e293b', color: '#f1f5f9', borderRadius: '16px 16px 16px 4px', border: '1px solid #334155' })
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', gap: 4, padding: '8px 14px', background: '#1e293b', borderRadius: '16px 16px 16px 4px', width: 'fit-content' }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: '#6366f1', animation: `pulse 1s ease ${i * 0.2}s infinite` }} />
                ))}
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {messages.length === 1 && (
            <div style={{ padding: '0 14px 10px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {suggestions.map(s => (
                <button key={s} onClick={() => setInput(s)} style={{ fontSize: '0.7rem', padding: '4px 10px', borderRadius: 20, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)', color: '#a5b4fc', cursor: 'pointer', fontFamily: 'inherit' }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{ padding: '10px 14px', borderTop: '1px solid #1e293b', display: 'flex', gap: 8 }}>
            <input
              value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Ask me anything..."
              style={{ flex: 1, background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: '8px 12px', color: '#f1f5f9', fontSize: '0.82rem', outline: 'none', fontFamily: 'inherit' }}
            />
            <button onClick={sendMessage} disabled={!input.trim() || loading}
              style={{ width: 36, height: 36, borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #4f46e5)', border: 'none', cursor: 'pointer', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, opacity: (!input.trim() || loading) ? 0.5 : 1 }}>
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
