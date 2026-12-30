// Cartes, habitants, quêtes et histoire de Brumelame.
// Une île = des masses de terre (blobs) reliées par des ponts. Tout est en pixels du monde.
const WORLD_W = 2400, WORLD_H = 1500;

const MAPS = {
  ourlet: {
    name: "Port-Ourlet", sub: 'Là où le courrier commence', music: 'ourlet', tree: 'arbre',
    c: ['#86c25a', '#5c9a4c', '#c3e58c', '#ff8a6b', '#d3604f'], grass: ['#b4dc78', '#a4d06c'], sand: '#f6dfa8', sea: '#3fb0ac', path: '#ecd297',
    blobs: [[520, 860, 400, 330, 1], [1270, 620, 330, 270, 2], [1960, 880, 330, 310, 3], [1210, 1230, 230, 160, 4]],
    bridges: [[820, 740, 1020, 670], [1530, 700, 1720, 790], [1240, 820, 1220, 1130]],
    paths: [[430, 760, 600, 900], [600, 900, 820, 740], [1020, 670, 1270, 640], [1270, 640, 1530, 700], [1720, 790, 1930, 890], [1930, 890, 1960, 1090], [1270, 640, 1240, 820]],
    start: [600, 930], dock: [1960, 1120], boat: [1960, 1215],
    solids: [['poste', 430, 720], ['maison', 670, 740], ['maison', 290, 900], ['maison', 2090, 830]],
    npcs: [['oriel', 480, 770], ['tocsin', 660, 890, s => !s.f.tocsin], ['gamin', 380, 1000], ['basile', 2010, 890], ['nestor', 1890, 1090]],
    boxes: [[545, 745], [1840, 1000]],
    chests: [['o1', 1290, 1240, { charm: 'corail' }], ['o2', 250, 780, { item: ['tisane', 2] }], ['o3', 1390, 480, { gold: 40 }]],
    fogs: [[860, 727, s => s.f.tocsin, "La brume barre le pont. Seule, impossible de passer : il faudrait un compagnon capable de sonner très fort."]],
    foes: [['o_a', 1150, 560, [['bernacle', 1]]], ['o_b', 1380, 720, [['mouette', 1], ['bernacle', 1]]], ['o_c', 1200, 1210, [['mouette', 2], ['mouette', 2]]], ['o_d', 1800, 700, [['bernacle', 2], ['mouette', 2]]], ['o_e', 2140, 1000, [['mouette', 2], ['mouette', 3]]]],
    boss: ['crabe', 1625, 745, [['crabe', 3]], 'crabe', [['crabe', 'HALTE ! Ce pont est fermé pour cause de tampon manquant.'], ['pelagie', "Quel tampon ?"], ['crabe', 'Celui que je vais vous mettre sur la figure.'], ['tocsin', 'Administrativement, il est dans son droit.']]],
  },
  landes: {
    name: "Les Landes griffonnées", sub: 'Une plaine que quelqu’un a oublié de finir', music: 'landes', tree: 'arbre',
    c: ['#a877d6', '#7c50b0', '#d9b6f5', '#5b86d6', '#3d5fa8'], grass: ['#dcb0e2', '#c89ad6'], sand: '#f3dcd2', sea: '#6a7fc0', path: '#f4dccb',
    blobs: [[430, 1020, 340, 310, 5], [1180, 850, 400, 330, 6], [1960, 560, 350, 320, 7], [1080, 270, 260, 180, 8]],
    bridges: [[700, 940, 860, 890], [1520, 760, 1690, 660], [1130, 590, 1100, 400]],
    paths: [[370, 1190, 450, 1010], [450, 1010, 700, 940], [860, 890, 1180, 870], [1180, 870, 1520, 760], [1690, 660, 1930, 560], [1180, 870, 1130, 590]],
    start: [370, 1160], dock: [360, 1200], boat: [350, 1370],
    solids: [['maison', 1040, 760], ['maison', 1330, 1010], ['poste', 1980, 470]],
    npcs: [['nestor', 290, 1170], ['virgule', 560, 1040, s => !s.f.virgule], ['mirabelle', 1100, 820], ['octave', 2050, 560]],
    boxes: [[490, 1130], [1250, 800], [1840, 520]],
    chests: [['l1', 1080, 200, { charm: 'nacre' }], ['l2', 1500, 960, { item: ['sels', 1] }], ['l3', 2180, 700, { gold: 70 }]],
    flowers: [['f1', 900, 1010], ['f2', 1390, 660], ['f3', 1200, 270]],
    fogs: [[735, 930, s => s.f.virgule, "La brume a effacé le pont, et même le mot « pont ». Il faudrait quelqu'un pour le réécrire."]],
    foes: [['l_a', 1010, 960, [['buvard', 3]]], ['l_b', 1330, 800, [['plume', 3], ['buvard', 3]]], ['l_c', 1200, 1080, [['plume', 4], ['plume', 4]]], ['l_d', 1000, 300, [['buvard', 4], ['buvard', 4], ['plume', 4]]], ['l_e', 1850, 720, [['plume', 4], ['buvard', 5], ['plume', 4]]]],
    boss: ['souffleur', 1605, 712, [['souffleur', 5], ['plume', 4]], 'souffleur', [['souffleur', "Fffff... Je suis le VENT."], ['virgule', 'Vous êtes un accessoire de cheminée.'], ['souffleur', "... C'est blessant, et vous allez vous envoler."]]],
  },
  salines: {
    name: "Les Salines endormies", sub: 'Chut. Elles viennent de se rendormir.', music: 'salines', tree: 'sel',
    c: ['#f4fbfa', '#a9cdd8', '#ffffff', '#58b7c4', '#3a8c9e'], grass: ['#fdf8ee', '#f3ebdd'], sand: '#e3e6e2', sea: '#6fc6d2', path: '#e8d3b8',
    blobs: [[440, 560, 350, 320, 9], [1180, 780, 390, 340, 10], [1960, 760, 340, 320, 11], [1230, 1310, 250, 130, 12]],
    bridges: [[730, 620, 850, 670], [1510, 780, 1690, 770], [1210, 1070, 1225, 1220]],
    paths: [[390, 430, 450, 570], [450, 570, 730, 620], [850, 670, 1180, 780], [1180, 780, 1510, 780], [1690, 770, 1960, 770], [1180, 780, 1210, 1070]],
    start: [400, 460], dock: [380, 370], boat: [370, 200], boatY: 1,
    solids: [['maison', 560, 480], ['maison', 1290, 620]],
    npcs: [['nestor', 300, 410], ['colombe', 520, 600]],
    boxes: [[470, 440], [1090, 700], [1790, 700]],
    chests: [['s1', 1240, 1320, { charm: 'dore' }], ['s2', 900, 900, { item: ['sucre', 2] }], ['s3', 2150, 900, { charm: 'tortue' }]],
    bells: [[1000, 800, 1], [1180, 900, 0], [1380, 860, 2]], bellOrder: [1, 0, 2],
    fogs: [[1550, 778, s => s.f.cloches, "La brume dort sur le pont. Trois cloches se dressent non loin : il doit y avoir un ordre pour la réveiller."]],
    foes: [['s_a', 620, 720, [['meduse', 5], ['meduse', 5]]], ['s_b', 1060, 600, [['statue', 6], ['meduse', 5]]], ['s_c', 1370, 990, [['statue', 6], ['statue', 6]]], ['s_d', 1320, 1290, [['statue', 7], ['meduse', 7], ['meduse', 7]]], ['s_e', 1870, 940, [['meduse', 7], ['statue', 6], ['meduse', 7]]]],
    boss: ['dame', 2010, 740, [['dame', 7]], 'dame', [['dame', 'Avez-vous... une lettre... pour moi ?'], ['pelagie', "Peut-être ! À quel nom ? Quelle rue ?"], ['dame', "Je ne sais plus. Je ne sais plus. JE NE SAIS PLUS."], ['tocsin', 'Je crois que la question était délicate.']]],
  },
  phare: {
    name: "Le Phare muet", sub: 'Tout ce qui se perd finit ici', music: 'phare', tree: 'sapin',
    c: ['#5b4a86', '#3b2d62', '#8c7cc0', '#8c4a6a', '#64324f'], grass: ['#a27f9f', '#94718f'], sand: '#c9a3a0', sea: '#4b3a72', path: '#cfa9a2',
    blobs: [[400, 980, 320, 300, 13], [1130, 760, 400, 340, 14], [1930, 640, 370, 340, 15], [1190, 1310, 240, 130, 16]],
    bridges: [[660, 900, 800, 850], [1480, 720, 1620, 690], [1160, 1060, 1180, 1220]],
    paths: [[350, 1130, 410, 980], [410, 980, 660, 900], [800, 850, 1130, 770], [1130, 770, 1480, 720], [1620, 690, 1930, 640], [1130, 770, 1160, 1060]],
    start: [350, 1110], dock: [340, 1160], boat: [330, 1320],
    solids: [['phare', 1980, 520]],
    npcs: [['nestor', 270, 1110], ['gardienne', 540, 1000]],
    boxes: [[450, 1080], [1030, 700], [1760, 610]],
    chests: [['p1', 1190, 1320, { charm: 'fele' }], ['p2', 1000, 1000, { item: ['sels', 2] }], ['p3', 2150, 800, { item: ['tisane', 4] }]],
    fogs: [[1520, 713, s => s.f.g_nord && s.f.g_sud, 'La brume est cachetée de deux sceaux de cire. Leurs gardiens rôdent au nord et au sud de cette lande.']],
    foes: [['g_nord', 1150, 520, [['cire', 8], ['pli', 8], ['pli', 8]], 1], ['g_sud', 1250, 950, [['cire', 9], ['cire', 8]], 1], ['p_a', 580, 850, [['pli', 8], ['pli', 8]]], ['p_b', 1000, 880, [['pli', 8], ['cire', 8]]], ['p_c', 1240, 1290, [['cire', 9], ['pli', 9], ['pli', 9]]], ['p_d', 1800, 800, [['pli', 9], ['cire', 9], ['pli', 9]]]],
    boss: ['rebut', 1960, 660, [['rebut', 9]], 'rebut', [['rebut', 'JAMAIS LU. JAMAIS REÇU. JAMAIS RÉPONDU.'], ['virgule', "Des milliers de lettres... Elles ont fini par se parler entre elles."], ['rebut', 'NOUS SOMMES CE QUE VOUS AVEZ PERDU.'], ['pelagie', "Non. Vous êtes en retard, c'est tout. Et moi, je suis factrice."]]],
  },
};
const MAP_ORDER = ['ourlet', 'landes', 'salines', 'phare'];

// ——— Géométrie ———
const blobR = (b, a) => 1 + 0.06 * Math.sin(3 * a + b[4]) + 0.045 * Math.sin(5 * a + b[4] * 2.3) + 0.02 * Math.sin(9 * a + b[4] * 4);
function inBlob(b, x, y, m = 0) { const dx = (x - b[0]) / (b[2] - m), dy = (y - b[1]) / (b[3] - m); return Math.hypot(dx, dy) < blobR(b, Math.atan2(dy, dx)); }
function segDist(x, y, [a, b, c, d]) { const vx = c - a, vy = d - b, t = Math.max(0, Math.min(1, ((x - a) * vx + (y - b) * vy) / (vx * vx + vy * vy))); return Math.hypot(x - a - vx * t, y - b - vy * t); }
function rnd(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
const SOLID_R = { maison: [44, 16], poste: [60, 18], phare: [42, 20] };

for (const id in MAPS) {
  const m = MAPS[id]; m.id = id;
  const R = rnd(MAP_ORDER.indexOf(id) * 977 + 31);
  const keep = [...m.npcs, ...m.chests, ...m.foes, m.boss, ...(m.flowers || [])].map(e => [e[1], e[2]])
    .concat(m.boxes, (m.bells || []), [m.start, m.dock]);
  m.trees = [];
  for (let i = 0; i < 900 && m.trees.length < 105; i++) {
    const x = R() * WORLD_W, y = R() * WORLD_H;
    if (!m.blobs.some(b => inBlob(b, x, y, 45))) continue;
    if ([...m.paths, ...m.bridges].some(p => segDist(x, y, p) < 62)) continue;
    if (keep.some(k => Math.hypot(k[0] - x, k[1] - y) < 82) || m.trees.some(k => Math.hypot(k[1] - x, k[2] - y) < 62)) continue;
    if (m.solids.some(s => Math.abs(s[1] - x) < 105 && y > s[2] - 120 && y < s[2] + 60)) continue;
    m.trees.push([R() < 0.24 ? 'rocher' : m.tree, x, y, 0.75 + R() * 0.45]);
  }
}
function walkable(m, x, y, s) {
  if (!m.blobs.some(b => inBlob(b, x, y, 16)) && !m.bridges.some(b => segDist(x, y, b) < 21) && !(Math.abs(x - m.dock[0]) < 26 && Math.abs(y - m.dock[1]) < 45)) return false;
  for (const t of m.trees) if (Math.hypot(t[1] - x, (t[2] - y) * 1.5) < 21 * t[3]) return false;
  for (const [k, sx, sy] of m.solids) { const r = SOLID_R[k]; if (Math.abs(sx - x) < r[0] + 8 && y < sy + 10 && y > sy - r[1] * 2) return false; }
  for (const f of m.fogs) if (!f[2](s) && Math.hypot(f[0] - x, f[1] - y) < 40) return false;
  return true;
}

// ——— Objectif affiché en haut de l'écran : [texte, carte, x, y] ———
function objective(s) {
  const f = s.f;
  if (!f.q1) return ['Parler à Oriel devant le bureau de poste', 'ourlet', 480, 770];
  if (!f.tocsin) return ['Réveiller la cloche près de la place', 'ourlet', 660, 890];
  if (!f.crabe) return ['Traverser les ponts vers l’est', 'ourlet', 1625, 745];
  if (!f.l1) return ['Remettre sa lettre à Basile', 'ourlet', 2010, 890];
  if (!f.virgule) return ['Prendre le bateau pour les Landes et trouver le scribe', 'landes', 560, 1040];
  if (!f.souffleur) return ['Trouver le passage vers les archives, à l’est', 'landes', 1605, 712];
  if (!f.l2) return ['Remettre sa lettre à Octave', 'landes', 2050, 560];
  if (!f.colombe) return ['Aux Salines, parler à Colombe', 'salines', 520, 600];
  if (!f.cloches) return ['Sonner les trois cloches dans le bon ordre', 'salines', 1180, 850];
  if (!f.dame) return ['Affronter celle qui attend à l’est', 'salines', 2010, 740];
  if (!f.l3) return ['Remettre sa lettre à la Dame', 'salines', 2010, 740];
  if (!(f.g_nord && f.g_sud)) return ['Au Phare, vaincre les deux gardiens de cire', 'phare', f.g_nord ? 1250 : 1150, f.g_nord ? 950 : 520];
  if (!f.rebut) return ['Affronter le Rebut au pied du phare', 'phare', 1960, 660];
  return ['Tournée terminée. L’archipel est à vous.', s.map, 0, 0];
}

// ——— Dialogues ——— chaque fonction renvoie des répliques, puis un effet éventuel (do)
const TALK = {
  oriel(s) {
    if (!s.f.q1) return { l: [
      ['oriel', 'Pélagie ! Assieds-toi. Non, debout, en fait. On est pressées.'],
      ['oriel', "La brume a encore monté. Quand elle recouvre une île, les gens y oublient d'abord les adresses. Puis les prénoms."],
      ['pelagie', 'Et le courrier ?'],
      ['oriel', "Il part, il n'arrive pas. Il me reste trois lettres. Trois ! Avec un vrai destinataire dessus."],
      ['oriel', "Livre-les. Un nom qu'on lit à voix haute, la brume ne sait pas quoi en faire. Commence par Basile, à l'est."],
      ['oriel', "Et emmène la cloche de la place. Elle dort depuis onze ans, ça lui fera les pieds."]],
      do: st => { st.f.q1 = 1; give(st, 'tisane', 2); return 'Vous recevez trois lettres et 2 tisanes d’algues.'; } };
    if (s.f.rebut) return { l: [['oriel', "Le phare chante, tu l'entends ? Et j'ai quarante-deux mille lettres à trier. Je te déteste. Merci."]] };
    return { l: [['oriel', s.f.l2 ? 'Deux sur trois. Je n’ai pas pleuré. C’était du sel.' : 'La boîte rouge à côté te remet d’aplomb et garde la trace de ta tournée. Sers-t’en.']] };
  },
  tocsin(s) {
    if (!s.f.q1) return { l: [['tocsin', 'Zzz... dong... zzz...']] };
    return { l: [
      ['pelagie', 'Hé ! La cloche ! Debout !'], ['tocsin', 'DONG ! Au feu ! À l’abordage ! ... Ah. Il est quelle heure ?'],
      ['pelagie', 'Onze ans plus tard.'], ['tocsin', "Alors je suis en retard. Je m'appelle Tocsin. Je sonne, j'encaisse, et je m'excuse après."],
      ['tocsin', "Un conseil : marque l'ennemi avec ton timbre, je frappe avec le mien par-dessus. Deux timbres différents, et hop : oblitéré."]],
      do: st => { join(st, 'tocsin'); st.f.tocsin = 1; return 'Tocsin rejoint la tournée !'; } };
  },
  gamin(s) { return { l: [['gamin', ['Tu savais que chaque monstre déteste un des trois timbres ? Quand tu le trouves, ça fait un bruit trop bien.', 'En haut du combat, y a la file des tours. Si tu retardes quelqu’un, il recule. Moi je fais pareil à la cantine.', 'Garde des élans pour les gros coups ! Le coup de base t’en redonne.'][s.steps++ % 3]]] }; },
  basile(s) {
    if (s.f.l1) return { l: [['basile', s.f.rebut ? 'Elle vient dimanche. J’ai repeint le banc. Deux fois.' : 'J’ai mis la lettre sous verre. Et le verre sous clé.']] };
    return { l: [
      ['pelagie', 'Basile, du chemin des Fanes ? Courrier.'], ['basile', "Chemin des... Oui. Oui ! C'est chez moi, ça. Je l'avais oublié."],
      ['lettre', "« Papa, les graines que tu m'as données ont poussé de travers, comme moi. Je t'en garde une. Ta Lise. »"],
      ['basile', "J'ai une fille. Tu te rends compte ? J'ai une fille, et elle jardine mal."],
      ['tocsin', 'Regardez : la brume recule.'], ['basile', "Prends ce verre taillé. Il vient du vieux phare. Il ne brille que près des noms."]],
      do: st => { st.f.l1 = 1; st.f.o_landes = 1; give(st, 'sucre', 2); st.gold += 60; return 'Lentille de sel obtenue ! Nestor peut vous conduire aux Landes griffonnées.'; } };
  },
  nestor() { return { ferry: 1 }; },
  virgule() { return { l: [
    ['virgule', 'Ne marchez pas là ! C’est un paragraphe.'], ['pelagie', "C'est de l'herbe."], ['virgule', "C'ÉTAIT de l'herbe. J'ai dû la réécrire de mémoire. La brume efface, je recopie. Je tiens huit plumes et je perds."],
    ['tocsin', 'Nous livrons des lettres. Avec des vrais noms.'], ['virgule', "Des noms propres ? Il y a encore des noms propres ?! Je viens. Je soigne, je tache, je corrige les fautes."],
    ['virgule', 'Virgule. Comme la pause, pas comme la fin.']],
    do: st => { join(st, 'virgule'); st.f.virgule = 1; return 'Virgule rejoint la tournée !'; } }; },
  mirabelle(s) {
    const n = ['f1', 'f2', 'f3'].filter(k => s.f[k]).length;
    if (s.f.miraok) return { l: [['mirabelle', 'La teinture prend ! Demain, les Landes auront un horizon.']] };
    if (n === 3) return { l: [['mirabelle', 'Les trois ! Avec ça, je peux reteindre le ciel. Au moins le bas.'], ['virgule', 'Vous peignez le paysage ?'], ['mirabelle', "Quelqu'un doit bien le faire."]],
      do: st => { st.f.miraok = 1; st.charms.push('goeland'); st.gold += 80; return 'Vous recevez le Timbre goéland et 80 sous.'; } };
    return { l: [['mirabelle', `Je cherche des fleurs d'encre : trois, violettes, qui luisent. L'une pousse sur l'îlot du nord.${n ? ` Tu en as déjà ${n}.` : ''}`]], do: st => { st.f.miraq = 1; } };
  },
  octave(s) {
    if (s.f.l2) return { l: [['octave', 'J’ai recommencé le catalogue. À la lettre A. J’ai bon espoir pour mars.']] };
    return { l: [
      ['octave', "Les archives sont fermées. Il n'y a plus rien à archiver : toutes les pages sont blanches."], ['pelagie', 'Octave Remblai ? Une lettre.'],
      ['lettre', "« Monsieur, vous m'avez prêté un livre quand j'avais neuf ans. Je ne l'ai jamais rendu. J'en ai écrit un autre à cause de lui. Le voici aussi. »"],
      ['octave', 'Trente ans de retard. L’amende est... colossale. Je crois que je vais encadrer l’amende.'],
      ['virgule', 'Regardez les rayons ! Les titres reviennent !'], ['octave', "Tenez, une lentille. Elle servait de presse-papier. L'autre était aux Salines."]],
      do: st => { st.f.l2 = 1; st.f.o_salines = 1; give(st, 'sels', 1); st.gold += 90; return 'Lentille d’encre obtenue ! Nestor peut vous conduire aux Salines endormies.'; } };
  },
  colombe(s) {
    if (s.f.cloches) return { l: [['colombe', 'Tu les as bien réveillées. Doucement, dans l’ordre. Peu de gens savent faire.']] };
    return { l: [
      ['colombe', 'Parle bas. Les cloches dorment, et la brume avec elles.'],
      ['colombe', '« La cadette ouvre un œil, la benjamine s’étire, et l’aînée se lève quand tout le monde est prêt. » Ma mère chantait ça.'],
      ['tocsin', 'Trois sœurs. La moyenne, la petite, puis la grande. Je connais la famille.']], do: st => { st.f.colombe = 1; } };
  },
  dame(s) {
    if (s.f.l3) return { l: [['dame', '12, quai des Absents. Je me le répète. 12, quai des Absents.']] };
    return { l: [
      ['dame', 'Pardon. C’est l’attente. Ça rend... pointue.'], ['pelagie', 'Il me reste une lettre. Pas de rue. Pas de nom. Juste : « À celle qui attend sur le quai ».'],
      ['lettre', '« Le bateau ne reviendra pas, et ce n’est pas ta faute. Rentre. La maison est au 12, et la clé est sous le pot bleu. »'],
      ['dame', '... Le pot bleu. Oui.'], ['dame', 'Prenez la dernière lentille. Et allez au phare : quelque chose y garde toutes les lettres qui, elles, n’ont trouvé personne.']],
      do: st => { st.f.l3 = 1; st.f.o_phare = 1; give(st, 'sucre', 2); st.gold += 120; return 'Lentille de bronze obtenue ! Nestor peut vous conduire au Phare muet.'; } };
  },
  gardienne(s) {
    return { l: s.f.rebut ? [['gardienne', 'Il éclaire. Je peux enfin aller me coucher.']] : [
      ['gardienne', "J'ai gardé ce phare quarante ans. Un soir, un sac de lettres s'est échoué. Sans adresse. Je l'ai mis au rebut."],
      ['gardienne', "Puis un autre. Et encore un autre. À force, le tas s'est levé."], ['gardienne', 'Deux gardiens de cire tiennent le passage. Sous la moitié de ses forces, le Rebut se fâche : garde tes grands coups pour ce moment-là.']] };
  },
};
const ENDING = [
  ['rebut', 'Personne... ne nous... attend.'],
  ['pelagie', 'Vous n’en savez rien. Personne ne vous a jamais emmenées.'],
  ['tocsin', 'Il y a trois lentilles et un phare. Je propose qu’on allume.'],
  ['virgule', 'Et moi, je propose qu’on trie. Par ordre alphabétique. S’IL VOUS PLAÎT.'],
  ['lettre', 'Le phare s’allume. Dans son faisceau, chaque enveloppe retrouve une ligne d’encre, puis une autre : une rue, un prénom.'],
  ['pelagie', 'Quarante-deux mille lettres. Bon. On commence par où ?'],
];
function give(s, k, n) { s.items[k] = (s.items[k] || 0) + n; }
function join(s, id) { const l = Math.max(...s.party.map(h => h.lvl)); s.party.push(newHero(id, l)); }
function newState(diff) {
  return { v: 1, diff, map: 'ourlet', x: MAPS.ourlet.start[0], y: MAPS.ourlet.start[1], f: {}, party: [newHero('pelagie')], items: { tisane: 1 }, gold: 20, charms: [], bestiary: {}, steps: 0, time: 0, seen: {} };
}
