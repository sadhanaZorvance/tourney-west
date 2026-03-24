import React, { useState } from 'react';
import { Section, Card, Empty, PoolBadge, PhaseBanner } from '../components/UI';
import { calcStandings, POOL_LABELS } from '../lib/tournament';

const TABS = ['Schedule', 'Standings', 'Pools'];

export default function PublicView({ store }) {
  const [tab, setTab] = useState('Schedule');
  const { teams, matches, pools, config } = store;
  const phase = config.phase;

  const teamName = id => teams.find(t => t.id === id)?.name || '?';

  return (
    <div>
      <PhaseBanner phase={phase} />

      <div style={{ display: 'flex', gap: 4, marginBottom: 20, borderBottom: '1px solid rgba(255,255,255,0.07)', paddingBottom: 0 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            background: 'none', border: 'none', color: tab === t ? '#f0b429' : '#7a90a8',
            fontFamily: "'Barlow', sans-serif", fontSize: 14, fontWeight: tab === t ? 600 : 400,
            padding: '8px 14px', borderBottom: tab === t ? '2px solid #f0b429' : '2px solid transparent',
            marginBottom: -1, cursor: 'pointer',
          }}>{t}</button>
        ))}
      </div>

      {tab === 'Schedule' && <ScheduleView matches={matches} teams={teams} phase={phase} teamName={teamName} />}
      {tab === 'Standings' && <StandingsView teams={teams} matches={matches} phase={phase} />}
      {tab === 'Pools' && <PoolsView pools={pools} teams={teams} matches={matches} />}
    </div>
  );
}

function ScheduleView({ matches, teams, phase, teamName }) {
  const round = phase === 'round2' || phase === 'done' ? 2 : 1;
  const relevant = matches.filter(m => m.round === round);
  if (!relevant.length) return <Empty>No matches scheduled yet.</Empty>;

  const bySlot = {};
  relevant.forEach(m => {
    const k = m.slot || 0;
    if (!bySlot[k]) bySlot[k] = [];
    bySlot[k].push(m);
  });

  return (
    <div>
      {Object.entries(bySlot).sort((a,b) => Number(a[0])-Number(b[0])).map(([slot, ms]) => (
        <div key={slot} style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 11, color: '#7a90a8', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Slot {slot}</div>
          {ms.sort((a,b)=>a.court-b.court).map(m => <MatchRow key={m.id} m={m} teamName={teamName} />)}
        </div>
      ))}
    </div>
  );
}

function MatchRow({ m, teamName }) {
  const done = m.status === 'done';
  const live = m.status === 'live';
  return (
    <Card style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ fontSize: 11, color: '#7a90a8', minWidth: 52 }}>Court {m.court}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 14, fontWeight: done && m.winner === m.t1 ? 600 : 400, color: done && m.winner === m.t1 ? '#3ecf8e' : '#f0f4f8' }}>{teamName(m.t1)}</span>
            {done && <span style={{ fontFamily: "'Barlow Condensed',sans-serif", fontSize: 18, color: '#f0b429' }}>{m.setT1}–{m.setT2}</span>}
            {!done && <span style={{ color: '#7a90a8', fontSize: 12 }}>vs</span>}
            <span style={{ fontSize: 14, fontWeight: done && m.winner === m.t2 ? 600 : 400, color: done && m.winner === m.t2 ? '#3ecf8e' : '#f0f4f8' }}>{teamName(m.t2)}</span>
          </div>
        </div>
        <span className={`pill pill-${m.status}`}>{live ? 'Live' : done ? 'Done' : 'Pending'}</span>
        {m.pool && <PoolBadge pool={m.pool} />}
      </div>
    </Card>
  );
}

function StandingsView({ teams, matches, phase }) {
  const round = phase === 'round2' || phase === 'done' ? 2 : 1;
  const standings = calcStandings(teams.filter(t => !t.withdrawn), matches, round);

  if (!standings.length) return <Empty>No standings yet.</Empty>;

  return (
    <div style={{ background: '#152540', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, overflow: 'hidden' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '28px 1fr 36px 36px 60px', gap: 8, padding: '9px 14px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        {['#','Team','W','L','Net Pts'].map(h => (
          <div key={h} style={{ fontSize: 11, color: '#7a90a8', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{h}</div>
        ))}
      </div>
      {standings.map((row, i) => (
        <div key={row.team.id} style={{
          display: 'grid', gridTemplateColumns: '28px 1fr 36px 36px 60px', gap: 8,
          padding: '11px 14px', borderBottom: i < standings.length-1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
          background: i < 4 ? 'rgba(62,207,142,0.04)' : i < 8 ? 'rgba(99,179,237,0.03)' : 'transparent',
        }}>
          <div style={{ fontSize: 13, color: i < 4 ? '#3ecf8e' : i < 8 ? '#63b3ed' : '#f0b429', fontWeight: 700 }}>{i+1}</div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{row.team.name}</div>
            <div style={{ fontSize: 11, color: '#7a90a8' }}>Group {row.team.group}</div>
          </div>
          <div style={{ fontSize: 14, color: '#3ecf8e', fontWeight: 600 }}>{row.w}</div>
          <div style={{ fontSize: 14, color: row.l ? '#ff5c5c' : '#7a90a8' }}>{row.l}</div>
          <div style={{ fontSize: 13, color: row.netPts > 0 ? '#3ecf8e' : row.netPts < 0 ? '#ff5c5c' : '#7a90a8', fontWeight: 500 }}>
            {row.netPts > 0 ? '+' : ''}{row.netPts}
          </div>
        </div>
      ))}
    </div>
  );
}

function PoolsView({ pools, teams, matches }) {
  if (!pools) return <Empty>Pools are assigned after Round 1 completes.</Empty>;
  return (
    <div>
      {['platinum','diamond','gold'].map(pool => {
        const poolTeams = teams.filter(t => pools[pool]?.includes(t.id));
        const standings = calcStandings(poolTeams, matches, 2, pool);
        return (
          <Section key={pool} title={POOL_LABELS[pool]}>
            {!standings.length ? <Empty>No results yet.</Empty> : (
              <div style={{ background: '#152540', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, overflow: 'hidden' }}>
                {standings.map((row, i) => (
                  <div key={row.team.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: i < standings.length-1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: i===0?'#f0b429':i===1?'#e2e8f0':'#7a90a8', minWidth: 20 }}>{i+1}</span>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500 }}>{row.team.name}</div>
                        <div style={{ fontSize: 11, color: '#7a90a8' }}>{row.team.p1} / {row.team.p2}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: 13 }}>
                      <span style={{ color: '#3ecf8e', fontWeight: 600 }}>{row.w}W</span>
                      <span style={{ color: '#7a90a8', margin: '0 4px' }}>·</span>
                      <span style={{ color: row.netPts >= 0 ? '#3ecf8e' : '#ff5c5c' }}>{row.netPts > 0 ? '+' : ''}{row.netPts}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>
        );
      })}
    </div>
  );
}
