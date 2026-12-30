// Brumelame — boucle principale, exploration, interface et mise en scène des combats.
const $ = q => document.querySelector(q);
const cv = $('#cv'), ctx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SAVE = 'brumelame.save.v1';
let W = 0, H = 0, T = 0, mode = 'title', S = null, M = null, last = 0;
let keys = {}, hold = null, foes = [], trail = [], face = 1, moving = 0, safe = 0, land = null, landId = '', near = null, ferryT = 0;
let testSpeed = 1; // accéléré par les tests
const wait = ms => new Promise(r => setTimeout(r, ms / testSpeed / (S && S.fast && mode === 'battle' ? 2 : 1)));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function resize() {
  const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight;
  cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', resize);

// ——— Sauvegarde ———
function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { /* stockage indisponible */ } }
function load() { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === 1 ? s : null; } catch (e) { return null; } }

// ——— Petites interfaces ———
let toastT;
function toast(m, ms = 3200) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }
function banner(a, b) { const e = $('#banner'); e.innerHTML = `<b>${esc(a)}</b>${esc(b)}`; e.classList.add('on'); setTimeout(() => e.classList.remove('on'), 2400); }
function portrait(c, id, full) {
  const x = c.getContext('2d'), w = c.width, boss = { crabe: .62, souffleur: .62, dame: .66, rebut: .52, cire: .85, statue: .9 }[id] || 1.1;
  x.clearRect(0, 0, w, w);
  const hero = HEROES[id] || NPC_LOOK[id];
  sprite(x, id, w / 2, w * (full || !hero ? .9 : 1.12), w / 86 * (full ? .95 : hero ? 1.35 : boss), .8);
}
let dlg = null;
function talk(lines) {
  return new Promise(done => { dlg = { lines, i: -1, done, n: 0 }; $('#dialog').hidden = false; nextLine(); });
}
function nextLine() {
  if (!dlg) return;
  const cur = dlg.lines[dlg.i];
  if (cur && dlg.n < cur[1].length) { dlg.n = cur[1].length; $('#say').textContent = cur[1]; return; }
  if (++dlg.i >= dlg.lines.length) { const d = dlg.done; dlg = null; $('#dialog').hidden = true; d(); return; }
  const [who] = dlg.lines[dlg.i], letter = who === 'lettre'; dlg.n = 0;
  $('#dialog').classList.toggle('letter', letter);
  $('#who').textContent = letter ? '' : who === 'dame' && !S.f.l3 ? 'La Dame' : (HEROES[who] || ENEMIES[who] || { name: who[0].toUpperCase() + who.slice(1) }).name;
  if (!letter) portrait($('#face'), who);
  Sound.fx('parle');
}
$('#dialog').onclick = nextLine;

function modal(title, tabs, render) {
  $('#modal').hidden = false; $('#modal h2').textContent = title;
  let cur = 0; const nav = $('#modal nav'), body = $('#modal .body');
  const draw = () => {
    nav.innerHTML = tabs.map((t, i) => `<button class="${i === cur ? 'on' : ''}" data-i="${i}">${t}</button>`).join('');
    nav.querySelectorAll('button').forEach(b => b.onclick = () => { cur = +b.dataset.i; Sound.fx('clic'); draw(); });
    const y = body.scrollTop; body.innerHTML = ''; render(body, cur, draw); body.scrollTop = y;
    body.querySelectorAll('canvas[data-p]').forEach(c => portrait(c, c.dataset.p, 1));
  };
  draw(); $('#close').focus({ preventScroll: true });
}
function closeModal() { $('#modal').hidden = true; keys = {}; hud(); }
$('#close').onclick = closeModal;
const busy = () => dlg || !$('#modal').hidden || mode !== 'map' || ferryT > 0;

// ——— Écran-titre ———
function titleMenu(step) {
  const s = load(), m = $('#titleMenu');
  if (step) {
    m.innerHTML = Object.entries(DIFFICULTY).map(([k, d]) => `<button data-d="${k}" class="${k === 'houle' ? 'main' : ''}">${d.name}<small>${d.desc}</small></button>`).join('') + '<button data-b>Retour</button>';
    m.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { Sound.unlock(); S = newState(b.dataset.d); start(true); });
    m.querySelector('[data-b]').onclick = () => titleMenu();
    return;
  }
  m.innerHTML = (s ? `<button id="cont" class="main">Reprendre la tournée<small>${MAPS[s.map].name}, niveau ${s.party[0].lvl}</small></button>` : '') + `<button id="new" class="${s ? '' : 'main'}">Nouvelle tournée</button><button id="how">Comment jouer</button>`;
  if (s) $('#cont').onclick = () => { Sound.unlock(); S = s; start(); };
  $('#new').onclick = () => { Sound.unlock(); Sound.music('titre'); titleMenu(1); };
  $('#how').onclick = () => modal('Comment jouer', [], help);
}
function help(b) {
  b.innerHTML = `<p><b>Se déplacer.</b> Flèches, ZQSD ou WASD. À la souris ou au doigt : maintenir appuyé vers l'endroit voulu.</p>
  <p><b>Agir.</b> Espace, Entrée, ou le bouton qui apparaît près d'un habitant, d'un coffre ou d'une boîte aux lettres. La boîte rouge soigne l'équipe et sauvegarde.</p>
  <p><b>Combattre.</b> La file du haut montre qui jouera ensuite. Les ennemis annoncent leur prochain coup : on peut les retarder, les brouiller ou se protéger.</p>
  <p><b>Timbres.</b> Chaque attaque colle le timbre du héros : sel pour Pélagie, bronze pour Tocsin, encre pour Virgule. Frapper une cible déjà timbrée avec un timbre <b>différent</b> l'oblitère : gros dégâts, retard, et un élan de plus.</p>
  <p><b>Élan.</b> Il paie les techniques. On en gagne un par tour, et un de plus avec le coup de base.</p>
  <p><b>Progresser.</b> Chaque niveau donne un point de talent, à placer dans le sac. Les timbres rares s'équipent au même endroit.</p>`;
}
function start(fresh) {
  $('#title').hidden = true; $('#hud').hidden = false; mode = 'map'; enter(S.map, S.x, S.y); cv.focus();
  if (fresh) { save(); talk([['pelagie', 'Six heures du matin, brume au genou, sacoche presque vide. Une bonne journée pour une factrice.'], ['pelagie', 'Oriel veut me voir devant le bureau de poste, là-haut, à gauche.']]); }
}
function enter(id, x, y) {
  S.map = id; M = MAPS[id]; [S.x, S.y] = x == null ? M.start : [x, y]; trail = []; keys = {}; hold = null; safe = 1.5;
  foes = M.foes.filter(f => !(f[4] && S.f[f[0]])).map(f => ({ id: f[0], hx: f[1], hy: f[2], x: f[1], y: f[2], g: f[3], once: f[4], a: Math.random() * 6 }));
  if (!S.f[M.boss[4]]) foes.push({ id: M.boss[0], hx: M.boss[1], hy: M.boss[2], x: M.boss[1], y: M.boss[2], g: M.boss[3], boss: M.boss, a: 0 });
  Sound.music(M.music); banner(M.name, M.sub); paintLand(); hud();
}
function hud() {
  if (!S || mode === 'title') return;
  $('#goal span').textContent = objective(S)[0];
  $('#party').innerHTML = S.party.map(h => { const m = heroStats(h).hp; return `<div class="mini">${HEROES[h.id].name} ${h.lvl}<div class="bar ${h.hp < m * .35 ? 'low' : ''}"><i style="width:${h.hp / m * 100}%"></i></div></div>`; }).join('');
  const p = S.party.reduce((a, h) => a + (spendable(h) ? h.pts : 0), 0); $('#bMenu').textContent = p ? `Sac (${p} talent${p > 1 ? 's' : ''})` : 'Sac';
}
const spendable = h => h.pts > 0 && h.tal.some(v => v < TALENT_MAX);

// ——— Rendu de l'île (pré-dessinée une fois) ———
function blobPath(c, b, m, dy = 0) { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = blobR(b, a); c.lineTo(b[0] + Math.cos(a) * (b[2] - m) * r, b[1] + dy + Math.sin(a) * (b[3] - m) * r); } c.closePath(); }
function paintLand() {
  if (landId === M.id) return; landId = M.id;
  land = document.createElement('canvas'); land.width = WORLD_W; land.height = WORLD_H;
  const c = land.getContext('2d'), fill = (m, f, dy) => M.blobs.forEach(b => { blobPath(c, b, m, dy); c.fillStyle = f; c.fill(); });
  fill(-48, '#ffffff22'); fill(-26, '#ffffff33'); fill(-4, INK, 22); fill(0, '#9b6b63', 18); fill(-3, INK); fill(0, M.sand); fill(26, M.grass[1]); fill(40, M.grass[0]);
  c.lineCap = 'round';
  const R = rnd(77);
  c.save(); c.beginPath(); // herbe seulement à l'intérieur
  for (let i = 0; i < 1500; i++) { const x = R() * WORLD_W, y = R() * WORLD_H; if (!M.blobs.some(b => inBlob(b, x, y, 48))) continue; c.strokeStyle = R() < .5 ? M.grass[1] : '#ffffff55'; c.lineWidth = 2.5; c.beginPath(); const s = 4 + R() * 6; c.moveTo(x - s, y - s * .6); c.quadraticCurveTo(x - 1, y - 2, x, y); c.quadraticCurveTo(x + 1, y - 3, x + s, y - s * .8); c.stroke(); }
  c.restore();
  for (const [w, col] of [[50, '#00000014'], [42, M.path]]) { c.strokeStyle = col; c.lineWidth = w; for (const p of M.paths) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[2], p[3]); c.stroke(); } }
  for (let i = 0; i < 500; i++) { const p = M.paths[R() * M.paths.length | 0], t = R(), x = p[0] + (p[2] - p[0]) * t + (R() - .5) * 34, y = p[1] + (p[3] - p[1]) * t + (R() - .5) * 34; c.fillStyle = '#00000012'; c.beginPath(); c.ellipse(x, y, 3 + R() * 4, 2 + R() * 2, 0, 0, TAU); c.fill(); }
  const plank = (b, w) => {
    const L = Math.hypot(b[2] - b[0], b[3] - b[1]); c.save(); c.translate(b[0], b[1]); c.rotate(Math.atan2(b[3] - b[1], b[2] - b[0]));
    c.fillStyle = '#1b0f2a55'; c.fillRect(0, -w + 14, L, w * 2);
    for (let x = 0; x < L; x += 14) { c.fillStyle = (x / 14 | 0) % 3 ? '#c98d5a' : '#b5774a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(x, -w + ((x * 7) % 5) - 2, 13, w * 2, 2); c.fill(); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -w); c.lineTo(L, -w); c.moveTo(0, w); c.lineTo(L, w); c.stroke(); c.strokeStyle = '#e8b45c'; c.lineWidth = 3; c.stroke(); c.restore();
  };
  M.bridges.forEach(b => plank(b, 27));
  const [dx, dy] = M.dock, up = M.boatY ? -1 : 1; plank([dx, dy - 40 * up, dx, dy + 52 * up], 24);
}

// ——— Exploration ———
function interact() {
  if (dlg) return nextLine();
  if (busy() || !near) return;
  near.go(); near = null;
}
function findNear() {
  const L = [], add = (x, y, t, go, r = 66) => { const d = Math.hypot(S.x - x, S.y - y); if (d < r) L.push({ d, t, go, x, y }); };
  for (const n of M.npcs) if (!n[3] || n[3](S)) add(n[1], n[2], n[0] === 'nestor' ? 'Parler à Nestor' : n[0] === 'tocsin' ? 'Réveiller la cloche' : 'Parler', () => speak(n[0]), 74);
  if (M.id === 'salines' && S.f.dame) add(2010, 740, S.f.l3 ? 'Parler' : 'Remettre la lettre', () => speak('dame'), 80);
  for (const b of M.boxes) add(b[0], b[1], 'Se reposer', () => { S.party.forEach(h => h.hp = heroStats(h).hp); save(); hud(); Sound.fx('soin'); toast('Équipe soignée, tournée enregistrée.'); });
  for (const c of M.chests) if (!S.f[c[0]]) add(c[1], c[2], 'Ouvrir', () => {
    S.f[c[0]] = 1; const g = c[3]; let m;
    if (g.charm) { S.charms.push(g.charm); m = `${CHARMS[g.charm].name} : ${CHARMS[g.charm].desc}. À équiper dans le sac.`; }
    if (g.item) { give(S, ...g.item); m = `${ITEMS[g.item[0]].name} × ${g.item[1]}`; }
    if (g.gold) { S.gold += g.gold; m = `${g.gold} sous`; }
    Sound.fx('gain'); toast(m, 4200); save();
  });
  for (const f of M.flowers || []) if (!S.f[f[0]]) add(f[1], f[2], "Cueillir la fleur d'encre", () => { S.f[f[0]] = 1; Sound.fx('gain'); const n = ['f1', 'f2', 'f3'].filter(k => S.f[k]).length; toast(`Fleur d'encre ${n}/3${n === 3 ? ' : rapportez-les à Mirabelle.' : ''}`); });
  (M.bells || []).forEach((b, i) => add(b[0], b[1], 'Sonner', () => ring(i, b)));
  for (const f of M.fogs) if (!f[2](S)) add(f[0], f[1], 'Examiner la brume', () => talk([['pelagie', f[3]]]), 95);
  return L.sort((a, b) => a.d - b.d)[0] || null;
}
let rung = [], ringT = [0, 0, 0];
function ring(i, b) {
  Sound.fx('cloche' + [2, 1, 3][[1, 0, 2].indexOf(b[2])]); ringT[i] = 1; if (S.f.cloches) return;
  rung.push(b[2]);
  if (rung.some((v, k) => v !== M.bellOrder[k])) { rung = []; setTimeout(() => { Sound.fx('rate'); toast('La brume se retourne dans son sommeil. Ce n’était pas le bon ordre.'); }, 700); }
  else if (rung.length === 3) { S.f.cloches = 1; rung = []; setTimeout(() => { Sound.fx('gain'); toast('Les trois cloches se répondent. La brume du pont s’est levée !', 4200); hud(); save(); }, 900); }
}
async function speak(id) {
  const r = TALK[id](S); if (r.ferry) return nestor();
  await talk(r.l);
  if (r.do) { const m = r.do(S); if (m) { toast(m, 5000); Sound.fx('gain'); } hud(); save(); }
}
function nestor() {
  const open = id => id === 'ourlet' || S.f['o_' + id];
  modal('Nestor, capitaine et épicier', ['Voyager', 'Acheter'], (b, tab, draw) => {
    if (!tab) {
      b.innerHTML = `<p>« Où on va ? Tant que t'as pas la lentille pour percer la brume, je reste à quai. »</p><div class="two">` + MAP_ORDER.map(i => `<button data-m="${i}" ${open(i) && i !== S.map ? '' : 'disabled'}>${open(i) ? MAPS[i].name : 'Île dans la brume'}<small>${i === S.map ? 'Vous êtes ici' : open(i) ? MAPS[i].sub : 'Une lettre doit d’abord être livrée'}</small></button>`).join('') + '</div>';
      b.querySelectorAll('[data-m]').forEach(x => x.onclick = () => { closeModal(); sail(x.dataset.m); });
    } else {
      b.innerHTML = `<p>Vous avez <b>${S.gold} sous</b>.</p>` + Object.entries(ITEMS).map(([k, i]) => `<div class="row"><div>${i.name}<small>${i.desc}. En sac : ${S.items[k] || 0}</small></div><button data-k="${k}" ${S.gold < i.price ? 'disabled' : ''}>${i.price} sous</button></div>`).join('');
      b.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { const k = x.dataset.k; S.gold -= ITEMS[k].price; give(S, k, 1); Sound.fx('gain'); draw(); });
    }
  });
}
async function sail(id) { ferryT = 1.0; Sound.fx('cloche2'); await wait(900); const d = MAPS[id].start; enter(id, d[0], d[1]); ferryT = 0; save(); }

function bag() {
  modal('Sac de tournée', ['Équipe', 'Objets', 'Bestiaire', 'Aide'], (b, tab, draw) => {
    if (tab === 0) {
      b.innerHTML = S.party.map((h, i) => { const s = heroStats(h), d = HEROES[h.id]; return `<div class="row"><canvas width="168" height="168" data-p="${h.id}"></canvas><div class="opt"><div><h3>${d.name}</h3><small>${d.role}, niveau ${h.lvl}${h.lvl < MAX_LEVEL ? `, ${xpNeed(h.lvl) - h.xp} XP avant le suivant` : ''}</small><small>PV ${h.hp}/${s.hp} · Attaque ${Math.round(s.atk)} · Défense ${Math.round(s.def)} · Vitesse ${Math.round(s.spd)}</small></div>
        <div class="two">${TALENTS[h.id].map((t, j) => `<button data-t="${i},${j}" ${h.pts > 0 && h.tal[j] < TALENT_MAX ? '' : 'disabled'}>${t.name} ${h.tal[j]}/${TALENT_MAX}<small>${t.desc}</small></button>`).join('')}</div><small>${h.pts} point${h.pts > 1 ? 's' : ''} de talent à placer</small>
        <select id="ch${i}" aria-label="Timbre rare de ${d.name}"><option value="">Aucun timbre rare</option>${S.charms.map(c => { const o = S.party.find(q => q.charm === c && q !== h); return `<option value="${c}" ${h.charm === c ? 'selected' : ''}>${CHARMS[c].name} : ${CHARMS[c].desc}${o ? ` (sur ${HEROES[o.id].name})` : ''}</option>`; }).join('')}</select></div></div>`; }).join('');
      b.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { const [i, j] = x.dataset.t.split(',').map(Number), h = S.party[i], a = heroStats(h).hp; h.tal[j]++; h.pts--; h.hp += heroStats(h).hp - a; Sound.fx('gain'); save(); draw(); });
      S.party.forEach((h, i) => $('#ch' + i).onchange = e => { const v = e.target.value || null; S.party.forEach(q => { if (v && q.charm === v) q.charm = null; }); h.charm = v; h.hp = Math.min(h.hp, heroStats(h).hp); save(); draw(); });
    } else if (tab === 1) {
      b.innerHTML = `<p>${S.gold} sous en poche.</p>` + Object.entries(ITEMS).map(([k, i]) => `<div class="row"><div>${i.name} × ${S.items[k] || 0}<small>${i.desc}</small></div>${k === 'tisane' ? S.party.map((h, j) => `<button data-u="${j}" ${S.items.tisane > 0 && h.hp < heroStats(h).hp ? '' : 'disabled'}>${HEROES[h.id].name}</button>`).join('') : '<small>S’utilise en combat</small>'}</div>`).join('');
      b.querySelectorAll('[data-u]').forEach(x => x.onclick = () => { const h = S.party[x.dataset.u]; h.hp = Math.min(heroStats(h).hp, h.hp + ITEMS.tisane.heal); S.items.tisane--; Sound.fx('soin'); draw(); });
    } else if (tab === 2) {
      const n = Object.keys(S.bestiary).length;
      b.innerHTML = `<p>${n} créature${n > 1 ? 's' : ''} sur ${Object.keys(ENEMIES).length}.</p>` + Object.entries(ENEMIES).filter(([k]) => S.bestiary[k]).map(([k, e]) => `<div class="row"><canvas width="168" height="168" data-p="${k}"></canvas><div><h3>${e.name}</h3><small>${esc(e.note)}</small><small>Faible au timbre <span class="st" style="background:${STAMPS[e.weak].color}">${STAMPS[e.weak].name}</span> · ${S.bestiary[k]} vaincu${S.bestiary[k] > 1 ? 's' : ''}</small></div></div>`).join('');
    } else {
      help(b); b.insertAdjacentHTML('beforeend', `<div class="opt"><select id="dif" aria-label="Difficulté">${Object.entries(DIFFICULTY).map(([k, d]) => `<option value="${k}" ${k === S.diff ? 'selected' : ''}>Difficulté : ${d.name}</option>`).join('')}</select><button id="fast">Combats : vitesse ${S.fast ? 'rapide' : 'normale'}</button><button id="quit">Enregistrer et revenir au titre</button></div>`);
      $('#dif').onchange = e => { S.diff = e.target.value; save(); };
      $('#fast').onclick = () => { S.fast = !S.fast; save(); draw(); };
      $('#quit').onclick = () => { save(); closeModal(); toTitle(); };
    }
  });
}
function toTitle() { mode = 'title'; $('#hud').hidden = true; $('#title').hidden = false; Sound.music('titre'); titleMenu(); }
$('#bMenu').onclick = () => { if (!busy()) bag(); };
$('#bSnd').onclick = e => { Sound.unlock(); e.target.textContent = Sound.toggle() ? 'Son' : 'Muet'; e.target.blur(); };
$('#act').onclick = interact;
$('#goal').onclick = () => { const o = objective(S); toast(o[1] === S.map ? o[0] : `${o[0]} (${MAPS[o[1]].name}, voir Nestor au ponton)`); };

const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
addEventListener('keydown', e => {
  if (e.target.matches('select')) return;
  const onBtn = e.target.matches('button');
  if (DIRS[e.code]) { if (mode === 'map' && $('#modal').hidden) { keys[e.code] = 1; e.preventDefault(); } return; }
  if (e.repeat) return;
  if (e.code === 'Escape') { if (!$('#modal').hidden) closeModal(); else if (mode === 'battle') B && B.cancel && B.cancel(); else if (mode === 'map' && !busy()) bag(); return; }
  if (dlg && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); nextLine(); return; }
  if (mode === 'battle' && /^Digit[1-9]$/.test(e.code)) { const l = $('#cmd').querySelectorAll('button'); const b = l[+e.code[5] - 1]; if (b && !b.disabled) b.click(); return; }
  if ((e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') && !onBtn && mode === 'map') { e.preventDefault(); interact(); }
});
addEventListener('keyup', e => { delete keys[e.code]; });
addEventListener('blur', () => { keys = {}; hold = null; });
const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => {
  Sound.unlock(); if (mode === 'title') Sound.music('titre');
  if (dlg) return nextLine();
  if (mode !== 'map') return;
  hold = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* rien */ }
  const c = cam(), wx = hold[0] / c.z + c.x, wy = hold[1] / c.z + c.y;
  if (near && Math.hypot(near.x - wx, near.y - 25 - wy) < 60) { hold = null; interact(); }
});
cv.addEventListener('pointermove', e => { if (hold) hold = pos(e); });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { hold = null; });

function cam() {
  const z = Math.max(.72, Math.min(1.25, Math.min(W, H * 1.35) / 820)), w = W / z, h = H / z;
  const cl = (v, s, m) => s >= m ? (m - s) / 2 : Math.max(0, Math.min(m - s, v));
  return { z, x: cl(S.x - w / 2, w, WORLD_W), y: cl(S.y - 30 - h / 2, h, WORLD_H), w, h };
}
function update(dt) {
  if (ferryT > 0) return;
  let vx = 0, vy = 0;
  if (!busy()) {
    for (const k in keys) { vx += DIRS[k][0]; vy += DIRS[k][1]; }
    if (hold) { const c = cam(), dx = hold[0] / c.z + c.x - S.x, dy = hold[1] / c.z + c.y - S.y; if (Math.hypot(dx, dy) > 14) { vx = dx; vy = dy; } }
  }
  const l = Math.hypot(vx, vy); moving = l > 0 ? 1 : 0;
  if (l) {
    const sp = 215 * dt / l, nx = S.x + vx * sp, ny = S.y + vy * sp, x0 = S.x, y0 = S.y;
    if (walkable(M, nx, ny, S)) { S.x = nx; S.y = ny; }
    else if (Math.abs(vx) > .01 && walkable(M, nx, S.y, S)) S.x = nx;
    else if (Math.abs(vy) > .01 && walkable(M, S.x, ny, S)) S.y = ny;
    else { // glisser le long des obstacles
      const a = Math.atan2(vy, vx), st = 215 * dt;
      for (const d of [.6, -.6, 1.2, -1.2]) { const qx = S.x + Math.cos(a + d) * st, qy = S.y + Math.sin(a + d) * st; if (walkable(M, qx, qy, S)) { S.x = qx; S.y = qy; break; } }
    }
    if (Math.abs(vx) > .2) face = vx > 0 ? 1 : -1;
    if (Math.hypot(S.x - x0, S.y - y0) > .3) { trail.unshift([S.x, S.y, face]); if (trail.length > 60) trail.pop(); }
  }
  S.time += dt; safe -= dt; ringT = ringT.map(v => Math.max(0, v - dt * .7));
  near = busy() ? null : findNear();
  const a = $('#act'); a.hidden = !near; if (near && a.textContent !== near.t) a.textContent = near.t;
  if (busy()) return;
  for (const f of foes) {
    if (!f.boss) {
      const d = Math.hypot(S.x - f.x, S.y - f.y), hd = Math.hypot(S.x - f.hx, S.y - f.hy); f.a += dt * .7;
      let tx = f.hx + Math.cos(f.a) * 34, ty = f.hy + Math.sin(f.a * 1.3) * 22, sp = 45;
      if (d < 170 && hd < 230 && safe <= 0) { tx = S.x; ty = S.y; sp = 105; }
      const q = Math.hypot(tx - f.x, ty - f.y); if (q > 2) { const nx = f.x + (tx - f.x) / q * sp * dt, ny = f.y + (ty - f.y) / q * sp * dt; f.flip = tx > f.x; if (walkable(M, nx, ny, S)) { f.x = nx; f.y = ny; } }
    }
    if (safe <= 0 && Math.hypot(S.x - f.x, S.y - f.y) < (f.boss ? 74 : 38)) { engage(f); break; }
  }
}
async function engage(f) {
  keys = {}; hold = null;
  if (f.boss && !S.seen[f.id]) { await talk(f.boss[5]); S.seen[f.id] = 1; }
  fight(f);
}

function drawMap() {
  const c = cam(); ctx.save(); ctx.fillStyle = M.sea; ctx.fillRect(0, 0, W, H); ctx.scale(c.z, c.z); ctx.translate(-c.x, -c.y);
  g = ctx; ctx.strokeStyle = '#ffffff33'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let y = Math.floor(c.y / 70) * 70; y < c.y + c.h + 70; y += 70) for (let x = Math.floor(c.x / 150) * 150; x < c.x + c.w + 150; x += 150) { const o = Math.sin(T * .8 + x * .3 + y) * 10, q = (y / 70 & 1) * 75; ctx.beginPath(); ctx.moveTo(x + q + o, y); ctx.quadraticCurveTo(x + q + 11 + o, y - 7, x + q + 22 + o, y); ctx.quadraticCurveTo(x + q + 33 + o, y + 7, x + q + 44 + o, y); ctx.stroke(); }
  ctx.drawImage(land, 0, 0);
  const L = [], vis = (x, y) => x > c.x - 120 && x < c.x + c.w + 120 && y > c.y - 40 && y < c.y + c.h + 270, add = (y, f, x) => { if (vis(x, y)) L.push([y, f]); };
  const col = M.id === 'phare' ? Object.assign(M.c, { lit: S.f.rebut }) : M.c;
  M.trees.forEach((t, i) => add(t[2], () => { shadow(ctx, t[1] + 6, t[2], 24 * t[3]); deco(ctx, t[0], t[1], t[2], t[3], calm ? 0 : T, col, i); }, t[1]));
  M.solids.forEach(s => add(s[2], () => { shadow(ctx, s[1] + 10, s[2] - 2, s[0] === 'maison' ? 54 : 70); deco(ctx, s[0], s[1], s[2], 1.15, T, col); }, s[1]));
  M.boxes.forEach(b => add(b[1], () => { shadow(ctx, b[0], b[1], 15); deco(ctx, 'boite', b[0], b[1], 1, T, col); }, b[0]));
  M.chests.forEach(b => add(b[2], () => { shadow(ctx, b[1], b[2], 21); deco(ctx, 'coffre', b[1], b[2], 1, T, col, 0, S.f[b[0]]); }, b[1]));
  (M.flowers || []).forEach(b => { if (!S.f[b[0]]) add(b[2], () => deco(ctx, 'fleur', b[1], b[2], 1.1, T, col), b[1]); });
  (M.bells || []).forEach((b, i) => add(b[1], () => { shadow(ctx, b[0], b[1], 26); deco(ctx, 'cloche', b[0], b[1], 1.1, T, col, 0, { size: b[2], ring: ringT[i], on: S.f.cloches || rung.includes(b[2]) }); }, b[0]));
  deco(ctx, 'bateau', M.boat[0], M.boat[1], 1.1, T, col);
  M.npcs.forEach(n => { if (!n[3] || n[3](S)) add(n[2], () => { shadow(ctx, n[1], n[2], 17); sprite(ctx, n[0], n[1], n[2], .95, T, { flip: S.x < n[1] - 10 }); }, n[1]); });
  if (M.id === 'salines' && S.f.dame) add(740, () => { shadow(ctx, 2010, 740, 34); sprite(ctx, 'dame', 2010, 740, .85, T); }, 2010);
  foes.forEach(f => add(f.y, () => { const id = f.boss ? f.id : f.g[0][0]; shadow(ctx, f.x, f.y, f.boss ? 52 : 24); sprite(ctx, id, f.x, f.y, f.boss ? .92 : .8, T, { flip: f.flip }); if (!f.boss && Math.hypot(S.x - f.x, S.y - f.y) < 170 && safe <= 0) { R(f.x - 5, f.y - 92, 10, 18, 4, '#ff3e5b', INK, 2.4); E(f.x, f.y - 67, 5, 5, '#ff3e5b', INK, 2.4); } }, f.x));
  const P = S.party; for (let i = P.length - 1; i > 0; i--) { const q = trail[Math.min(trail.length - 1, i * 13)] || [S.x - i * 26, S.y, face]; add(q[1] - .1 * i, () => { shadow(ctx, q[0], q[1], 17); sprite(ctx, P[i].id, q[0], q[1], .82, T, { walk: moving, flip: q[2] < 0 }); }, q[0]); }
  add(S.y, () => { shadow(ctx, S.x, S.y, 17); sprite(ctx, 'pelagie', S.x, S.y, .92, T, { walk: moving, flip: face < 0 }); }, S.x);
  M.fogs.forEach(f => { if (!f[2](S)) add(f[1] + 30, () => deco(ctx, 'brume', f[0], f[1] + 10, 1.5, T, col), f[0]); });
  L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  g = ctx; if (near && !busy()) { const y = near.y - 88 + Math.sin(T * 5) * 4; S_tri(near.x, y); }
  ctx.restore();
  if (M.id === 'phare' && !S.f.rebut) { ctx.fillStyle = '#3a1c5a22'; ctx.fillRect(0, 0, W, H); }
  if (ferryT > 0) { ferryT = Math.max(.01, ferryT - .02); ctx.fillStyle = `rgba(255,247,228,${1 - ferryT})`; ctx.fillRect(0, 0, W, H); }
  // flèche d'objectif
  const o = objective(S), i = $('#goal i'), tx = o[1] === S.map ? [o[2], o[3]] : M.dock; i.style.display = S.f.rebut ? 'none' : '';
  i.style.transform = `rotate(${Math.atan2(tx[1] - S.y, tx[0] - S.x)}rad)`;
}
function S_tri(x, y) { g.beginPath(); g.moveTo(x - 10, y - 10); g.lineTo(x + 10, y - 10); g.lineTo(x, y + 5); g.closePath(); paint('#ff6a55', INK, 2.6); }

// ——— Combat : mise en scène ———
let B = null;
function layout() {
  const tel = W <= 760, ph = tel ? 312 : 232, h = H - ph, n = B.b.foes.length, hz = h * (tel ? .36 : .42), big = Math.min(1.65, h / 300, W / 520);
  B.hz = hz; B.h = h;
  B.b.heroes.forEach((u, i) => { u.px = W * (W <= 760 ? .2 : .27) - i % 2 * W * .1 + (W <= 760 ? 6 : 0); u.py = hz + (h - hz) * (.36 + i * .27); u.sc = big * .92; });
  B.b.foes.forEach((u, i) => { const b = u.data.boss; u.px = W * (n === 1 ? .74 : b ? .8 : W <= 760 ? .66 + (i % 2) * .2 : .62 + i * .15); u.py = h - (tel ? 94 : 92) - (n - 1 - i) * (tel ? Math.min(118, (h - hz - 110) / Math.max(1, n - 1)) : 46); u.sc = big * (b ? 1.02 : .86); });
}
const TALL = { crabe: 92, souffleur: 112, dame: 128, rebut: 142, statue: 94, cire: 92, meduse: 96, plume: 78, mouette: 76, pli: 90 };
async function fight(f) {
  mode = 'battle'; near = null; $('#banner').classList.remove('on'); $('#act').hidden = true; $('#hud').hidden = true; $('#battle').hidden = false;
  B = { b: new Battle(S.party.map(h => { if (h.hp <= 0) h.hp = 1; return h; }), f.g, S.diff), fx: [], shake: 0, map: M.id, src: f, flash: 1 };
  Sound.music(f.boss ? 'boss' : 'combat'); layout(); $('#cmd').innerHTML = ''; ui();
  await wait(500);
  const b = B.b, me = B;
  while (!b.over) {
    const u = b.next(); me.turn = u; await play(b.begin(u)); ui();
    if (u.side === 'foe') { await wait(calm ? 250 : 420); await play(b.foeAct(u)); }
    else { const a = await choose(u); $('#cmd').innerHTML = ''; if (a.flee) { if (Math.random() < .6) { b.over = 'flee'; break; } toast('Impossible de filer !'); b.end(u, 70); } else { if (a.item) S.items[a.item]--; await play(b.heroAct(u, a.k, a.t, a.item)); } }
    ui(); await wait(160);
  }
  me.turn = null; b.heroes.forEach(h => { h.ref.hp = Math.max(1, h.hp); });
  if (b.over === 'win') await win(f); else if (b.over === 'lose') lose(f); else leave();
}
function leave() { $('#battle').hidden = true; $('#hud').hidden = false; mode = 'map'; safe = 2.2; B = null; Sound.music(M.music); hud(); cv.focus(); }
async function win(f) {
  const r = B.b.rewards(); Sound.fx('gain'); S.gold += r.gold; let up = [];
  B.b.foes.forEach(x => { S.bestiary[x.id] = (S.bestiary[x.id] || 0) + 1; });
  S.party.forEach(h => { const old = h.lvl; if (gainXp(h, r.xp)) up.push([h, old]); });
  await wait(500);
  const drop = Math.random() < .3 ? (Math.random() < .7 ? 'tisane' : 'sucre') : null; if (drop) give(S, drop, 1);
  $('#cmd').innerHTML = `<p><b>Victoire !</b> ${r.xp} XP, ${r.gold} sous${drop ? `, ${ITEMS[drop].name}` : ''}.</p>${up.map(([h, o]) => { const nw = HEROES[h.id].skills.filter(k => k.lvl > o && k.lvl <= h.lvl).map(k => k.name); return `<p>${HEROES[h.id].name} passe au niveau ${h.lvl}${nw.length ? ` et apprend ${nw.join(', ')}` : ''}.</p>`; }).join('')}<button class="main" id="ok">Continuer</button>`;
  ui(); $('#ok').focus({ preventScroll: true }); await new Promise(d => $('#ok').onclick = d);
  foes = foes.filter(x => x !== f); if (f.once) S.f[f.id] = 1; if (f.boss) S.f[f.boss[4]] = 1;
  leave(); save();
  if (f.once && S.f.g_nord && S.f.g_sud) toast('Les deux sceaux fondent. Le pont du phare est libre !', 4500);
  if (f.id === 'rebut') ending(); if (f.id === 'dame') toast('Elle s’est calmée. Il reste une lettre à lui remettre.', 4500);
}
function lose() {
  modal('La brume vous a eus', [], b => {
    b.innerHTML = `<p>Une marée plus tard, l'équipe se réveille près de la boîte aux lettres. Rien n'est perdu : les talents, les objets et l'expérience restent.</p><button class="main" id="retry">Reprendre la tournée</button>`;
    $('#retry').onclick = () => { S.party.forEach(h => h.hp = heroStats(h).hp); $('#modal').hidden = true; $('#close').hidden = false; leave(); const bx = M.boxes.slice().sort((a, c) => Math.hypot(a[0] - S.x, a[1] - S.y) - Math.hypot(c[0] - S.x, c[1] - S.y))[0]; let p = M.start; for (const [dx, dy] of [[0, 34], [36, 10], [-36, 10], [0, -34]]) if (walkable(M, bx[0] + dx, bx[1] + dy, S)) { p = [bx[0] + dx, bx[1] + dy]; break; } enter(S.map, p[0], p[1]); save(); };
  });
  $('#close').hidden = true;
}
async function ending() {
  await talk(ENDING); Sound.music('titre'); save();
  const m = Math.round(S.time / 60), n = Object.keys(S.bestiary).length, c = MAP_ORDER.flatMap(i => MAPS[i].chests), o = c.filter(x => S.f[x[0]]).length;
  modal('La tournée est finie', [], b => { b.innerHTML = `<p>Le phare chante à nouveau, et l'archipel retrouve ses noms un par un.</p><p>Temps de marche : ${m} min. Coffres : ${o} sur ${c.length}. Bestiaire : ${n} sur ${Object.keys(ENEMIES).length}. Difficulté : ${DIFFICULTY[S.diff].name}.</p><p>Vous pouvez continuer à explorer les îles librement. Merci d'avoir joué.</p>`; });
}

function ui() {
  if (!B) return; const b = B.b;
  $('#line').innerHTML = ''; b.forecast(W < 500 ? 7 : 9).forEach(u => { const li = document.createElement('li'); li.className = u.side; li.title = u.name; const c = document.createElement('canvas'); c.width = c.height = 92; li.append(c); $('#line').append(li); portrait(c, u.id); });
  $('#heroes').innerHTML = b.heroes.map((u, i) => `<div class="hb ${B.turn === u ? 'turn' : ''} ${u.hp <= 0 ? 'ko' : ''} ${B.pick && B.pick.includes(u) ? 'pick' : ''}" data-h="${i}"><div><span>${u.name}${u.fx.garde ? ' (garde)' : ''}</span><span>${u.hp}/${u.max}</span></div><div class="bar ${u.hp < u.max * .35 ? 'low' : ''}"><i style="width:${u.hp / u.max * 100}%"></i></div><span class="pips" title="Élan : ${u.elan} sur ${ELAN_MAX}">${'<i class="f"></i>'.repeat(u.elan)}${'<i></i>'.repeat(ELAN_MAX - u.elan)}</span></div>`).join('');
  $('#tags').innerHTML = b.foes.map((u, i) => u.hp <= 0 ? '' : `<div class="tag ${B.pick && B.pick.includes(u) ? 'pick' : ''}" data-f="${i}" style="left:${Math.max(72, Math.min(W - (W <= 760 ? 66 : 72), u.px))}px;top:${u.py + 6}px">${esc(u.name)}<div class="bar"><i style="width:${u.hp / u.max * 100}%;background:#ff8a6b"></i></div><em>${esc(u.intent.move.name)}${u.intent.move.target === 'all' ? ' → tous' : u.intent.target ? ' → ' + u.intent.target.name : ''}</em>${u.stamp ? `<span class="st" style="background:${STAMPS[u.stamp].color}">${STAMPS[u.stamp].name}</span>` : ''}${u.fx.brouille ? '<span class="st" style="background:#fff">Brouillé</span>' : ''}${S.bestiary[u.id] || B.known && B.known[u.id] ? `<span class="st" style="background:#00000000;color:#fff">Faible : ${STAMPS[u.data.weak].name}</span>` : ''}</div>`).join('');
  fitTags();
}
const fitTags = () => $('#tags').querySelectorAll('.tag').forEach(t => { const m = B.h - t.offsetHeight - 6; if (t.offsetTop > m) t.style.top = m + 'px'; });
function choose(u) {
  return new Promise(done => {
    const b = B.b, me = B, cmd = $('#cmd');
    const end = a => { me.pick = null; me.cancel = null; me.pickT = null; Sound.fx('clic'); done(a); };
    const target = (k, item) => {
      if (k.target === 'foes') return end({ k, item }); if (k.target === 'self') return end({ k, t: u });
      const l = b.targets(k); if (l.length === 1 && l[0].side === 'foe') return end({ k, t: l[0], item });
      me.pick = l; me.pickT = t => end({ k, t, item }); me.cancel = root; Sound.fx('clic');
      cmd.innerHTML = `<p>${esc(k.name)} : choisir la cible.</p>` + l.map((t, i) => `<button data-i="${i}">${esc(t.name)}<small>${t.hp}/${t.max} PV</small></button>`).join('') + '<button data-b>Retour</button>';
      cmd.querySelectorAll('[data-i]').forEach(x => { x.onclick = () => me.pickT(l[x.dataset.i]); x.onmouseenter = x.onfocus = () => { me.hover = l[x.dataset.i]; }; });
      cmd.querySelector('[data-b]').onclick = root; ui(); cmd.querySelector('button').focus({ preventScroll: true });
    };
    const items = () => {
      me.cancel = root; Sound.fx('clic');
      cmd.innerHTML = Object.entries(ITEMS).map(([k, i]) => `<button data-k="${k}" ${S.items[k] > 0 && b.targets(i).length ? '' : 'disabled'}><span>${i.name}<small>${i.desc}</small></span><span>× ${S.items[k] || 0}</span></button>`).join('') + '<button data-b>Retour</button>';
      cmd.querySelectorAll('[data-k]').forEach(x => x.onclick = () => target({ ...ITEMS[x.dataset.k], cost: 0, time: 70 }, x.dataset.k)); cmd.querySelector('[data-b]').onclick = root;
    };
    function root() {
      me.pick = null; me.cancel = null; me.hover = null; const sk = b.skills(u);
      cmd.innerHTML = sk.map((k, i) => `<button data-i="${i}" title="${esc(k.desc)}" ${b.can(u, k) ? '' : 'disabled'}><span>${esc(k.name)}<small>${esc(k.desc)}</small></span>${k.cost ? `<span class="cost">${k.cost}</span>` : ''}</button>`).join('') + `<button data-o>Objets</button>${me.src.boss ? '' : '<button data-x>Fuir</button>'}`;
      cmd.querySelectorAll('[data-i]').forEach(x => x.onclick = () => target(sk[x.dataset.i])); cmd.querySelector('[data-o]').onclick = items; const x = cmd.querySelector('[data-x]'); if (x) x.onclick = () => end({ flee: 1 });
      ui(); cmd.querySelector('button').focus({ preventScroll: true });
    }
    root();
  });
}
$('#tags').onclick = e => { const t = e.target.closest('[data-f]'); if (t && B && B.pick) { const u = B.b.foes[t.dataset.f]; if (B.pick.includes(u)) B.pickT(u); } };
$('#heroes').onclick = e => { const t = e.target.closest('[data-h]'); if (t && B && B.pick) { const u = B.b.heroes[t.dataset.h]; if (B.pick.includes(u)) B.pickT(u); } };
cv.addEventListener('click', e => { if (mode !== 'battle' || !B || !B.pick) return; const [x, y] = pos(e); const u = B.pick.find(q => Math.abs(q.px - x) < 60 && y < q.py + 20 && y > q.py - 150); if (u) B.pickT(u); });

const pop = (u, txt, col, big) => B.fx.push({ k: 'txt', x: u.px + (Math.random() - .5) * 24, y: u.py - (TALL[u.id] || 62) * u.sc * .8, txt, col, big, t: 0 });
const burst = (u, col, n = 12) => { if (!calm) for (let i = 0; i < n; i++) B.fx.push({ k: 'p', x: u.px, y: u.py - 34 * u.sc, vx: (Math.random() - .5) * 420, vy: -Math.random() * 330, col, t: 0, r: 3 + Math.random() * 5 }); };
async function play(ev) {
  for (let i = 0; i < ev.length; i++) {
    const e = ev[i], u = e.u; if (!B) return;
    if (e.type === 'act') { const n = $('#bname'); n.textContent = e.name; n.classList.add('on'); u.lunge = 1; if (e.target && e.target !== u) u.to = e.target; await wait(330); setTimeout(() => n.classList.remove('on'), 700); }
    else if (e.type === 'hit') {
      u.hurt = 1; pop(u, e.v, e.weak ? '#ffe27a' : '#fff', e.combo || e.weak);
      if (e.weak) { B.known = B.known || {}; B.known[u.id] = 1; }
      if (e.combo) { Sound.fx('combo'); burst(u, STAMPS[e.combo].color, 22); B.fx.push({ k: 'seal', x: u.px, y: u.py - 46 * u.sc, t: 0 }); B.shake = 1; } else { Sound.fx('coup'); burst(u, '#fff4dc', 7); }
      if (e.ko) { Sound.fx('ko'); u.gone = u.side === 'foe' ? 1 : 0; } if (e.rage) { toast('Le Rebut se déchaîne !'); B.shake = 1.4; }
      ui(); const nx = ev[i + 1]; await wait(nx && nx.type === 'hit' ? 130 : e.combo ? 620 : 360);
    } else if (e.type === 'heal') { if (e.v > 0) { pop(u, '+' + e.v, '#9bf5a4'); Sound.fx('soin'); ui(); await wait(260); } }
    else if (e.type === 'status') { pop(u, e.s === 'garde' ? 'En garde' : 'Brouillé', '#ffd9a0'); ui(); await wait(260); }
    else if (e.type === 'elan') { pop(u, `+${e.v} élan`, '#ffd35c'); Sound.fx('gain'); ui(); await wait(300); }
    else if (e.type === 'revive') { pop(u, 'Debout !', '#9bf5a4', 1); Sound.fx('soin'); ui(); await wait(420); }
  }
}
function drawBattle(dt) {
  const b = B.b; B.shake = Math.max(0, B.shake - dt * 3); ctx.save(); if (B.shake && !calm) ctx.translate(Math.sin(T * 70) * 7 * B.shake, Math.cos(T * 57) * 5 * B.shake);
  const h = B.h, hz = B.hz, c = SCENES[B.map]; scene(ctx, B.map, W, h + 10, hz, T);
  g = ctx; for (const [dy, col] of [[8, INK], [0, c.g2], [-7, c.ground]]) { ctx.beginPath(); ctx.moveTo(-10, h + 20); ctx.lineTo(-10, hz + h * .13 + dy); for (let i = 0; i <= 24; i++) ctx.lineTo(W * i / 24, hz + h * .115 + dy + Math.sin(i * 1.3) * 5 + Math.sin(i * .5) * 8); ctx.lineTo(W + 10, h + 20); ctx.fillStyle = col; ctx.fill(); }
  const k = M.tree, z = Math.min(1.3, h / 380); [[.03, .2, 1], [.44, .15, .7], [.53, .16, .55], [.97, .2, 1.1]].forEach(([x, y, s], i) => deco(ctx, k, W * x, hz + h * y, s * z, calm ? 0 : T, M.c, i));
  for (const u of [...b.units].sort((p, q) => p.py - q.py)) {
    u.lunge = Math.max(0, (u.lunge || 0) - dt * 2.6); u.hurt = Math.max(0, (u.hurt || 0) - dt * 3.2); if (u.gone) u.gone = Math.max(.001, u.gone - dt * 1.8);
    if (u.hp <= 0 && u.side === 'foe' && (!u.gone || u.gone < .01)) continue;
    const l = Math.sin(Math.min(1, u.lunge) * Math.PI), to = u.to, dx = to && to.side !== u.side ? (to.px - u.px) * .5 * l : (u.side === 'hero' ? 1 : -1) * 20 * l, dy = to && to.side !== u.side ? (to.py - u.py) * .5 * l - 30 * l : -20 * l;
    if (!u.lunge) u.to = null;
    const x = u.px + dx + (u.hurt ? Math.sin(T * 60) * 6 * u.hurt : 0), y = u.py + dy; shadow(ctx, u.px + dx, u.py, (u.data && u.data.boss ? 60 : 24) * u.sc);
    if (B.turn === u && u.side === 'hero') { ctx.beginPath(); ctx.ellipse(u.px, u.py, 32 * u.sc, 11 * u.sc, 0, 0, TAU); paint('#fff4dc55', '#fff', 3); }
    if (u.side === 'hero' && u.hp <= 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(-1.4); sprite(ctx, u.id, 0, 14, u.sc, 0, { a: .7 }); ctx.restore(); continue; }
    sprite(ctx, u.id, x, y, u.sc, T, { a: u.hp <= 0 ? u.gone : 1, rage: u.rage });
    if (u.fx.garde) { ctx.beginPath(); ctx.ellipse(x, y - 32 * u.sc, 36 * u.sc, 42 * u.sc, 0, 0, TAU); paint('#ffd35c22', '#ffd98a', 3); }
    if (B.pick && B.pick.includes(u)) S_tri(u.px, y - ((TALL[u.id] || 70) + 8) * u.sc + Math.sin(T * 6) * 4);
  }
  for (const f of B.fx) {
    f.t += dt;
    if (f.k === 'p') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 800 * dt; ctx.globalAlpha = Math.max(0, 1 - f.t * 1.6); E(f.x, f.y, f.r, f.r, f.col, INK, 1.4); }
    if (f.k === 'txt') { ctx.globalAlpha = Math.min(1, Math.max(0, 2.4 - f.t * 2.2)); const s = (f.big ? 42 : 29) * (1 + Math.max(0, .18 - f.t) * 4); ctx.font = `400 ${s}px Caprasimo,Georgia,serif`; ctx.textAlign = 'center'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.strokeStyle = INK; const y = f.y - Math.min(1, f.t * 2.4) * 32; ctx.strokeText(f.txt, f.x, y); ctx.fillStyle = f.col; ctx.fillText(f.txt, f.x, y); }
    if (f.k === 'seal') { ctx.globalAlpha = Math.max(0, 1.5 - f.t * 1.7); ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(-.24); const s = 1 + Math.max(0, .14 - f.t) * 9; ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 50, 0, TAU); paint(null, '#ff3e5b', 5); ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); paint(null, '#ff3e5b', 2.5); R(-74, -15, 148, 30, 4, '#fff4dc', '#ff3e5b', 4); ctx.fillStyle = '#d61f45'; ctx.font = '400 21px Caprasimo,Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText('Oblitéré', 0, 8); ctx.restore(); }
    ctx.globalAlpha = 1;
  }
  B.fx = B.fx.filter(f => f.t < 1.3); ctx.restore();
  if (B.flash > 0) { B.flash = Math.max(0, B.flash - dt * 2); ctx.fillStyle = `rgba(255,247,228,${B.flash})`; ctx.fillRect(0, 0, W, H); }
}
function drawTitle() {
  const hz = H * .56, tall = W < 700, k = Math.min(1.5, H / 620); scene(ctx, 'titre', W, H, hz, T);
  g = ctx; const lx = W * (tall ? .84 : .87), ly = H * .8;
  ctx.save(); ctx.globalAlpha = .3; ctx.fillStyle = '#fff6d8'; const a = Math.PI + Math.sin(T * .3) * .13 + .12, py = ly - 212 * k; ctx.beginPath(); ctx.moveTo(lx, py); ctx.lineTo(lx + Math.cos(a - .1) * W * 1.2, py + Math.sin(a - .1) * W * 1.2); ctx.lineTo(lx + Math.cos(a + .1) * W * 1.2, py + Math.sin(a + .1) * W * 1.2); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(W + 10, H); ctx.lineTo(lx - 150 * k, H); ctx.quadraticCurveTo(lx - 120 * k, ly - 6, lx - 30 * k, ly - 12); ctx.quadraticCurveTo(lx + 60 * k, ly - 30, W + 10, ly - 10); paint('#5b3a63', INK, 3.4);
  ctx.beginPath(); ctx.moveTo(lx - 96 * k, ly + 14); ctx.quadraticCurveTo(lx - 50 * k, ly - 14, lx + 20 * k, ly - 14); ctx.quadraticCurveTo(lx + 90, ly - 28, W + 10, ly - 8); ctx.lineTo(W + 10, ly + 16); ctx.quadraticCurveTo(lx, ly + 6, lx - 96 * k, ly + 14); paint('#8fbf62', INK, 3);
  deco(ctx, 'phare', lx, ly, k, T, { lit: 1 });
  const bx = W * (tall ? .5 : .56), by = H * (tall ? .62 : .8) + Math.sin(T * 1.6) * 4, bs = k * (tall ? .95 : 1.5);
  deco(ctx, 'bateau', bx, by, bs, T, null);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, by - 15 * bs + Math.sin(T * 1.6) * 3 * bs); ctx.clip();
  sprite(ctx, 'tocsin', bx - 34 * bs, by - 8 * bs, bs * .5, T); sprite(ctx, 'pelagie', bx + 44 * bs, by - 8 * bs, bs * .62, T); sprite(ctx, 'virgule', bx + 12 * bs, by - 12 * bs, bs * .44, T); ctx.restore();
  for (let i = 0; i < 7; i++) { const x = ((i * .19 * W + T * 14) % (W + 500)) - 250; ctx.globalAlpha = .5; E(x, H * (.97 + (i % 3) * .02), 190, 26, '#eaf4ee'); ctx.globalAlpha = 1; }
}
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; T += dt;
  if (cv.clientWidth !== W || cv.clientHeight !== H) { resize(); if (B) { layout(); ui(); } }
  if (dlg) { const s = dlg.lines[dlg.i][1]; if (dlg.n < s.length) { dlg.n = Math.min(s.length, dlg.n + dt * 70); $('#say').textContent = s.slice(0, dlg.n | 0); } }
  if (W && H) { if (mode === 'title') drawTitle(); else if (mode === 'map') { update(dt); if (mode === 'map') drawMap(); } else if (B) drawBattle(dt); }
  requestAnimationFrame(frame);
}
function boot(d) {
  resize(); titleMenu();
  if (d && d.s) { S = d.s; start(); }
  requestAnimationFrame(frame);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => (S && mode !== 'title' ? { s: S } : {}));
if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
