import React, { useState } from 'react';
import { Btn, Card, Empty } from '../components/UI';

export default function ScoreEntry({ store, update }) {
  const [activeId, setActiveId] = useState(null);
  const { teams, matches, config } = store;
  const phase = config.phase;

  const round = phase === 'round2' ? 2 : 1;
  const roundMatches = matches.filter(m => m.round === round);
  const pending = roundMatches.filter(m => m.status !== 'done');
  const done = roundMatches.filter(m => m.status === 'done');
  const active = matches.find(m => m.id === activeId);

  const teamName = id => teams.find(t => t.id === id)?.name || '?';

  if (active) {
    return <Scorer match={active} teamName={teamName}
      onScore={(t1, t2, winner) => {
        update(s => ({
          ...s,
          matches: s.matches.map(m => m.id === activeId
            ? { ...m, setT1: t1, setT2: t2, winner, status: 'done' }
            : m)
        }));
        setActiveId(null);
      }}
      onLive={() => {
        update(s => ({ ...s, matches: s.matches.map(m => m.id === activeId ? { ...m, status: 'live' } : m) }));
      }}
      onBack={() => setActiveId(null)}
    />;
  }

  return (
    <div>
      <div style={{ fontSize: 11, color: '#7a90a8', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 14 }}>
        Round {round} — Tap a match to score
      </div>
      {!pending.length && <Empty>No pending matches for this round.</Empty>}
      {pending.map(m => (
        <Card key={m.id} style={{ marginBottom: 8 }} onClick={() => setActiveId(m.id)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{teamName(m.t1)} <span style={{ color: '#7a90a8', fontWeight: 400 }}>vs</span> {teamName(m.t2)}</div>
              <div style={{ fontSize: 12, color: '#7a90a8', marginTop: 3 }}>Slot {m.slot} · Court {m.court}{m.pool ? ` · ${m.pool}` : ''}</div>
            </div>
            <span className={`pill pill-${m.status}`}>{m.status}</span>
          </div>
        </Card>
      ))}

      {done.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 11, color: '#7a90a8', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 10 }}>
            Completed — tap to edit
          </div>
          {done.map(m => {
            const winnerName = teamName(m.winner);
            return (
              <Card key={m.id} style={{ marginBottom: 8, opacity: 0.75 }} onClick={() => setActiveId(m.id)}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>
                      {teamName(m.t1)} <span style={{ color: '#f0b429', fontWeight: 700 }}>{m.setT1}</span>
                      <span style={{ color: '#7a90a8', fontWeight: 400 }}> – </span>
                      <span style={{ color: '#f0b429', fontWeight: 700 }}>{m.setT2}</span> {teamName(m.t2)}
                    </div>
                    <div style={{ fontSize: 12, color: '#3ecf8e', marginTop: 3 }}>W: {winnerName} · Slot {m.slot} · Court {m.court}</div>
                  </div>
                  <span style={{ fontSize: 12, color: '#7a90a8', padding: '4px 8px', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 6 }}>Edit</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Scorer({ match, teamName, onScore, onLive, onBack }) {
  const [t1, setT1] = useState(match.setT1 != null ? String(match.setT1) : '');
  const [t2, setT2] = useState(match.setT2 != null ? String(match.setT2) : '');

  const t1name = teamName(match.t1);
  const t2name = teamName(match.t2);

  const s1 = parseInt(t1, 10);
  const s2 = parseInt(t2, 10);
  const valid = !isNaN(s1) && !isNaN(s2) && s1 !== s2;
  const winner = valid ? (s1 > s2 ? t1name : t2name) : null;

  const submit = () => {
    if (!valid) return;
    onScore(s1, s2, s1 > s2 ? match.t1 : match.t2);
  };

  const inputStyle = {
    background: '#0d1b2e', border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: 8, color: '#f0f4f8', fontSize: 32,
    fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700,
    width: '100%', padding: '10px 0', textAlign: 'center',
    outline: 'none',
  };

  return (
    <div>
      <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#7a90a8', fontSize: 13, cursor: 'pointer', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6, fontFamily: "'Barlow',sans-serif" }}>← Back</button>
      <div style={{ fontSize: 11, color: '#7a90a8', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 20 }}>Slot {match.slot} · Court {match.court}</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <ScoreRow label={`Score for ${t1name}`} value={t1} onChange={setT1} inputStyle={inputStyle} />
        <ScoreRow label={`Score for ${t2name}`} value={t2} onChange={setT2} inputStyle={inputStyle} />
      </div>

      {winner && (
        <div style={{ margin: '18px 0 10px', textAlign: 'center', fontSize: 14, color: '#3ecf8e', fontWeight: 700 }}>
          Winner: {winner}
        </div>
      )}
      {!isNaN(s1) && !isNaN(s2) && s1 === s2 && t1 && t2 && (
        <div style={{ margin: '18px 0 10px', textAlign: 'center', fontSize: 13, color: '#ff5c5c' }}>
          Scores can't be equal — badminton has no draws
        </div>
      )}

      <Btn variant="success" onClick={submit} disabled={!valid} full>Confirm Result</Btn>
      <div style={{ marginTop: 10 }}>
        <Btn variant="ghost" onClick={onLive} full>Mark as Live (in progress)</Btn>
      </div>
    </div>
  );
}

function ScoreRow({ label, value, onChange, inputStyle }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ fontSize: 13, fontWeight: 600, flex: 1, lineHeight: 1.3 }}>{label}</div>
      <input
        type="number" min="0" inputMode="numeric"
        value={value}
        onChange={e => {
          const v = e.target.value;
          if (v === '' || (Number(v) >= 0 && Number(v) <= 25)) onChange(v);
        }}
        onFocus={e => e.target.select()}
        onClick={e => e.target.select()}
        style={{ ...inputStyle, width: 80 }}
      />
    </div>
  );
}
