// Brumelame — données du jeu : héros, techniques, ennemis, objets, talents.
// Trois « encres » de timbre : sel, bronze, encre.
const STAMPS = {
  sel:    { name: 'Sel',    color: '#7fe0d4' },
  bronze: { name: 'Bronze', color: '#f0a24a' },
  encre:  { name: 'Encre',  color: '#b98cf0' },
};

// power : multiplicateur d'attaque · time : durée de l'action (100 = normale)
// delay : recule la cible sur la ligne de temps
const HEROES = {
  pelagie: {
    name: 'Pélagie', role: 'Factrice-harponneuse', stamp: 'sel',
    hp: [90, 16], atk: [20, 4], def: [12, 2], spd: 105,
    skills: [
      { id: 'harpon', name: 'Harpon', cost: 0, time: 90, power: 1, target: 'foe', stamp: 'sel', lvl: 1, desc: 'Un coup net. Rend 1 élan de plus.' },
      { id: 'ferrer', name: 'Ferrer', cost: 2, time: 100, power: 1.5, delay: 35, target: 'foe', stamp: 'sel', lvl: 1, desc: 'Accroche la cible et la retarde.' },
      { id: 'moulinet', name: 'Moulinet', cost: 3, time: 110, power: 0.95, target: 'foes', stamp: 'sel', lvl: 3, desc: 'Balaie tous les ennemis.' },
      { id: 'maree', name: 'Grande marée', cost: 5, time: 140, power: 3.1, target: 'foe', stamp: 'sel', lvl: 6, desc: 'Tout le poids de la mer sur un seul ennemi.' },
    ],
  },
  tocsin: {
    name: 'Tocsin', role: 'Cloche de garde', stamp: 'bronze',
    hp: [125, 22], atk: [15, 3.2], def: [20, 3], spd: 80,
    skills: [
      { id: 'battant', name: 'Coup de battant', cost: 0, time: 90, power: 1.05, target: 'foe', stamp: 'bronze', lvl: 1, desc: 'Dong. Rend 1 élan de plus.' },
      { id: 'rempart', name: 'Rempart', cost: 1, time: 60, target: 'self', status: 'garde', turns: 2, lvl: 1, desc: 'Attire les coups et réduit les dégâts de moitié pendant 2 tours.' },
      { id: 'glas', name: 'Glas', cost: 3, time: 100, power: 0.55, delay: 28, target: 'foes', stamp: 'bronze', lvl: 2, desc: 'Retarde tous les ennemis.' },
      { id: 'volee', name: 'À toute volée', cost: 4, time: 120, power: 2.3, delay: 55, target: 'foe', stamp: 'bronze', lvl: 5, desc: 'Sonne la cible, au sens propre.' },
    ],
  },
  virgule: {
    name: 'Virgule', role: 'Poulpe-scribe', stamp: 'encre',
    hp: [75, 13], atk: [18, 3.8], def: [9, 1.6], spd: 98,
    skills: [
      { id: 'jet', name: "Jet d'encre", cost: 0, time: 85, power: 0.95, target: 'foe', stamp: 'encre', lvl: 1, desc: 'Une rature bien placée. Rend 1 élan de plus.' },
      { id: 'ps', name: 'Post-scriptum', cost: 2, time: 90, heal: 0.45, target: 'ally', lvl: 1, desc: 'Ajoute un petit mot gentil : soigne 45 % des PV.' },
      { id: 'tache', name: 'Grosse tache', cost: 2, time: 95, power: 0.9, status: 'brouille', turns: 2, target: 'foe', stamp: 'encre', lvl: 1, desc: "Brouille la cible : −35 % d'attaque pendant 2 tours." },
      { id: 'ouverte', name: 'Lettre ouverte', cost: 4, time: 115, power: 1.25, target: 'foes', stamp: 'encre', lvl: 4, desc: 'Dit ses quatre vérités à tout le monde.' },
      { id: 'recu', name: 'Accusé de réception', cost: 5, time: 110, revive: 0.5, target: 'fallen', lvl: 6, desc: 'Relève un allié avec la moitié de ses PV.' },
    ],
  },
};

const TALENTS = {
  pelagie: [
    { id: 'atk', name: 'Bras de marée', desc: '+6 % attaque', v: 0.06 },
    { id: 'spd', name: 'Tournée express', desc: '+4 % vitesse', v: 0.04 },
    { id: 'comb', name: 'Main ferme', desc: '+15 % aux oblitérations', v: 0.15 },
    { id: 'hp', name: 'Ciré doublé', desc: '+8 % PV', v: 0.08 },
  ],
  tocsin: [
    { id: 'def', name: 'Bronze épais', desc: '+9 % défense', v: 0.09 },
    { id: 'delay', name: 'Longue résonance', desc: '+20 % de retard infligé', v: 0.2 },
    { id: 'hp', name: 'Grand gabarit', desc: '+8 % PV', v: 0.08 },
    { id: 'atk', name: 'Battant lesté', desc: '+7 % attaque', v: 0.07 },
  ],
  virgule: [
    { id: 'heal', name: 'Belle plume', desc: '+12 % aux soins', v: 0.12 },
    { id: 'atk', name: 'Encre corsée', desc: '+6 % attaque', v: 0.06 },
    { id: 'spd', name: 'Huit bras', desc: '+4 % vitesse', v: 0.04 },
    { id: 'hp', name: 'Verre trempé', desc: '+9 % PV', v: 0.09 },
  ],
};
const TALENT_MAX = 3;

const CHARMS = {
  corail:  { name: 'Timbre corail', desc: '+15 % attaque', atk: 0.15, color: '#ff6f59' },
  tortue:  { name: 'Timbre tortue', desc: '+25 % défense', def: 0.25, color: '#5fae7a' },
  goeland: { name: 'Timbre goéland', desc: '+10 % vitesse', spd: 0.1, color: '#e9f3ee' },
  nacre:   { name: 'Timbre nacre', desc: 'Rend 5 % des PV à chaque tour', regen: 0.05, color: '#f3c6e0' },
  fele:    { name: 'Timbre fêlé', desc: 'Commence le combat avec 2 élans de plus', start: 2, color: '#c9b27c' },
  dore:    { name: 'Timbre à la dorure', desc: '+35 % aux oblitérations', comb: 0.35, color: '#ffd25e' },
};

const ITEMS = {
  tisane: { name: "Tisane d'algues", desc: 'Rend 90 PV', heal: 90, target: 'ally', price: 20 },
  sucre:  { name: 'Sucre de voyage', desc: 'Rend 3 élans', elan: 3, target: 'ally', price: 25 },
  sels:   { name: 'Sels vifs', desc: 'Relève un allié (40 % PV)', revive: 0.4, target: 'fallen', price: 45 },
};

const ENEMIES = {
  bernacle: { name: 'Bernacle bougonne', hp: [44, 12], atk: [11, 2.7], def: 14, spd: 72, weak: 'bronze', xp: 12, gold: 7,
    note: "S'accroche à tout, surtout à ses rancunes.",
    moves: [{ name: 'Grognement', power: 1, time: 100 }, { name: 'Coup de coquille', power: 1.5, time: 135 }] },
  mouette: { name: 'Mouette-ciseaux', hp: [32, 9], atk: [11, 2.9], def: 6, spd: 118, weak: 'sel', xp: 12, gold: 8,
    note: 'Découpe les colis « pour vérifier ».',
    moves: [{ name: 'Coup de bec', power: 0.85, time: 90 }, { name: 'Découpe', power: 1.2, time: 110 }] },
  crabe: { name: 'Le Crabe-tampon', boss: true, hp: [150, 28], atk: [13, 3], def: 18, spd: 84, weak: 'bronze', xp: 60, gold: 50,
    note: 'Tamponne tout ce qui bouge. Le reste aussi.',
    moves: [{ name: 'Pince', power: 1, time: 95 }, { name: 'Refusé !', power: 1.8, time: 150, delay: 20 }, { name: 'Pluie de tampons', power: 0.7, time: 120, target: 'all' }] },
  buvard: { name: 'Buvard rampant', hp: [52, 13], atk: [11, 2.7], def: 10, spd: 78, weak: 'sel', xp: 15, gold: 9,
    note: 'Boit les mots, puis les phrases, puis les gens.',
    moves: [{ name: 'Absorption', power: 0.9, time: 105, drain: 0.6 }, { name: 'Écrasement mou', power: 1.35, time: 130 }] },
  plume: { name: 'Plume-guêpe', hp: [34, 10], atk: [12, 3], def: 6, spd: 122, weak: 'bronze', xp: 15, gold: 10,
    note: 'Écrit très mal, pique très bien.',
    moves: [{ name: 'Piqûre', power: 0.8, time: 85 }, { name: 'Trait final', power: 1.35, time: 120 }] },
  souffleur: { name: 'Le Souffleur', boss: true, hp: [180, 32], atk: [12, 3], def: 16, spd: 88, weak: 'encre', xp: 90, gold: 80,
    note: "Un soufflet de forge qui s'est pris pour le vent.",
    moves: [{ name: 'Bourrasque', power: 0.75, time: 110, target: 'all' }, { name: 'Aspiration', power: 1.1, time: 100, drain: 0.5 }, { name: 'Grand souffle', power: 1.15, time: 165, target: 'all', delay: 22 }] },
  statue: { name: 'Veilleur de sel', hp: [64, 15], atk: [11, 2.8], def: 24, spd: 66, weak: 'bronze', xp: 18, gold: 12,
    note: 'Attend depuis si longtemps que la mer a pris sa forme.',
    moves: [{ name: 'Main lourde', power: 1.15, time: 110 }, { name: 'Effritement', power: 0.7, time: 115, target: 'all' }] },
  meduse: { name: 'Méduse-lustre', hp: [42, 11], atk: [12, 2.9], def: 8, spd: 104, weak: 'encre', xp: 18, gold: 12,
    note: 'Éclaire très joliment ce qu\'elle électrocute.',
    moves: [{ name: 'Décharge', power: 1, time: 100, delay: 15 }, { name: 'Halo', power: 0, time: 90, healAll: 0.14 }] },
  dame: { name: 'La Dame sans adresse', boss: true, hp: [215, 36], atk: [13, 3], def: 18, spd: 94, weak: 'sel', xp: 130, gold: 120,
    note: 'Elle attend une lettre. Personne ne sait où la lui envoyer.',
    moves: [{ name: 'Voile glacé', power: 0.7, time: 105, target: 'all' }, { name: 'Où habites-tu ?', power: 1.45, time: 110 }, { name: 'Retour à l\'expéditeur', power: 2, time: 155, delay: 30 }, { name: 'Soupir', power: 0, time: 90, healAll: 0.07 }] },
  pli: { name: 'Pli perdu', hp: [44, 11], atk: [12, 3], def: 8, spd: 126, weak: 'encre', xp: 21, gold: 13,
    note: "Une lettre pliée tant de fois qu'elle a appris à voler.",
    moves: [{ name: 'Coupure de papier', power: 0.9, time: 88 }, { name: 'Piqué', power: 1.4, time: 118 }] },
  cire: { name: 'Gardien de cire', hp: [74, 16], atk: [12, 2.9], def: 20, spd: 74, weak: 'bronze', xp: 22, gold: 15,
    note: "Scellé de l'intérieur.",
    moves: [{ name: 'Poing chaud', power: 1.2, time: 108 }, { name: 'Coulée', power: 0.75, time: 125, target: 'all', delay: 10 }] },
  rebut: { name: 'Le Rebut', boss: true, hp: [330, 48], atk: [14, 3], def: 19, spd: 98, weak: 'encre', xp: 300, gold: 300,
    note: 'Toutes les lettres jamais arrivées, en une seule créature.',
    moves: [{ name: 'Avalanche de courrier', power: 0.75, time: 110, target: 'all' }, { name: 'Mot de trop', power: 1.5, time: 105 }, { name: 'Oubli', power: 1.1, time: 100, drain: 0.4 }],
    rage: [{ name: 'Tempête de papier', power: 0.95, time: 112, target: 'all', delay: 10 }, { name: 'Dernier mot', power: 2.1, time: 135 }, { name: 'Oubli profond', power: 1.2, time: 100, drain: 0.5 }] },
};

const DIFFICULTY = {
  calme:   { name: 'Mer calme', desc: "Pour profiter de l'histoire", atk: 0.7, hp: 0.85 },
  houle:   { name: 'Houle', desc: "L'aventure telle que prévue", atk: 1, hp: 1 },
  tempete: { name: 'Tempête', desc: 'Chaque tour compte', atk: 1.4, hp: 1.15 },
};

const MAX_LEVEL = 12;
const xpNeed = l => Math.round(34 * Math.pow(l, 1.3));

function heroStats(h) {
  const d = HEROES[h.id], c = CHARMS[h.charm] || {}, n = h.lvl - 1;
  const b = k => {
    const i = TALENTS[h.id].findIndex(t => t.id === k);
    return (i < 0 ? 0 : (h.tal[i] || 0) * TALENTS[h.id][i].v) + (c[k] || 0);
  };
  return {
    hp: Math.round((d.hp[0] + d.hp[1] * n) * (1 + b('hp'))),
    atk: (d.atk[0] + d.atk[1] * n) * (1 + b('atk')),
    def: (d.def[0] + d.def[1] * n) * (1 + b('def')),
    spd: d.spd * (1 + b('spd')),
    comb: b('comb'), delay: b('delay'), heal: b('heal'), regen: c.regen || 0, start: c.start || 0,
  };
}
const newHero = (id, lvl = 1) => {
  const h = { id, lvl, xp: 0, pts: lvl - 1, tal: [0, 0, 0, 0], charm: null, hp: 1 };
  h.hp = heroStats(h).hp;
  return h;
};
