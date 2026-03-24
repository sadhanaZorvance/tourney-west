import React, { useState, useEffect } from 'react';
import { useStore } from './lib/useStore';
import { isOnline } from './lib/supabase';
import { SyncBar } from './components/UI';
import PublicView from './pages/PublicView';
import AdminPanel from './pages/AdminPanel';
import ScoreEntry from './pages/ScoreEntry';
import './index.css';

const ADMIN_PATH = '/adminwestend';
const ADMIN_PW = process.env.REACT_APP_ADMIN_PASSWORD || 'westend2025';

function hashStr(s) {
  // simple non-crypto hash for UI gating (not security-critical)
  let h = 0;
  for (let i = 0; i < s.length; i++) { h = (Math.imul(31, h) + s.charCodeAt(i)) | 0; }
  return h.toString(36);
}

export default function App() {
  const [store, update, synced] = useStore();
  const [path, setPath] = useState(window.location.pathname);
  const [adminAuthed, setAdminAuthed] = useState(() => sessionStorage.getItem('we_admin') === hashStr(ADMIN_PW));
  const [pw, setPw] = useState('');
  const [pwError, setPwError] = useState(false);
  const [adminTab, setAdminTab] = useState('manage'); // manage | score

  // Listen to URL changes (simple SPA routing)
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const isAdmin = path.startsWith(ADMIN_PATH);

  const tryLogin = () => {
    if (hashStr(pw) === hashStr(ADMIN_PW)) {
      sessionStorage.setItem('we_admin', hashStr(ADMIN_PW));
      setAdminAuthed(true); setPwError(false);
    } else {
      setPwError(true);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0d1b2e' }}>
      {/* Header */}
      <div style={{ background: '#0d1b2e', borderBottom: '1px solid rgba(255,255,255,0.07)', padding: '0 20px' }}>
        <div style={{ maxWidth: 520, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0 10px' }}>
            <div>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 11, color: '#f0b429', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' }}>West End Badminton Club</div>
              <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 26, color: '#f0f4f8', fontWeight: 700, lineHeight: 1.1, letterSpacing: '0.02em' }}>
                {isAdmin ? '⚙ Tournament Admin' : 'Tournament 2025'}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: store.config.phase === 'round1' || store.config.phase === 'round2' ? '#3ecf8e' : '#1e3256', boxShadow: store.config.phase === 'round1' || store.config.phase === 'round2' ? '0 0 7px #3ecf8e' : 'none' }} />
              <span style={{ fontSize: 11, color: '#7a90a8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                {store.config.phase === 'round1' ? 'Round 1 Live' : store.config.phase === 'round2' ? 'Round 2 Live' : store.config.phase}
              </span>
            </div>
          </div>
          <SyncBar synced={synced} isOnline={isOnline} />
        </div>
      </div>

      {/* Body */}
      <div style={{ maxWidth: 520, margin: '0 auto', padding: '20px 20px 40px' }}>
        {!isAdmin && <PublicView store={store} />}

        {isAdmin && !adminAuthed && (
          <div style={{ maxWidth: 320, margin: '60px auto' }}>
            <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 26, color: '#f0b429', marginBottom: 20, textAlign: 'center', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Admin Access</div>
            <input type="password" value={pw} onChange={e=>{setPw(e.target.value);setPwError(false)}} placeholder="Password" onKeyDown={e=>e.key==='Enter'&&tryLogin()} style={{ marginBottom: 10 }} />
            {pwError && <div style={{ fontSize: 13, color: '#ff5c5c', marginBottom: 10 }}>Incorrect password</div>}
            <button onClick={tryLogin} style={{ background: '#f0b429', color: '#0d1b2e', border: 'none', borderRadius: 8, padding: '11px 20px', fontSize: 14, fontWeight: 700, width: '100%', fontFamily: "'Barlow',sans-serif", cursor: 'pointer' }}>Sign In</button>
          </div>
        )}

        {isAdmin && adminAuthed && (
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              <button onClick={()=>setAdminTab('manage')} style={{ flex: 1, background: adminTab==='manage'?'#f0b429':'rgba(255,255,255,0.06)', color: adminTab==='manage'?'#0d1b2e':'#7a90a8', border: 'none', borderRadius: 8, padding: '10px', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'Barlow',sans-serif" }}>Manage</button>
              <button onClick={()=>setAdminTab('score')} style={{ flex: 1, background: adminTab==='score'?'#f0b429':'rgba(255,255,255,0.06)', color: adminTab==='score'?'#0d1b2e':'#7a90a8', border: 'none', borderRadius: 8, padding: '10px', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: "'Barlow',sans-serif" }}>Enter Scores</button>
            </div>
            {adminTab === 'manage' && <AdminPanel store={store} update={update} />}
            {adminTab === 'score' && <ScoreEntry store={store} update={update} />}
          </div>
        )}
      </div>
    </div>
  );
}
