// node tests/check.js — vérifie l'accessibilité des cartes et l'équilibrage des combats.
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['data', 'battle', 'world'].map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n');
const X = vm.runInNewContext(src + ';({MAPS,MAP_ORDER,WORLD_W,WORLD_H,walkable,Battle,newState,newHero,heroStats,gainXp,HEROES,TALENTS,objective,ENEMIES})', { console, Math });
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('ÉCHEC', m); } };

// 1. Tout point d'intérêt doit être atteignable à pied ; les brumes doivent vraiment bloquer.
function flood(m, s) {
  const st = 12, seen = new Set(), q = [[Math.round(m.start[0] / st), Math.round(m.start[1] / st)]];
  while (q.length) { const [a, b] = q.pop(), k = a + ',' + b; if (seen.has(k) || !X.walkable(m, a * st, b * st, s)) continue; seen.add(k); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
  return (x, y, r = 60) => [...seen].some(k => { const [a, b] = k.split(',').map(Number); return Math.hypot(a * st - x, b * st - y) < r; });
}
const all = { f: new Proxy({}, { get: () => 1 }) };
for (const id of X.MAP_ORDER) {
  const m = X.MAPS[id], r = flood(m, all), z = flood(m, { f: {} });
  for (const e of [...m.npcs, ...m.chests, ...m.foes, m.boss, ...(m.flowers || [])]) ok(r(e[1], e[2], 45), `${id} : ${e[0]} inaccessible`);
  for (const e of [...m.boxes, ...(m.bells || []), m.dock]) ok(r(e[0], e[1], 45), `${id} : point ${e} inaccessible`);
  ok(!z(m.boss[1], m.boss[2]), `${id} : la brume ne bloque pas le boss`);
  // le boss d'un pont doit être inévitable
  console.log(id, 'arbres', m.trees.length);
}

// 2. Simulation d'une partie complète avec un joueur correct mais pas parfait.
function play(party, group, diff, items) {
  const b = new X.Battle(party, group, diff); let n = 0;
  while (!b.over && n++ < 400) {
    const u = b.next(); b.begin(u);
    if (u.side === 'foe') { b.foeAct(u); continue; }
    const sk = b.skills(u).filter(k => b.can(u, k)), foes = b.alive('foe');
    const low = b.alive('hero').sort((a, c) => a.hp / a.max - c.hp / c.max)[0], fallen = b.heroes.find(h => h.hp <= 0);
    const S = i => sk.find(k => k.id === i);
    if (fallen && S('recu')) { b.heroAct(u, S('recu'), fallen); continue; }
    if (fallen && items.sels > 0) { items.sels--; b.heroAct(u, { name: 'Sels', revive: 0.4, target: 'fallen' }, fallen, true); continue; }
    if (low.hp / low.max < 0.5 && S('ps')) { b.heroAct(u, S('ps'), low); continue; }
    if (low.hp / low.max < 0.35 && items.tisane > 0) { items.tisane--; b.heroAct(u, { name: 'Tisane', heal: 90, target: 'ally' }, low, true); continue; }
    if (S('rempart') && !u.fx.garde && b.heroes.length > 1 && Math.random() < 0.35) { b.heroAct(u, S('rempart'), u); continue; }
    const at = sk.filter(k => k.power).sort((a, c) => c.cost - a.cost), k = Math.random() < 0.7 ? at[0] : at[at.length - 1];
    const T = foes.sort((a, c) => ((c.stamp && c.stamp !== k.stamp) - (a.stamp && a.stamp !== k.stamp)) || a.hp - c.hp)[0];
    b.heroAct(u, k, T);
  }
  b.heroes.forEach(h => { h.ref.hp = Math.max(h.hp, 0); });
  return b;
}
for (const diff of ['calme', 'houle', 'tempete']) {
  const boss = {}, lv = {}, turns = {}; let N = 200;
  for (let r = 0; r < N; r++) {
    const s = X.newState(diff), items = { tisane: 4, sels: 1 };
    const add = i => { const h = X.newHero(i, s.party[0].lvl); s.party.push(h); };
    const heal = () => s.party.forEach(h => { while (h.pts > 0) { const i = h.tal.findIndex(v => v < 3); if (i < 0) break; h.tal[i]++; h.pts--; } h.hp = X.heroStats(h).hp; });
    const fight = (g, name) => {
      for (let t = 0; t < 6; t++) {
        heal(); const b = play(s.party, g, diff, items);
        const k = name || 'mobs'; boss[k] = boss[k] || [0, 0]; boss[k][1]++; (turns[k] = turns[k] || []).push(b.turns);
        if (b.over === 'win') { boss[k][0]++; const w = b.rewards(); s.party.forEach(h => X.gainXp(h, w.xp)); return; }
      }
    };
    add('tocsin');
    for (const id of X.MAP_ORDER) {
      const m = X.MAPS[id]; if (id === 'landes') add('virgule'); items.tisane += 2; items.sels++;
      m.foes.filter((f, i) => i < 4).forEach(f => fight(f[3], id));
      (lv[id] = lv[id] || []).push(s.party[0].lvl); items.tisane = Math.max(items.tisane, 3); items.sels = Math.max(items.sels, 1);
      fight(m.boss[3], m.boss[0]);
    }
  }
  console.log('\n' + diff); for (const k in boss) console.log(' ', k.padEnd(10), (boss[k][0] / boss[k][1] * 100).toFixed(0) + ' % victoires,', (turns[k].reduce((a, b) => a + b) / turns[k].length).toFixed(1), 'actions');
  console.log('  niveau avant boss :', Object.entries(lv).map(([k, v]) => k + ' ' + (v.reduce((a, b) => a + b) / N).toFixed(1)).join(', '));
  if (diff !== 'tempete') for (const k in boss) ok(boss[k][0] / boss[k][1] > 0.55, `${diff} : ${k} trop dur`);
}
console.log(bad ? `\n${bad} échec(s)` : '\nTout est bon'); process.exit(bad ? 1 : 0);
