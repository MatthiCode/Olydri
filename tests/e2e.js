// node tests/e2e.js [dossier-captures] — joue l'histoire entière dans un vrai navigateur.
const { chromium } = require('playwright'), path = require('path');
const out = process.argv[2];
const URL = 'file://' + path.join(__dirname, '../index.html');
// Chaque chapitre démarre avec l'état que le précédent doit produire ; `gives` vérifie ce raccord.
const CH = [
  { name: 'ourlet', lvl: 1, party: [], gives: ['q1', 'tocsin', 'crabe', 'l1', 'o_landes'] },
  { name: 'landes', lvl: 3, party: ['tocsin'], gives: ['virgule', 'souffleur', 'l2', 'o_salines'] },
  { name: 'salines', lvl: 5, party: ['tocsin', 'virgule'], gives: ['colombe', 'cloches', 'dame', 'l3', 'o_phare'] },
  { name: 'phare', lvl: 7, party: ['tocsin', 'virgule'], gives: ['g_nord', 'g_sud', 'rebut'] },
];
(async () => {
  const br = await chromium.launch(), errs = [];
  const mk = async (w, h, tag) => { const p = await (await br.newContext({ viewport: { width: w, height: h } })).newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errs.push(tag + ' ' + e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto(URL); await p.waitForTimeout(300); return p; };
  const chapter = async (c, ci) => {
    const p = await mk(1200, 760, c.name), log = []; let n = 0;
    const shot = async k => { if (out) await p.screenshot({ path: `${out}/${k}.png` }); };
    const talkOut = async () => { for (let i = 0; i < 80; i++) { if (await p.evaluate(() => !dlg)) return; await p.evaluate(() => nextLine()); await p.waitForTimeout(10); } };
    const go = (x, y) => p.evaluate(([x, y]) => { S.x = x; S.y = y; safe = 9; }, [x, y]);
    const press = async (x, y) => { await go(x, y); await p.waitForFunction(() => near && !$('#act').hidden); await p.click('#act'); await p.waitForTimeout(60); };
    const act = async (x, y) => { await press(x, y); await talkOut(); await p.waitForTimeout(60); };
    const battle = async (id, tries = 0) => {
      if (tries > 7) throw Error(c.name + ' : ' + id + ' imbattable');
      await p.evaluate(i => { const f = foes.find(f => f.id === i); S.x = f.x; S.y = f.y; safe = 0; S.party.forEach(h => { while (h.pts > 0 && h.tal.some(v => v < 3)) { h.tal[h.tal.findIndex(v => v < 3)]++; h.pts--; } h.hp = heroStats(h).hp; }); }, id);
      await p.waitForFunction(() => dlg || mode === 'battle'); await talkOut(); await p.waitForFunction(() => mode === 'battle');
      for (;;) {
        const st = await p.waitForFunction(() => mode === 'map' ? 'fin' : !$('#modal').hidden ? 'perdu' : $('#ok') ? 'ok' : $('#cmd button') ? 'moi' : '', null, { polling: 20 }).then(h => h.jsonValue());
        if (st === 'fin') return;
        if (st === 'perdu') { log.push('défaite ' + id); await p.click('#retry'); return battle(id, tries + 1); }
        if (st === 'ok') { await shot('victoire-' + c.name); await p.click('#ok'); await p.waitForFunction(() => mode === 'map'); return; }
        if (n++ % 20 === 4) await shot('combat-' + id);
        await p.evaluate(() => {
          const u = B.turn, b = B.b, q = t => [...document.querySelectorAll('#cmd button:not(:disabled)')].find(x => x.textContent.startsWith(t));
          if (B.pick) { const l = [...document.querySelectorAll('#cmd [data-i]')], foe = B.pick[0].side === 'foe';
            const t = B.pick.slice().sort((a, c) => foe ? ((c.stamp && c.stamp !== HEROES[u.id].stamp) - (a.stamp && a.stamp !== HEROES[u.id].stamp)) || a.hp - c.hp : a.hp / a.max - c.hp / c.max)[0]; return l[B.pick.indexOf(t)].click(); }
          if (b.alive('hero').some(h => h.hp < h.max * .5) && q('Post-scriptum')) return q('Post-scriptum').click();
          if (!u.fx.garde && q('Rempart') && Math.random() < .4) return q('Rempart').click();
          const a = b.skills(u).filter(k => k.power && b.can(u, k)); q(a[Math.random() < .6 ? a.length - 1 : 0].name).click();
        });
      }
    };
    if (ci === 0) {
      await shot('titre'); await p.click('#new'); await p.click('[data-d=houle]'); await p.waitForTimeout(700); await shot('intro'); await talkOut();
      const x0 = await p.evaluate(() => S.x); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(500); await p.keyboard.up('ArrowRight');
      if (await p.evaluate(() => S.x) - x0 < 40) throw Error('le clavier ne déplace pas Pélagie');
    } else await p.evaluate(([c, f]) => { S = newState('houle'); f.forEach(k => S.f[k] = 1); S.party = [newHero('pelagie', c.lvl), ...c.party.map(i => newHero(i, c.lvl))]; S.map = c.name; [S.x, S.y] = MAPS[c.name].start; start(); }, [c, CH.slice(0, ci).flatMap(x => x.gives)]);
    await p.evaluate(() => { testSpeed = 10; }); await p.waitForTimeout(250); await shot('ile-' + c.name);
    if (ci === 0) { await act(480, 800); await act(660, 915); for (const i of ['o_a', 'o_b', 'o_d', 'crabe']) await battle(i); await act(2010, 925);
      await press(1890, 1110); await shot('nestor'); await p.click('[data-m=landes]'); await p.waitForFunction(() => S.map === 'landes'); }
    if (ci === 1) { await act(560, 1070); for (const i of ['l_a', 'l_b', 'l_e', 'souffleur']) await battle(i); for (const [x, y] of [[900, 1010], [1390, 660], [1200, 270]]) await act(x, y + 15); await act(1100, 850); if (!await p.evaluate(() => S.f.miraok)) throw Error('quête de Mirabelle'); await act(2050, 590); }
    if (ci === 2) { await act(520, 630); for (const [x, y] of [[1000, 825], [1180, 925], [1380, 885]]) await press(x, y); await shot('cloches'); await p.waitForFunction(() => S.f.cloches); for (const i of ['s_a', 's_b', 's_e', 'dame']) await battle(i); await act(2010, 775); }
    if (ci === 3) { for (const i of ['p_a', 'g_nord', 'g_sud', 'p_d']) await battle(i); await go(1800, 640); await p.waitForTimeout(150); await shot('phare-vue'); await p.click('#bMenu'); await p.waitForTimeout(60); await shot('sac'); await p.click('#modal nav button:nth-child(3)'); await shot('bestiaire'); await p.click('#close'); await battle('rebut'); await p.waitForFunction(() => dlg); await talkOut(); await p.waitForTimeout(150); await shot('fin'); if (!await p.evaluate(() => $('#modal h2').textContent.includes('finie'))) throw Error('fin non atteinte'); }
    const miss = await p.evaluate(g => g.filter(k => !S.f[k]), c.gives); if (miss.length) throw Error(c.name + ' : étapes manquantes ' + miss);
    console.log(c.name, 'terminé, niveau', await p.evaluate(() => S.party[0].lvl), log.join(', '));
    await p.reload(); await p.waitForTimeout(200); if (!await p.$('#cont')) throw Error('sauvegarde perdue');
  };
  const phone = async () => {
    const m = await mk(390, 780, 'tel'), shot = async k => { if (out) await m.screenshot({ path: `${out}/${k}.png` }); };
    await shot('tel-titre'); await m.evaluate(() => { S = newState('houle'); join(S, 'tocsin'); join(S, 'virgule'); S.f = { q1: 1, tocsin: 1 }; start(); }); await m.waitForTimeout(300); await shot('tel-carte');
    await m.evaluate(() => { talk([['oriel', 'La boîte rouge à côté te remet d’aplomb et garde la trace de ta tournée.']]); }); await m.waitForTimeout(1500); await shot('tel-dialogue'); await m.evaluate(() => { nextLine(); nextLine(); });
    await m.evaluate(() => { fight(foes.find(f => f.id === 'o_e')); }); await m.waitForFunction(() => $('#cmd button'), null, { timeout: 15000 }); await m.waitForTimeout(300); await shot('tel-combat');
    if (await m.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw Error('débordement horizontal'); console.log('téléphone terminé');
  };
  const res = await Promise.allSettled([...CH.map(chapter), phone()]);
  await br.close(); const bad = res.filter(r => r.status === 'rejected');
  bad.forEach(r => console.error(r.reason)); if (errs.length) console.log('erreurs page', errs);
  if (bad.length || errs.length) process.exit(1); console.log('Partie complète sans erreur');
})();
