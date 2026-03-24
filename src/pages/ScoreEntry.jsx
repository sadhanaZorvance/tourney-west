import React, { useState } from 'react';
import { Btn, Card, Empty } from '../components/UI';

export default function ScoreEntry({ store, update }) {
  const [activeId, setActiveId] = useState(null);
  const { teams, matches, config } = store;
  const phase = config.phase;

  const round = phase === 'round2' ? 2 : 1;
  const pending = matches.filter(m => m.round === round && m.status !== 'done');
  const active = matches.find(m => m.id === activeId);

  const teamName = id => teams.find(t => t.id === id)?.name || '?';

  if (active) {
    return <Scorer match={active} teamName={teamName} config={config}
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
        <Card key={m.id} style={{ cursor: 'pointer', marginBottom: 8 }} onClick={() => setActiveId(m.id)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{teamName(m.t1)} <span style={{ color: '#7a90a8', fontWeight: 400 }}>vs</span> {teamName(m.t2)}</div>
              <div style={{ fontSize: 12, color: '#7a90a8', marginTop: 3 }}>Slot {m.slot} · Court {m.court}{m.pool ? ` · ${m.pool}` : ''}</div>
            </div>
            <span className={`pill pill-${m.status}`}>{m.status}</span>
          </div>
        </Card>
      ))}
    </div>
  );
}

function Scorer({ match, teamName, config, onScore, onLive, onBack }) {
  const [t1, setT1] = useState(match.setT1 || 0);
  const [t2, setT2] = useState(match.setT2 || 0);

  const adj = (side, delta) => {
    if (side === 't1') setT1(v => Math.max(0, v + delta));
    else setT2(v => Math.max(0, v + delta));
  };

  const submit = (winner) => {
    onScore(t1, t2, winner === 't1' ? match.t1 : match.t2);
  };

  const t1name = teamName(match.t1);
  const t2name = teamName(match.t2);

  return (
    <div>
      <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#7a90a8', fontSize: 13, cursor: 'pointer', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6, fontFamily: "'Barlow',sans-serif" }}>← Back</button>
      <div style={{ fontSize: 11, color: '#7a90a8', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 4 }}>Slot {match.slot} · Court {match.court}</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, margin: '20px 0' }}>
        <ScoreCol name={t1name} score={t1} onAdd={() => adj('t1',1)} onSub={() => adj('t1',-1)} />
        <div style={{ display: 'flex', alignItems: 'center', color: '#1e3256', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 28 }}>VS</div>
        <ScoreCol name={t2name} score={t2} onAdd={() => adj('t2',1)} onSub={() => adj('t2',-1)} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 8 }}>
        <Btn variant="success" onClick={() => submit('t1')} full>{t1name} wins</Btn>
        <Btn variant="success" onClick={() => submit('t2')} full>{t2name} wins</Btn>
      </div>
      <div style={{ marginTop: 10 }}>
        <Btn variant="ghost" onClick={onLive} full>Mark as Live (in progress)</Btn>
      </div>
    </div>
  );
}

function ScoreCol({ name, score, onAdd, onSub }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{ fontSize: 13, fontWeight: 600, textAlign: 'center', lineHeight: 1.3 }}>{name}</div>
      <div style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 72, lineHeight: 1, color: '#f0b429' }}>{score}</div>
      <Btn variant="primary" onClick={onAdd} style={{ width: '100%', fontSize: 22, padding: '10px 0' }}>+</Btn>
      <Btn variant="ghost" onClick={onSub} small style={{ width: '100%' }}>−</Btn>
    </div>
  );
}
