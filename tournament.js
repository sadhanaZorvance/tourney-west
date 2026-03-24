// ── Schedule generation ───────────────────────────────────────────────────────

/**
 * Generate Round 1 inter-group round robin fixtures.
 * Each team plays 8 games against teams from OTHER groups.
 * Returns array of { id, t1, t2, court, slot, round:1, status:'pending', score:null }
 */
export function generateRound1(teams, courts = 3) {
  // teams: [{id, name, group:'A'|'B'|'C'}]
  const byGroup = { A: [], B: [], C: [] };
  teams.forEach(t => byGroup[t.group]?.push(t));

  // Cross-group pairings: A vs B, A vs C, B vs C — each pair plays twice (home/away)
  const fixtures = [];
  const pairs = [['A','B'],['A','C'],['B','C']];

  pairs.forEach(([g1, g2]) => {
    const g1teams = byGroup[g1];
    const g2teams = byGroup[g2];
    // Each team in g1 plays each team in g2 (4×4 = 16, but we want each team to play 8)
    // With 3 groups of 4, each team plays all 8 opponents from the other two groups = 8 games ✓
    g1teams.forEach(t1 => {
      g2teams.forEach(t2 => {
        fixtures.push({ t1: t1.id, t2: t2.id });
      });
    });
  });

  // Assign time slots and courts
  return assignSlots(fixtures, courts);
}

function assignSlots(fixtures, courts) {
  const slots = [];
  let slot = 1;
  let courtIdx = 0;
  const shuffled = [...fixtures].sort(() => Math.random() - 0.5);

  return shuffled.map((f, i) => {
    const court = (i % courts) + 1;
    const s = Math.floor(i / courts) + 1;
    return {
      id: `r1_${i}`,
      t1: f.t1,
      t2: f.t2,
      court,
      slot: s,
      round: 1,
      status: 'pending',
      setT1: 0,
      setT2: 0,
      winner: null,
    };
  });
}

/**
 * Generate Round 2 round robin within each pool.
 */
export function generateRound2(pools, courts = 3) {
  // pools: { platinum:[teamId,...], diamond:[...], gold:[...] }
  const allFixtures = [];
  let idx = 0;

  Object.entries(pools).forEach(([pool, teamIds]) => {
    // Round robin: every pair plays once
    for (let i = 0; i < teamIds.length; i++) {
      for (let j = i + 1; j < teamIds.length; j++) {
        allFixtures.push({
          id: `r2_${pool}_${idx++}`,
          t1: teamIds[i],
          t2: teamIds[j],
          pool,
          court: null, // assigned below
          slot: null,
          round: 2,
          status: 'pending',
          setT1: 0,
          setT2: 0,
          winner: null,
        });
      }
    }
  });

  // Slot assignment per pool separately
  const byPool = { platinum: [], diamond: [], gold: [] };
  allFixtures.forEach(f => byPool[f.pool].push(f));

  Object.values(byPool).forEach(pf => {
    pf.forEach((f, i) => {
      f.court = (i % courts) + 1;
      f.slot = Math.floor(i / courts) + 1;
    });
  });

  return allFixtures;
}

// ── Standings calculation ─────────────────────────────────────────────────────

export function calcStandings(teams, matches, round = 1, pool = null) {
  const relevant = matches.filter(m =>
    m.round === round &&
    m.status === 'done' &&
    (pool === null || m.pool === pool)
  );

  const stats = {};
  teams.forEach(t => {
    stats[t.id] = { team: t, w: 0, l: 0, ptW: 0, ptL: 0, netPts: 0 };
  });

  relevant.forEach(m => {
    if (!stats[m.t1] || !stats[m.t2]) return;
    const s1 = stats[m.t1], s2 = stats[m.t2];
    s1.ptW += m.setT1; s1.ptL += m.setT2;
    s2.ptW += m.setT2; s2.ptL += m.setT1;
    if (m.winner === m.t1) { s1.w++; s2.l++; }
    else if (m.winner === m.t2) { s2.w++; s1.l++; }
  });

  Object.values(stats).forEach(s => { s.netPts = s.ptW - s.ptL; });

  return Object.values(stats).sort((a, b) => {
    if (b.w !== a.w) return b.w - a.w;
    if (b.netPts !== a.netPts) return b.netPts - a.netPts;
    // Head to head tiebreaker
    const h2h = relevant.find(m =>
      (m.t1 === a.team.id && m.t2 === b.team.id) ||
      (m.t1 === b.team.id && m.t2 === a.team.id)
    );
    if (h2h) return h2h.winner === b.team.id ? 1 : -1;
    return 0;
  });
}

/**
 * Assign pools based on Round 1 standings.
 * Top 4 → platinum, next 4 → diamond, bottom 4 → gold
 */
export function assignPools(round1Standings) {
  return {
    platinum: round1Standings.slice(0, 4).map(s => s.team.id),
    diamond:  round1Standings.slice(4, 8).map(s => s.team.id),
    gold:     round1Standings.slice(8, 12).map(s => s.team.id),
  };
}

export const POOL_LABELS = {
  platinum: 'Platinum',
  diamond: 'Diamond',
  gold: 'Gold',
};
