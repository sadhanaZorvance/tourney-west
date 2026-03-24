import React from 'react';

export function Btn({ children, onClick, variant = 'ghost', disabled, full, small, style }) {
  const base = {
    border: 'none', borderRadius: 8, fontFamily: "'Barlow', sans-serif",
    fontWeight: 600, cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.4 : 1,
    padding: small ? '6px 14px' : '10px 18px',
    fontSize: small ? 13 : 14,
    width: full ? '100%' : undefined,
    transition: 'opacity 0.15s',
    ...style,
  };
  const variants = {
    primary: { background: '#f0b429', color: '#0d1b2e' },
    danger:  { background: 'rgba(255,92,92,0.12)', color: '#ff5c5c', border: '1px solid rgba(255,92,92,0.25)' },
    ghost:   { background: 'rgba(255,255,255,0.07)', color: '#f0f4f8', border: '1px solid rgba(255,255,255,0.1)' },
    success: { background: 'rgba(62,207,142,0.12)', color: '#3ecf8e', border: '1px solid rgba(62,207,142,0.25)' },
  };
  return <button onClick={disabled ? undefined : onClick} style={{ ...base, ...variants[variant] }}>{children}</button>;
}

export function Section({ title, children, action }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <h2 style={{ fontSize: 22, color: '#f0b429', fontFamily: "'Barlow Condensed', sans-serif", letterSpacing: '0.05em', textTransform: 'uppercase' }}>{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

export function Card({ children, style, gold }) {
  return (
    <div style={{
      background: '#152540',
      border: `1px solid ${gold ? 'rgba(240,180,41,0.3)' : 'rgba(255,255,255,0.07)'}`,
      borderRadius: 14, padding: '14px 16px', marginBottom: 10, ...style
    }}>{children}</div>
  );
}

export function Label({ children }) {
  return <div style={{ fontSize: 11, color: '#7a90a8', marginBottom: 5, fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase' }}>{children}</div>;
}

export function Empty({ children }) {
  return <div style={{ color: '#7a90a8', fontSize: 13, textAlign: 'center', padding: '28px 0' }}>{children}</div>;
}

export function SyncBar({ synced, isOnline }) {
  const ok = isOnline && synced;
  const warn = !isOnline;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 7,
      padding: '6px 16px', fontSize: 12, fontWeight: 500,
      background: ok ? 'rgba(62,207,142,0.07)' : 'rgba(240,180,41,0.07)',
      borderBottom: `1px solid ${ok ? 'rgba(62,207,142,0.15)' : 'rgba(240,180,41,0.15)'}`,
      color: ok ? '#3ecf8e' : '#f0b429',
    }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: ok ? '#3ecf8e' : '#f0b429', display: 'inline-block', boxShadow: ok ? '0 0 6px #3ecf8e' : 'none' }} />
      {ok ? 'Live sync — all devices in sync' : warn ? 'Offline mode — add Supabase keys to sync' : 'Connecting to sync…'}
    </div>
  );
}

export function PoolBadge({ pool }) {
  const map = { platinum: 'pill-platinum', diamond: 'pill-diamond', gold: 'pill-gold' };
  const labels = { platinum: 'Platinum', diamond: 'Diamond', gold: 'Gold' };
  return <span className={`pill ${map[pool] || 'pill-pending'}`}>{labels[pool] || pool}</span>;
}

export function PhaseBanner({ phase }) {
  const labels = {
    setup: ['Setup', 'Add teams and configure courts'],
    round1: ['Round 1', 'Inter-group round robin in progress'],
    transition: ['Transition', 'Round 1 complete — assign pools for Round 2'],
    round2: ['Round 2', 'Pool tournaments in progress'],
    done: ['Tournament Complete', 'Final standings available'],
  };
  const [title, sub] = labels[phase] || ['—', ''];
  return (
    <div style={{ background: 'rgba(240,180,41,0.08)', border: '1px solid rgba(240,180,41,0.2)', borderRadius: 10, padding: '10px 16px', marginBottom: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 18, color: '#f0b429', letterSpacing: '0.05em', textTransform: 'uppercase' }}>{title}</div>
        <div style={{ fontSize: 12, color: '#7a90a8', marginTop: 1 }}>{sub}</div>
      </div>
    </div>
  );
}
