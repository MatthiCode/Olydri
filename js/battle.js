// Moteur de combat pur (sans affichage) : ligne de temps, timbres, oblitérations.
// Chaque action renvoie une liste d'événements que l'interface anime ensuite.
const ELAN_MAX = 6;

class Battle {
  constructor(heroes, group, diff = 'houle', rng = Math.random) {
    this.rng = rng; this.over = null; this.turns = 0;
    const D = DIFFICULTY[diff];
    this.heroes = heroes.map((h, i) => {
      const s = heroStats(h);
      return { ref: h, id: h.id, side: 'hero', i, name: HEROES[h.id].name, hp: h.hp, max: s.hp, s, spd: s.spd,
        elan: 3 + s.start, t: 40 * 100 / s.spd + i, stamp: null, fx: {} };
    });
    const count = {};
    this.foes = group.map(([id, lvl], i) => {
      const e = ENEMIES[id], hp = Math.round((e.hp[0] + e.hp[1] * (lvl - 1)) * D.hp * (e.boss ? 1.75 : 1.2));
      count[id] = (count[id] || 0) + 1;
      const many = group.filter(g => g[0] === id).length > 1;
      return { id, lvl, side: 'foe', i, name: e.name + (many ? ' ' + 'ABCD'[count[id] - 1] : ''), data: e, hp, max: hp,
        s: { atk: (e.atk[0] + e.atk[1] * (lvl - 1)) * D.atk * (e.boss ? 3 : 2.4), def: e.def + lvl * 1.5 }, spd: e.spd,
        t: 75 * 100 / e.spd + i * 6, stamp: null, fx: {}, step: i };
    });
    this.foes.forEach(f => this.plan(f));
  }
  get units() { return [...this.heroes, ...this.foes]; }
  alive(side) { return (side === 'hero' ? this.heroes : this.foes).filter(u => u.hp > 0); }
  next() { return this.units.filter(u => u.hp > 0).sort((a, b) => a.t - b.t)[0]; }

  // Prévision des prochains tours pour la ligne de temps
  forecast(n = 8) {
    const u = this.units.filter(x => x.hp > 0).map(x => ({ x, t: x.t })), out = [];
    while (out.length < n && u.length) {
      u.sort((a, b) => a.t - b.t);
      out.push(u[0].x);
      u[0].t += 100 * 100 / u[0].x.spd;
    }
    return out;
  }
  // Les ennemis annoncent toujours leur prochain coup
  plan(f) {
    const set = f.rage ? f.data.rage : f.data.moves;
    let m = set[f.step++ % set.length];
    if (m.healAll && this.foes.every(x => x.hp <= 0 || x.hp > x.max * 0.85)) m = set[0];
    const al = this.alive('hero');
    f.intent = { move: m, target: m.target === 'all' || m.healAll ? null : al[Math.floor(this.rng() * al.length)] };
  }
  // À appeler quand le tour d'une unité commence
  begin(u) {
    const ev = [];
    const base = u.t; this.units.forEach(x => { x.t -= base; });
    if (u.side === 'hero') {
      u.elan = Math.min(ELAN_MAX, u.elan + 1);
      if (u.s.regen && u.hp < u.max) ev.push(this.heal(u, u.max * u.s.regen));
    }
    if (u.fx.garde && --u.fx.garde <= 0) delete u.fx.garde;
    return ev;
  }
  heal(u, v) {
    v = Math.min(u.max - u.hp, Math.round(v)); u.hp += v;
    return { type: 'heal', u, v };
  }
  hit(from, to, power, stamp, delay = 0) {
    const e = { type: 'hit', from, u: to };
    let v = from.s.atk * power * 60 / (60 + to.s.def) * (0.93 + this.rng() * 0.14);
    if (from.fx.brouille) v *= 0.65;
    if (to.fx.garde) v *= 0.5;
    if (stamp) {
      if (to.data && to.data.weak === stamp) { v *= 1.35; e.weak = true; }
      if (to.stamp && to.stamp !== stamp) {
        v *= 1.7 + (from.s.comb || 0); delay += 22; e.combo = to.stamp; to.stamp = null;
        from.elan = Math.min(ELAN_MAX, from.elan + 1);
      } else to.stamp = stamp;
    }
    if (delay) {
      delay *= 1 + (from.s.delay || 0);
      if (to.data && to.data.boss) delay *= 0.6;
      to.t += delay; e.delay = true;
    }
    e.v = Math.max(1, Math.round(v));
    to.hp = Math.max(0, to.hp - e.v);
    if (to.hp <= 0) { e.ko = true; to.stamp = null; to.fx = {}; }
    if (to.data && to.data.rage && !to.rage && to.hp > 0 && to.hp < to.max / 2) {
      to.rage = true; to.step = 0; this.plan(to); e.rage = true;
    }
    return e;
  }
  skills(u) { return HEROES[u.id].skills.filter(s => s.lvl <= u.ref.lvl); }
  targets(k) {
    if (k.target === 'foe' || k.target === 'foes') return this.alive('foe');
    if (k.target === 'fallen') return this.heroes.filter(h => h.hp <= 0);
    return this.alive('hero');
  }
  can(u, k) { return u.elan >= (k.cost || 0) && this.targets(k).length > 0; }

  heroAct(u, k, target, item) {
    const ev = [{ type: 'act', u, name: k.name, k, target }];
    u.elan -= k.cost || 0;
    if (!item && k.cost === 0) u.elan = Math.min(ELAN_MAX, u.elan + 1);
    const list = k.target === 'foes' ? this.alive('foe') : k.target === 'self' ? [u] : [target];
    for (const x of list) {
      if (k.power) {
        const e = this.hit(u, x, k.power, k.stamp, k.delay); ev.push(e);
        if (k.status && x.hp > 0) { x.fx[k.status] = k.turns; ev.push({ type: 'status', u: x, s: k.status }); }
      } else if (k.status) { x.fx[k.status] = k.turns + 1; ev.push({ type: 'status', u: x, s: k.status }); }
      if (k.heal) ev.push(this.heal(x, item ? k.heal : x.max * k.heal * (1 + u.s.heal)));
      if (k.elan) { x.elan = Math.min(ELAN_MAX, x.elan + k.elan); ev.push({ type: 'elan', u: x, v: k.elan }); }
      if (k.revive) { x.hp = Math.round(x.max * k.revive); x.t = u.t + 60; ev.push({ type: 'revive', u: x, v: x.hp }); }
    }
    this.end(u, k.time || 70);
    return ev;
  }
  foeAct(f) {
    const { move: m } = f.intent, ev = [{ type: 'act', u: f, name: m.name, k: m }];
    const al = this.alive('hero');
    if (m.healAll) this.alive('foe').forEach(x => ev.push(this.heal(x, x.max * m.healAll)));
    else {
      let list = al;
      if (m.target !== 'all') {
        const g = al.find(h => h.fx.garde);
        list = [g || (f.intent.target && f.intent.target.hp > 0 ? f.intent.target : al[0])];
      }
      ev[0].target = list[0];
      for (const h of list) {
        const e = this.hit(f, h, m.power, null, m.delay); ev.push(e);
        if (m.drain) ev.push(this.heal(f, e.v * m.drain));
      }
    }
    if (f.fx.brouille && --f.fx.brouille <= 0) delete f.fx.brouille;
    this.end(f, m.time);
    this.plan(f);
    return ev;
  }
  end(u, time) {
    u.t += time * 100 / u.spd; this.turns++;
    if (!this.alive('foe').length) this.over = 'win';
    else if (!this.alive('hero').length) this.over = 'lose';
  }
  rewards() {
    return this.foes.reduce((r, f) => ({
      xp: r.xp + Math.round(f.data.xp * (1 + (f.lvl - 1) * 0.22)), gold: r.gold + f.data.gold,
    }), { xp: 0, gold: 0 });
  }
}
function gainXp(h, xp) {
  let ups = 0; h.xp += xp;
  while (h.lvl < MAX_LEVEL && h.xp >= xpNeed(h.lvl)) { h.xp -= xpNeed(h.lvl); h.lvl++; h.pts++; ups++; }
  if (h.lvl >= MAX_LEVEL) h.xp = 0;
  if (ups) h.hp = heroStats(h).hp;
  return ups;
}
if (typeof module !== 'undefined') module.exports = { Battle };
