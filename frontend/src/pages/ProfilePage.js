import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/common/Layout';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Section = ({ title, children }) => (
  <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 14, padding: 24, marginBottom: 20 }}>
    <h3 style={{ fontWeight: 700, marginBottom: 18, fontSize: '1rem', borderBottom: '1px solid #1e293b', paddingBottom: 12 }}>{title}</h3>
    {children}
  </div>
);

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [form, setForm] = useState({});
  const [expForm, setExpForm] = useState({ company: '', role: '', startDate: '', description: '', current: false });
  const [projForm, setProjForm] = useState({ name: '', description: '', techStack: '', link: '', github: '' });
  const [showExpForm, setShowExpForm] = useState(false);
  const [showProjForm, setShowProjForm] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    userAPI.getProfile().then(r => {
      setProfile(r.data.user);
      setForm({ name: r.data.user.name || '', bio: r.data.user.bio || '', location: r.data.user.location || '', phone: r.data.user.phone || '', desiredRole: r.data.user.desiredRole || '', githubUrl: r.data.user.githubUrl || '', linkedinUrl: r.data.user.linkedinUrl || '', portfolioUrl: r.data.user.portfolioUrl || '', workType: r.data.user.workType || 'any' });
    }).catch(() => toast.error('Failed to load profile')).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await userAPI.updateProfile({ ...form, skills: profile.skills });
      setProfile(res.data.user);
      updateUser({ name: form.name, skills: profile.skills });
      toast.success('Profile saved! ✅');
    } catch { toast.error('Save failed'); }
    finally { setSaving(false); }
  };

  const addSkill = () => {
    if (!skillInput.trim()) return;
    const skills = [...(profile.skills || []), skillInput.trim()];
    setProfile(p => ({ ...p, skills }));
    setSkillInput('');
  };

  const removeSkill = (s) => setProfile(p => ({ ...p, skills: p.skills.filter(sk => sk !== s) }));

  const addExp = async () => {
    if (!expForm.company || !expForm.role) return toast.error('Company and role required');
    try {
      const res = await userAPI.addExperience({ ...expForm, startDate: expForm.startDate || new Date().toISOString() });
      setProfile(p => ({ ...p, experience: res.data.experience }));
      setExpForm({ company: '', role: '', startDate: '', description: '', current: false });
      setShowExpForm(false);
      toast.success('Experience added! +10 pts 🎉');
    } catch { toast.error('Failed to add experience'); }
  };

  const deleteExp = async (id) => {
    try {
      const res = await userAPI.deleteExperience(id);
      setProfile(p => ({ ...p, experience: res.data.experience }));
      toast.success('Experience removed');
    } catch { toast.error('Failed to delete'); }
  };

  const addProj = async () => {
    if (!projForm.name) return toast.error('Project name required');
    try {
      const res = await userAPI.addProject({ ...projForm, techStack: projForm.techStack.split(',').map(s => s.trim()).filter(Boolean) });
      setProfile(p => ({ ...p, projects: res.data.projects }));
      setProjForm({ name: '', description: '', techStack: '', link: '', github: '' });
      setShowProjForm(false);
      toast.success('Project added! +15 pts 🎉');
    } catch { toast.error('Failed to add project'); }
  };

  const deleteProj = async (id) => {
    try {
      const res = await userAPI.deleteProject(id);
      setProfile(p => ({ ...p, projects: res.data.projects }));
      toast.success('Project removed');
    } catch { toast.error('Failed to delete'); }
  };

  const uploadResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('resume', file);
    try {
      const res = await userAPI.uploadResume(fd);
      setProfile(p => ({ ...p, resume: res.data.resume }));
      toast.success('Resume uploaded! +25 pts 📄');
    } catch { toast.error('Upload failed'); }
  };

  if (loading) return <Layout><div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div style={{ width: 40, height: 40, border: '3px solid #1e293b', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /></div></Layout>;

  const inp = (label, key, type = 'text', opts = {}) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500 }}>{label}</label>
      <input className="input-field" type={type} value={form[key] || ''} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} {...opts} />
    </div>
  );

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h1 style={{ fontSize: '1.7rem', fontWeight: 800 }}>👤 My Profile</h1>
          <button onClick={save} disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : '💾 Save Changes'}
          </button>
        </div>

        {/* Gamification bar */}
        <div style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.08))', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 12, padding: '14px 20px', marginBottom: 20, display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {[['⭐', profile?.points || 0, 'Points'], ['🎯', profile?.level || 1, 'Level'], ['🔥', profile?.streak || 0, 'Streak'], ['🏅', profile?.badges?.length || 0, 'Badges']].map(([icon, val, label]) => (
            <div key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem' }}>{icon}</div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{val}</div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Basic Info */}
        <Section title="📋 Basic Information">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
            {inp('Full Name', 'name')}
            {inp('Location', 'location', 'text', { placeholder: 'City, Country' })}
            {inp('Phone', 'phone', 'tel', { placeholder: '+91 ...' })}
            {inp('Desired Role', 'desiredRole', 'text', { placeholder: 'e.g. Senior Developer' })}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500 }}>Work Preference</label>
              <select value={form.workType || 'any'} onChange={e => setForm(p => ({ ...p, workType: e.target.value }))}
                style={{ background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 8, padding: '10px 14px', color: '#f1f5f9', fontSize: '0.9rem', outline: 'none', fontFamily: 'inherit' }}>
                {['any', 'remote', 'onsite', 'hybrid'].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <label style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 500, display: 'block', marginBottom: 6 }}>Bio</label>
            <textarea value={form.bio || ''} onChange={e => setForm(p => ({ ...p, bio: e.target.value }))} placeholder="Brief intro about yourself..."
              rows={3} style={{ width: '100%', background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 8, padding: '10px 14px', color: '#f1f5f9', fontSize: '0.88rem', resize: 'vertical', outline: 'none', fontFamily: 'inherit' }} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14, marginTop: 14 }}>
            {inp('GitHub URL', 'githubUrl', 'url', { placeholder: 'https://github.com/...' })}
            {inp('LinkedIn URL', 'linkedinUrl', 'url', { placeholder: 'https://linkedin.com/in/...' })}
            {inp('Portfolio URL', 'portfolioUrl', 'url', { placeholder: 'https://...' })}
          </div>
        </Section>

        {/* Skills */}
        <Section title="🛠️ Skills">
          <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
            <input className="input-field" placeholder="Add a skill (e.g. React, Python)" value={skillInput}
              onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSkill()} style={{ flex: 1 }} />
            <button onClick={addSkill} className="btn-primary" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>+ Add</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {(profile?.skills || []).map(s => (
              <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 20, background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', color: '#a5b4fc', fontSize: '0.82rem' }}>
                {s}
                <button onClick={() => removeSkill(s)} style={{ background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer', fontSize: '0.9rem', lineHeight: 1, padding: 0 }}>×</button>
              </span>
            ))}
            {(profile?.skills || []).length === 0 && <p style={{ color: '#475569', fontSize: '0.85rem' }}>No skills added yet. Add your tech stack above!</p>}
          </div>
        </Section>

        {/* Experience */}
        <Section title="💼 Work Experience">
          {(profile?.experience || []).map((exp, i) => (
            <div key={exp._id || i} style={{ background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 10, padding: 16, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{exp.role}</div>
                <div style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 4 }}>{exp.company} {exp.current && '· Current'}</div>
                {exp.description && <div style={{ color: '#475569', fontSize: '0.8rem', lineHeight: 1.5 }}>{exp.description}</div>}
              </div>
              <button onClick={() => deleteExp(exp._id)} className="btn-danger" style={{ fontSize: '0.75rem', padding: '4px 10px', flexShrink: 0 }}>Remove</button>
            </div>
          ))}
          {showExpForm ? (
            <div style={{ background: '#0a0f1e', border: '1px solid #334155', borderRadius: 10, padding: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                {[['Company', 'company', 'Acme Corp'], ['Role / Title', 'role', 'Senior Developer']].map(([label, key, ph]) => (
                  <div key={key}>
                    <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: 4 }}>{label}</label>
                    <input className="input-field" placeholder={ph} value={expForm[key]} onChange={e => setExpForm(p => ({ ...p, [key]: e.target.value }))} />
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: 4 }}>Description</label>
                <textarea className="input-field" rows={2} placeholder="What did you work on?" value={expForm.description} onChange={e => setExpForm(p => ({ ...p, description: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <input type="checkbox" id="current" checked={expForm.current} onChange={e => setExpForm(p => ({ ...p, current: e.target.checked }))} />
                <label htmlFor="current" style={{ fontSize: '0.82rem', color: '#94a3b8', cursor: 'pointer' }}>Currently working here</label>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={addExp} className="btn-primary" style={{ fontSize: '0.85rem' }}>Add Experience</button>
                <button onClick={() => setShowExpForm(false)} className="btn-secondary" style={{ fontSize: '0.85rem' }}>Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowExpForm(true)} style={{ width: '100%', padding: 14, border: '2px dashed #1e293b', borderRadius: 10, background: 'transparent', color: '#6366f1', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500, fontFamily: 'inherit', transition: 'all 0.2s' }}
              onMouseEnter={e => e.target.style.borderColor = '#6366f1'}
              onMouseLeave={e => e.target.style.borderColor = '#1e293b'}>
              + Add Experience
            </button>
          )}
        </Section>

        {/* Projects */}
        <Section title="🚀 Projects">
          {(profile?.projects || []).map((proj, i) => (
            <div key={proj._id || i} style={{ background: '#0a0f1e', border: '1px solid #1e293b', borderRadius: 10, padding: 16, marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>{proj.name}</div>
                {proj.description && <div style={{ color: '#94a3b8', fontSize: '0.82rem', marginBottom: 6, lineHeight: 1.5 }}>{proj.description}</div>}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {(proj.techStack || []).map(t => <span key={t} className="skill-badge" style={{ fontSize: '0.7rem' }}>{t}</span>)}
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
                  {proj.link && <a href={proj.link} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: '#6366f1', textDecoration: 'none' }}>🔗 Live</a>}
                  {proj.github && <a href={proj.github} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: '#94a3b8', textDecoration: 'none' }}>📦 GitHub</a>}
                </div>
              </div>
              <button onClick={() => deleteProj(proj._id)} className="btn-danger" style={{ fontSize: '0.75rem', padding: '4px 10px', flexShrink: 0 }}>Remove</button>
            </div>
          ))}
          {showProjForm ? (
            <div style={{ background: '#0a0f1e', border: '1px solid #334155', borderRadius: 10, padding: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                {[['Project Name *', 'name', 'My Awesome App'], ['Tech Stack (comma-separated)', 'techStack', 'React, Node.js, MongoDB'], ['Live URL', 'link', 'https://...'], ['GitHub URL', 'github', 'https://github.com/...']].map(([label, key, ph]) => (
                  <div key={key}>
                    <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: 4 }}>{label}</label>
                    <input className="input-field" placeholder={ph} value={projForm[key]} onChange={e => setProjForm(p => ({ ...p, [key]: e.target.value }))} />
                  </div>
                ))}
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: '0.78rem', color: '#94a3b8', display: 'block', marginBottom: 4 }}>Description</label>
                <textarea className="input-field" rows={2} value={projForm.description} onChange={e => setProjForm(p => ({ ...p, description: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={addProj} className="btn-primary" style={{ fontSize: '0.85rem' }}>Add Project</button>
                <button onClick={() => setShowProjForm(false)} className="btn-secondary" style={{ fontSize: '0.85rem' }}>Cancel</button>
              </div>
            </div>
          ) : (
            <button onClick={() => setShowProjForm(true)} style={{ width: '100%', padding: 14, border: '2px dashed #1e293b', borderRadius: 10, background: 'transparent', color: '#6366f1', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500, fontFamily: 'inherit', transition: 'all 0.2s' }}
              onMouseEnter={e => e.target.style.borderColor = '#6366f1'}
              onMouseLeave={e => e.target.style.borderColor = '#1e293b'}>
              + Add Project
            </button>
          )}
        </Section>

        {/* Resume */}
        <Section title="📄 Resume Upload">
          <input type="file" ref={fileRef} accept=".pdf,.doc,.docx" onChange={uploadResume} style={{ display: 'none' }} />
          {profile?.resume?.filename ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 10, padding: 16 }}>
              <span style={{ fontSize: '2rem' }}>📄</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, marginBottom: 2 }}>{profile.resume.filename}</div>
                <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Uploaded · {new Date(profile.resume.uploadedAt).toLocaleDateString()}</div>
              </div>
              <button onClick={() => fileRef.current.click()} className="btn-secondary" style={{ fontSize: '0.8rem' }}>Replace</button>
            </div>
          ) : (
            <div onClick={() => fileRef.current.click()} style={{ border: '2px dashed #1e293b', borderRadius: 12, padding: 40, textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = '#6366f1'}
              onMouseLeave={e => e.currentTarget.style.borderColor = '#1e293b'}>
              <p style={{ fontSize: '2rem', marginBottom: 10 }}>📤</p>
              <p style={{ fontWeight: 600, marginBottom: 4 }}>Upload your Resume</p>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>PDF, DOC or DOCX · Max 10MB · Earn +25 points</p>
            </div>
          )}
        </Section>
      </div>
    </Layout>
  );
};

export default ProfilePage;
