import React, { useState } from 'react';
import { Btn, Section, Card, Label, Empty } from '../components/UI';
import { generateRound1, generateRound2, calcStandings, assignPools } from '../lib/tournament';

const GROUPS = ['A', 'B', 'C'];

export default function AdminPanel({ store, update }) {
  const [adminTab, setAdminTab] = useState('teams');
  const tabs = ['teams', 'schedule', 'pools', 'corrections', 'config'];

  return (
    <div>
      <div style={{ background: 'rgba(240,180,41,0.08)', border: '1px solid rgba(240,180,41,0.25)', borderRadius: 10, padding: '8px 14px', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontSize: 16 }}>🔐</span>
        <span style={{ fontSize: 13, color: '#f0b429', fontWeight: 600 }}>Admin Panel</span>
        <span style={{ fontSize: 12, color: '#7a90a8', marginLeft: 4 }}>Phase: <b style={{ color: '#f0f4f8' }}>{store.config.phase}</b></span>
      </div>

      <div style={{ display: 'flex', gap: 4, marginBottom: 20, overflowX: 'auto', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setAdminTab(t)} style={{
            background: 'none', border: 'none', color: adminTab === t ? '#f0b429' : '#7a90a8',
            fontFamily: "'Barlow',sans-serif", fontSize: 13, fontWeight: adminTab === t ? 600 : 400,
            padding: '8px 12px', borderBottom: adminTab === t ? '2px solid #f0b429' : '2px solid transparent',
            marginBottom: -1, cursor: 'pointer', whiteSpace: 'nowrap', textTransform: 'capitalize',
          }}>{t}</button>
        ))}
      </div>

      {adminTab === 'teams'       && <TeamsTab store={store} update={update} />}
      {adminTab === 'schedule'    && <ScheduleTab store={store} update={update} />}
      {adminTab === 'pools'       && <PoolsTab store={store} update={update} />}
      {adminTab === 'corrections' && <CorrectionsTab store={store} update={update} />}
      {adminTab === 'config'      && <ConfigTab store={store} update={update} />}
    </div>
  );
}

// ── TEAM EDITOR (shared) ──────────────────────────────────────────────────────

function TeamCard({ t, update, allowDelete = true }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name: t.name, p1: t.p1, p2: t.p2, group: t.group });

  const startEdit = () => { setDraft({ name: t.name, p1: t.p1, p2: t.p2, group: t.group }); setEditing(true); };

  const save = () => {
    const name = draft.name.trim() || `${draft.p1.trim()} / ${draft.p2.trim()}`;
    update(s => ({ ...s, teams: s.teams.map(x => x.id === t.id ? { ...x, ...draft, name } : x) }));
    setEditing(false);
  };

  const remove = () => update(s => ({ ...s, teams: s.teams.filter(x => x.id !== t.id) }));

  if (editing) {
    return (
      <Card style={{ marginBottom: 6 }}>
        <div style={{ display: 'grid', gap: 8 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div><Label>Player 1</Label><input value={draft.p1} onChange={e=>setDraft(d=>({...d,p1:e.target.value}))} /></div>
            <div><Label>Player 2</Label><input value={draft.p2} onChange={e=>setDraft(d=>({...d,p2:e.target.value}))} /></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8 }}>
            <div><Label>Team name</Label><input value={draft.name} onChange={e=>setDraft(d=>({...d,name:e.target.value}))} placeholder="Auto from players" /></div>
            <div><Label>Group</Label>
              <select value={draft.group} onChange={e=>setDraft(d=>({...d,group:e.target.value}))} style={{ width: 70 }}>
                {GROUPS.map(g => <option key={g}>{g}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="primary" onClick={save} full>Save</Btn>
            <Btn variant="ghost" onClick={()=>setEditing(false)} full>Cancel</Btn>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 500, color: t.withdrawn ? '#7a90a8' : '#f0f4f8' }}>
          {t.name}{t.withdrawn && <span style={{ fontSize: 11, color: '#ff5c5c', marginLeft: 8 }}>withdrawn</span>}
        </div>
        <div style={{ fontSize: 12, color: '#7a90a8' }}>{t.p1} &amp; {t.p2}</div>
      </div>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <Btn variant="ghost" small onClick={startEdit}>Edit</Btn>
        {allowDelete && <Btn variant="danger" small onClick={remove}>✕</Btn>}
      </div>
    </Card>
  );
}

// ── TEAMS TAB ────────────────────────────────────────────────────────────────

function TeamsTab({ store, update }) {
  const [bulk, setBulk] = useState('');
  const [p1, setP1] = useState(''); const [p2, setP2] = useState('');
  const [tname, setTname] = useState(''); const [group, setGroup] = useState('A');

  const addOne = () => {
    if (!p1.trim() || !p2.trim()) return;
    const name = tname.trim() || `${p1.trim()} / ${p2.trim()}`;
    update(s => ({ ...s, teams: [...s.teams, { id: Date.now(), name, p1: p1.trim(), p2: p2.trim(), group, withdrawn: false }] }));
    setP1(''); setP2(''); setTname('');
  };

  const addBulk = () => {
    const lines = bulk.split('\n').map(l => l.trim()).filter(Boolean);
    const newTeams = [];
    lines.forEach((line, i) => {
      const grp = GROUPS[Math.floor(newTeams.length / 4) % 3];
      let name, p1, p2;
      if (line.includes(':')) {
        const [n, players] = line.split(':');
        name = n.trim();
        [p1, p2] = players.split(',').map(x => x.trim());
      } else {
        const parts = line.split(',').map(x => x.trim());
        p1 = parts[0]; p2 = parts[1] || parts[0];
        name = `${p1} / ${p2}`;
      }
      if (p1) newTeams.push({ id: Date.now() + i, name, p1, p2: p2 || p1, group: grp, withdrawn: false });
    });
    if (newTeams.length) update(s => ({ ...s, teams: [...s.teams, ...newTeams] }));
    setBulk('');
  };

  const resetPlayers = () => {
    if (window.confirm('Delete ALL players and matches? Cannot be undone.')) {
      update(s => ({ ...s, teams: [], matches: [], pools: null, config: { ...s.config, phase: 'setup' } }));
    }
  };

  const byGroup = { A: [], B: [], C: [] };
  store.teams.forEach(t => byGroup[t.group]?.push(t));

  return (
    <div>
      <Section title="Bulk Add Teams">
        <div style={{ fontSize: 12, color: '#7a90a8', marginBottom: 8 }}>
          One team per line: <code style={{ color: '#f0b429' }}>Player1, Player2</code> or <code style={{ color: '#f0b429' }}>Team Name: Player1, Player2</code><br />
          Groups are auto-assigned A/B/C in order (4 per group).
        </div>
        <textarea value={bulk} onChange={e => setBulk(e.target.value)} placeholder={"Alex Chen, Jordan Kim\nTeam Smash: Sarah Lee, Mike Park\nRita Singh, Tom Wu"} style={{ marginBottom: 8 }} />
        <Btn variant="primary" onClick={addBulk} full disabled={!bulk.trim()}>Add {bulk.split('\n').filter(l=>l.trim()).length} Teams</Btn>
      </Section>

      <Section title="Add Single Team">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
          <div><Label>Player 1</Label><input value={p1} onChange={e=>setP1(e.target.value)} placeholder="Name" /></div>
          <div><Label>Player 2</Label><input value={p2} onChange={e=>setP2(e.target.value)} placeholder="Name" /></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 10, marginBottom: 10 }}>
          <div><Label>Team name (optional)</Label><input value={tname} onChange={e=>setTname(e.target.value)} placeholder="Auto-generated" /></div>
          <div><Label>Group</Label>
            <select value={group} onChange={e=>setGroup(e.target.value)} style={{ width: 80 }}>
              {GROUPS.map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
        </div>
        <Btn variant="primary" onClick={addOne} full disabled={!p1.trim()||!p2.trim()}>Add Team</Btn>
      </Section>

      <Section
        title={`Teams (${store.teams.length}/12)`}
        action={store.teams.length > 0 && <Btn variant="danger" small onClick={resetPlayers}>Delete All</Btn>}
      >
        {GROUPS.map(g => (
          <div key={g} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: '#7a90a8', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 8 }}>Group {g} ({byGroup[g].length})</div>
            {!byGroup[g].length && <div style={{ fontSize: 13, color: '#1e3256', padding: '8px 0' }}>Empty</div>}
            {byGroup[g].map(t => <TeamCard key={t.id} t={t} update={update} allowDelete={true} />)}
          </div>
        ))}
      </Section>
    </div>
  );
}

// ── SCHEDULE TAB ─────────────────────────────────────────────────────────────

function ScheduleTab({ store, update }) {
  const { teams, matches, config } = store;
  const phase = config.phase;
  const r1matches = matches.filter(m => m.round === 1);
  const r1done = r1matches.filter(m => m.status === 'done').length;

  const genR1 = () => {
    if (teams.length < 12) { alert(`Need 12 teams — currently have ${teams.length}`); return; }
    const newMatches = generateRound1(teams, config.courts);
    update(s => ({ ...s, matches: newMatches, config: { ...s.config, phase: 'round1' } }));
  };

  const finishR1 = () => {
    update(s => ({ ...s, config: { ...s.config, phase: 'transition' } }));
  };

  const resetFixtures = () => {
    if (window.confirm('Delete Round 1 fixtures and go back to Setup? Team data is kept.')) {
      update(s => ({ ...s, matches: [], pools: null, config: { ...s.config, phase: 'setup' } }));
    }
  };

  const resetPlayers = () => {
    if (window.confirm('Delete ALL players and fixtures? Cannot be undone.')) {
      update(s => ({ ...s, teams: [], matches: [], pools: null, config: { ...s.config, phase: 'setup' } }));
    }
  };

  const teamName = id => teams.find(t => t.id === id)?.name || '?';

  return (
    <div>
      {phase === 'setup' && (
        <Section title="Generate Round 1">
          <div style={{ fontSize: 13, color: '#7a90a8', marginBottom: 14 }}>
            {teams.length} teams registered. Need 12 to generate schedule.<br />
            {config.courts} courts · {r1matches.length === 0 ? 'No schedule yet' : `${r1matches.length} fixtures`}
          </div>
          <Btn variant="primary" full onClick={genR1} disabled={teams.length < 12}>Generate Round 1 Schedule</Btn>
        </Section>
      )}

      {phase === 'round1' && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ background: 'rgba(62,207,142,0.07)', border: '1px solid rgba(62,207,142,0.2)', borderRadius: 10, padding: '12px 16px', marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#3ecf8e' }}>Round 1 in progress</div>
              <div style={{ fontSize: 12, color: '#7a90a8', marginTop: 2 }}>{r1done} / {r1matches.length} matches done</div>
            </div>
            <Btn variant="success" small onClick={finishR1}>Finish R1 →</Btn>
          </div>

          <StageResetBar
            label="Round 1"
            onResetFixtures={resetFixtures}
            onResetPlayers={resetPlayers}
          />
        </div>
      )}

      {r1matches.length > 0 && (
        <Section title="Round 1 Fixtures">
          {Object.entries(
            r1matches.reduce((acc, m) => { const k = m.slot; if (!acc[k]) acc[k] = []; acc[k].push(m); return acc; }, {})
          ).sort((a,b)=>Number(a[0])-Number(b[0])).map(([slot, ms]) => (
            <div key={slot} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: '#7a90a8', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 8 }}>Slot {slot}</div>
              {ms.sort((a,b)=>a.court-b.court).map(m => (
                <div key={m.id} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: 13 }}>
                  <span style={{ color: '#7a90a8', minWidth: 54 }}>Court {m.court}</span>
                  <span style={{ flex: 1 }}>{teamName(m.t1)} <span style={{ color: '#7a90a8' }}>vs</span> {teamName(m.t2)}</span>
                  {m.status === 'done' && <span style={{ color: '#f0b429', fontFamily: "'Barlow Condensed',sans-serif", fontSize: 16 }}>{m.setT1}–{m.setT2}</span>}
                  <span className={`pill pill-${m.status}`}>{m.status}</span>
                </div>
              ))}
            </div>
          ))}
        </Section>
      )}

      {/* Edit teams inline during Round 1 */}
      {phase === 'round1' && (
        <Section title="Edit Teams">
          <div style={{ fontSize: 12, color: '#7a90a8', marginBottom: 12 }}>Update player names or group assignment without regenerating the schedule.</div>
          {store.teams.map(t => <TeamCard key={t.id} t={t} update={update} allowDelete={false} />)}
        </Section>
      )}
    </div>
  );
}

// ── POOLS TAB ─────────────────────────────────────────────────────────────────

function PoolsTab({ store, update }) {
  const { teams, matches, config, pools } = store;
  const phase = config.phase;

  const standings = calcStandings(teams.filter(t => !t.withdrawn), matches, 1);

  const autoAssign = () => {
    const p = assignPools(standings);
    update(s => {
      const r2 = generateRound2(p, s.config.courts);
      return { ...s, pools: p, matches: [...s.matches, ...r2], config: { ...s.config, phase: 'round2' } };
    });
  };

  const resetR2Fixtures = () => {
    if (window.confirm('Delete Round 2 fixtures and pools? Goes back to Transition. Round 1 scores are kept.')) {
      update(s => ({
        ...s,
        matches: s.matches.filter(m => m.round !== 2),
        pools: null,
        config: { ...s.config, phase: 'transition' },
      }));
    }
  };

  const resetToR1 = () => {
    if (window.confirm('Delete Round 2 AND Round 1 fixtures? Goes back to Setup. Team data is kept.')) {
      update(s => ({ ...s, matches: [], pools: null, config: { ...s.config, phase: 'setup' } }));
    }
  };

  const resetPlayers = () => {
    if (window.confirm('Delete ALL players and ALL fixtures? Cannot be undone.')) {
      update(s => ({ ...s, teams: [], matches: [], pools: null, config: { ...s.config, phase: 'setup' } }));
    }
  };

  const teamName = id => teams.find(t => t.id === id)?.name || '?';

  if (phase === 'setup' || phase === 'round1') {
    return <Empty>Complete Round 1 first to assign pools.</Empty>;
  }

  if (phase === 'transition') {
    return (
      <Section title="Assign Pools for Round 2">
        <div style={{ fontSize: 13, color: '#7a90a8', marginBottom: 14 }}>
          Based on Round 1 standings — top 4 → Platinum, next 4 → Diamond, bottom 4 → Gold.
        </div>
        <div style={{ background: '#152540', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, overflow: 'hidden', marginBottom: 16 }}>
          {standings.map((row, i) => (
            <div key={row.team.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', borderBottom: i < standings.length-1 ? '1px solid rgba(255,255,255,0.05)' : 'none', background: i<4?'rgba(62,207,142,0.04)':i<8?'rgba(99,179,237,0.03)':'rgba(240,180,41,0.03)' }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ fontWeight: 700, color: i<4?'#3ecf8e':i<8?'#63b3ed':'#f0b429', minWidth: 24 }}>{i+1}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{row.team.name}</div>
                  <div style={{ fontSize: 11, color: '#7a90a8' }}>Group {row.team.group} · {row.w}W / Net {row.netPts > 0 ? '+' : ''}{row.netPts}</div>
                </div>
              </div>
              <span className={`pill ${i<4?'pill-platinum':i<8?'pill-diamond':'pill-gold'}`}>{i<4?'Platinum':i<8?'Diamond':'Gold'}</span>
            </div>
          ))}
        </div>
        <Btn variant="primary" full onClick={autoAssign}>Confirm &amp; Generate Round 2 Schedule</Btn>
      </Section>
    );
  }

  return (
    <div>
      <StageResetBar
        label="Round 2"
        onResetFixtures={resetR2Fixtures}
        onResetPlayers={resetPlayers}
        extraAction={{ label: 'Reset to R1', onClick: resetToR1 }}
      />

      {['platinum','diamond','gold'].map(pool => {
        const poolTeamIds = pools?.[pool] || [];
        return (
          <Section key={pool} title={pool.charAt(0).toUpperCase()+pool.slice(1)+' Pool'}>
            {poolTeamIds.map(id => {
              const t = teams.find(x => x.id === id);
              return t
                ? <TeamCard key={id} t={t} update={update} allowDelete={false} />
                : <div key={id} style={{ padding: '8px 0', fontSize: 14, color: '#7a90a8' }}>{teamName(id)}</div>;
            })}
          </Section>
        );
      })}
    </div>
  );
}

// ── STAGE RESET BAR ───────────────────────────────────────────────────────────

function StageResetBar({ label, onResetFixtures, onResetPlayers, extraAction }) {
  return (
    <div style={{ background: 'rgba(255,92,92,0.05)', border: '1px solid rgba(255,92,92,0.15)', borderRadius: 10, padding: '12px 14px', marginBottom: 20 }}>
      <div style={{ fontSize: 11, color: '#ff5c5c', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 10 }}>
        Reset {label}
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Btn variant="danger" small onClick={onResetFixtures}>Reset Fixtures</Btn>
        {extraAction && <Btn variant="danger" small onClick={extraAction.onClick}>{extraAction.label}</Btn>}
        <Btn variant="danger" small onClick={onResetPlayers}>Delete Players</Btn>
      </div>
      <div style={{ fontSize: 11, color: '#7a90a8', marginTop: 8 }}>
        <b style={{ color: '#ff5c5c' }}>Reset Fixtures</b> — clears matches, keeps players &nbsp;·&nbsp;
        <b style={{ color: '#ff5c5c' }}>Delete Players</b> — wipes everything
      </div>
    </div>
  );
}

// ── CORRECTIONS TAB ───────────────────────────────────────────────────────────

function CorrectionsTab({ store, update }) {
  const { teams, pools, config } = store;
  const phase = config.phase;
  const [swapTeam, setSwapTeam] = useState('');
  const [swapToPool, setSwapToPool] = useState('platinum');
  const [replaceTeam, setReplaceTeam] = useState('');
  const [replaceName, setReplaceName] = useState('');
  const [replaceP1, setReplaceP1] = useState('');
  const [replaceP2, setReplaceP2] = useState('');

  if (phase !== 'round2' && phase !== 'transition') {
    return <Empty>Corrections are available during Round 2.</Empty>;
  }

  const withdraw = (id) => {
    update(s => ({
      ...s,
      teams: s.teams.map(t => t.id === id ? { ...t, withdrawn: true } : t),
      matches: s.matches.map(m =>
        (m.t1 === id || m.t2 === id) && m.status === 'pending'
          ? { ...m, status: 'bye', winner: m.t1 === id ? m.t2 : m.t1 }
          : m
      )
    }));
  };

  const swapPool = () => {
    if (!swapTeam) return;
    const tid = Number(swapTeam);
    let fromPool = null;
    if (pools) Object.entries(pools).forEach(([p, ids]) => { if (ids.includes(tid)) fromPool = p; });
    if (!fromPool || fromPool === swapToPool) return;
    update(s => ({
      ...s,
      pools: {
        ...s.pools,
        [fromPool]: s.pools[fromPool].filter(id => id !== tid),
        [swapToPool]: [...(s.pools[swapToPool] || []), tid],
      },
      teams: s.teams.map(t => t.id === tid ? { ...t, pool: swapToPool } : t),
    }));
    setSwapTeam('');
    alert('Team moved. Note: Round 2 match fixtures are NOT regenerated — update scores manually if needed.');
  };

  const replaceWithNew = () => {
    if (!replaceTeam || !replaceName.trim() || !replaceP1.trim()) return;
    const oldId = Number(replaceTeam);
    const newTeam = { id: Date.now(), name: replaceName.trim(), p1: replaceP1.trim(), p2: replaceP2.trim(), group: teams.find(t=>t.id===oldId)?.group || 'A', withdrawn: false };

    update(s => {
      let fromPool = null;
      if (s.pools) Object.entries(s.pools).forEach(([p, ids]) => { if (ids.includes(oldId)) fromPool = p; });
      return {
        ...s,
        teams: [...s.teams.map(t => t.id === oldId ? { ...t, withdrawn: true } : t), newTeam],
        pools: fromPool ? { ...s.pools, [fromPool]: s.pools[fromPool].map(id => id === oldId ? newTeam.id : id) } : s.pools,
        matches: s.matches.map(m => {
          if (m.status !== 'pending') return m;
          if (m.t1 === oldId) return { ...m, t1: newTeam.id };
          if (m.t2 === oldId) return { ...m, t2: newTeam.id };
          return m;
        }),
      };
    });
    setReplaceTeam(''); setReplaceName(''); setReplaceP1(''); setReplaceP2('');
    alert('Team replaced in pending matches and pool.');
  };

  const activeTeams = teams.filter(t => !t.withdrawn);

  return (
    <div>
      <Section title="Edit Teams">
        <div style={{ fontSize: 12, color: '#7a90a8', marginBottom: 12 }}>Edit player names for injury substitutions or corrections.</div>
        {teams.map(t => <TeamCard key={t.id} t={t} update={update} allowDelete={false} />)}
      </Section>

      <Section title="Withdraw Team (injury / no-show)">
        <div style={{ fontSize: 12, color: '#7a90a8', marginBottom: 10 }}>
          Pending matches become byes. Completed matches are unaffected.
        </div>
        {activeTeams.map(t => (
          <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <div>
              <div style={{ fontSize: 14 }}>{t.name}</div>
              <div style={{ fontSize: 11, color: '#7a90a8' }}>Group {t.group}</div>
            </div>
            <Btn variant="danger" small onClick={() => { if (window.confirm(`Withdraw ${t.name}?`)) withdraw(t.id); }}>Withdraw</Btn>
          </div>
        ))}
      </Section>

      <Section title="Swap Team to Different Pool">
        <Label>Select team</Label>
        <select value={swapTeam} onChange={e=>setSwapTeam(e.target.value)} style={{ marginBottom: 10 }}>
          <option value="">Select team…</option>
          {activeTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <Label>Move to pool</Label>
        <select value={swapToPool} onChange={e=>setSwapToPool(e.target.value)} style={{ marginBottom: 10 }}>
          <option value="platinum">Platinum</option>
          <option value="diamond">Diamond</option>
          <option value="gold">Gold</option>
        </select>
        <Btn variant="primary" full onClick={swapPool} disabled={!swapTeam}>Move Team</Btn>
      </Section>

      <Section title="Replace Team with New Team">
        <div style={{ fontSize: 12, color: '#7a90a8', marginBottom: 10 }}>Use when a team drops out and a substitute pair takes over their remaining matches.</div>
        <Label>Team to replace</Label>
        <select value={replaceTeam} onChange={e=>setReplaceTeam(e.target.value)} style={{ marginBottom: 10 }}>
          <option value="">Select team…</option>
          {activeTeams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <div style={{ display: 'grid', gap: 10 }}>
          <div><Label>New team name</Label><input value={replaceName} onChange={e=>setReplaceName(e.target.value)} placeholder="Team name" /></div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div><Label>Player 1</Label><input value={replaceP1} onChange={e=>setReplaceP1(e.target.value)} placeholder="Name" /></div>
            <div><Label>Player 2</Label><input value={replaceP2} onChange={e=>setReplaceP2(e.target.value)} placeholder="Name" /></div>
          </div>
          <Btn variant="primary" full onClick={replaceWithNew} disabled={!replaceTeam||!replaceName.trim()||!replaceP1.trim()}>Replace Team</Btn>
        </div>
      </Section>
    </div>
  );
}

// ── CONFIG TAB ────────────────────────────────────────────────────────────────

function ConfigTab({ store, update }) {
  const { config } = store;
  const set = (k, v) => update(s => ({ ...s, config: { ...s.config, [k]: v } }));

  const resetAll = () => {
    if (window.confirm('Reset ALL tournament data? Cannot be undone.')) {
      update(() => ({ teams: [], matches: [], pools: null, config: { courts: 3, pointsToWin: 21, pointsCap: 25, deuce: true, phase: 'setup' }, adminHash: store.adminHash }));
    }
  };

  return (
    <div>
      <Section title="Tournament Config">
        <div style={{ display: 'grid', gap: 14 }}>
          <div><Label>Courts available</Label>
            <select value={config.courts} onChange={e=>set('courts',Number(e.target.value))}>
              {[2,3,4,5,6].map(n=><option key={n} value={n}>{n} courts</option>)}
            </select>
          </div>
          <div><Label>Points to win</Label>
            <select value={config.pointsToWin} onChange={e=>set('pointsToWin',Number(e.target.value))}>
              {[11,15,21,25].map(n=><option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div><Label>Deuce cap</Label>
            <select value={config.pointsCap} onChange={e=>set('pointsCap',Number(e.target.value))}>
              {[21,23,25,29,30].map(n=><option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e3256', borderRadius: 10, padding: '12px 14px' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>Deuce rule (win by 2)</div>
            </div>
            <div onClick={() => set('deuce', !config.deuce)} style={{ width: 46, height: 26, borderRadius: 13, background: config.deuce ? '#f0b429' : '#1e3256', border: '1px solid rgba(255,255,255,0.15)', position: 'relative', cursor: 'pointer', transition: 'background 0.2s' }}>
              <div style={{ position: 'absolute', top: 3, left: config.deuce ? 23 : 3, width: 18, height: 18, borderRadius: '50%', background: config.deuce ? '#0d1b2e' : '#7a90a8', transition: 'left 0.2s' }} />
            </div>
          </div>
        </div>
      </Section>
      <Section title="Danger Zone">
        <Btn variant="danger" full onClick={resetAll}>Reset All Tournament Data</Btn>
      </Section>
    </div>
  );
}
