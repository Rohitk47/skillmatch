import React, { useEffect, useState } from 'react';
import Layout from '../components/common/Layout';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const LeaderboardPage = () => {
  const { user } = useAuth();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI.getLeaderboard().then(r => setLeaderboard(r.data.leaderboard)).catch(() => toast.error('Failed to load')).finally(() => setLoading(false));
  }, []);

  const medalColors = ['#f59e0b', '#94a3b8', '#cd7c2f'];

  return (
    <Layout>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        <div style={{ marginBottom: 28, textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: 6 }}>🏆 Leaderboard</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Top performers in the SkillMatch community</p>
        </div>

        {/* Top 3 Podium */}
        {!loading && leaderboard.length >= 3 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 28, alignItems: 'flex-end' }}>
            {[1, 0, 2].map(i => {
              const entry = leaderboard[i];
              if (!entry) return null;
              const heights = [120, 150, 100];
              const order = [1, 0, 2];
              const display = order.indexOf(i);
              return (
                <div key={i} style={{ textAlign: 'center', flex: 1, maxWidth: 150 }}>
                  <div style={{ fontSize: '2rem', marginBottom: 6 }}>{['🥇','🥈','🥉'][i]}</div>
                  <div style={{ width: 52, height: 52, borderRadius: '50%', background: `linear-gradient(135deg, ${medalColors[i]}, ${medalColors[i]}80)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.2rem', color: 'white', margin: '0 auto 8px', border: `2px solid ${medalColors[i]}` }}>
                    {entry.name?.charAt(0).toUpperCase()}
                  </div>
                  <p style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{entry.name}</p>
                  <p style={{ color: medalColors[i], fontWeight: 700, fontSize: '0.9rem' }}>⭐ {entry.points}</p>
                  <div style={{ height: heights[i], background: `${medalColors[i]}20`, border: `1px solid ${medalColors[i]}40`, borderRadius: '8px 8px 0 0', marginTop: 10 }} />
                </div>
              );
            })}
          </div>
        )}

        {/* Full list */}
        <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: 24 }}>{[1,2,3,4,5].map(i => <div key={i} className="skeleton" style={{ height: 60, borderRadius: 8, marginBottom: 8 }} />)}</div>
          ) : leaderboard.map((entry, i) => {
            const isMe = entry._id === user?._id;
            return (
              <div key={entry._id} style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 20px', borderBottom: '1px solid #1e293b', background: isMe ? 'rgba(99,102,241,0.06)' : 'transparent', transition: 'background 0.2s' }}>
                {/* Rank */}
                <div style={{ width: 32, textAlign: 'center', fontWeight: 800, fontSize: i < 3 ? '1.2rem' : '0.9rem', color: i < 3 ? medalColors[i] : '#475569', flexShrink: 0 }}>
                  {i < 3 ? ['🥇','🥈','🥉'][i] : `#${i+1}`}
                </div>

                {/* Avatar */}
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: isMe ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : 'linear-gradient(135deg, #1e293b, #334155)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                  {entry.name?.charAt(0).toUpperCase()}
                </div>

                {/* Name & badges */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{entry.name}</span>
                    {isMe && <span style={{ fontSize: '0.7rem', padding: '1px 6px', borderRadius: 4, background: 'rgba(99,102,241,0.2)', color: '#a5b4fc' }}>You</span>}
                  </div>
                  <div style={{ display: 'flex', gap: 10, fontSize: '0.72rem', color: '#475569', marginTop: 2 }}>
                    <span>Lv.{entry.level}</span>
                    {entry.streak > 0 && <span>🔥 {entry.streak} streak</span>}
                    <span>🏅 {entry.badges?.length || 0} badges</span>
                  </div>
                </div>

                {/* Points */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: i === 0 ? '#f59e0b' : '#f1f5f9' }}>⭐ {entry.points}</div>
                  <div style={{ fontSize: '0.7rem', color: '#475569' }}>points</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};

export default LeaderboardPage;
