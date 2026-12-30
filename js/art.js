// Tous les visuels sont dessinés en code. Origine = pieds du personnage, lumière en haut à gauche.
const INK = '#2a1b38';
let g; // contexte courant
const TAU = Math.PI * 2;
function E(x, y, rx, ry, f, s, w = 2) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); paint(f, s, w); }
function paint(f, s, w = 2) { if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(); } }
const paths = {};
function V(d, f, s, w) { const p = paths[d] || (paths[d] = new Path2D(d)); if (f) { g.fillStyle = f; g.fill(p); } if (s) { g.strokeStyle = s; g.lineWidth = w || 2; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } }
function R(x, y, w, h, r, f, s, lw) { g.beginPath(); g.roundRect(x, y, w, h, r); paint(f, s, lw); }
function at(x, y, r, sx, sy, fn) { g.save(); g.translate(x, y); if (r) g.rotate(r); g.scale(sx, sy); fn(); g.restore(); }
function eyes(x, y, d, r = 2.4, c = INK, blink) {
  if (blink) { V(`M${x - d - 3} ${y}h6M${x + d - 3} ${y}h6`, null, c, 1.8); return; }
  E(x - d, y, r, r * 1.35, c); E(x + d, y, r, r * 1.35, c);
  E(x - d - 0.7, y - 1.1, 0.9, 0.9, '#fff'); E(x + d - 0.7, y - 1.1, 0.9, 0.9, '#fff');
}
const blinkAt = (t, o = 0) => ((t + o) % 3.7) < 0.13;

const Sprites = {
  // ——— Héros ———
  pelagie(t, w) {
    const l = Math.sin(t * 11) * 5 * w, b = Math.abs(Math.sin(t * 11)) * 2 * w + Math.sin(t * 2.4) * 0.6;
    V(`M-7 -12L${-7 + l} -1h-4M7 -12L${7 - l} -1h4`, null, '#3a2a4a', 6);
    g.translate(0, -b);
    // harpon
    V('M19 -2L24 -62', null, INK, 5); V('M19 -2L24 -62', null, '#c98d5a', 2.6);
    V('M24 -62l-6 5l7 -17l5 18z', '#dff3ef', INK, 2);
    // ciré
    V('M-15 -10Q-17 -34 -9 -38H9Q17 -34 16 -10Q0 -5 -15 -10Z', '#ff6a55', INK, 2.4);
    V('M4 -37Q13 -30 13 -9L16 -10Q17 -34 9 -38Z', '#d8433f');
    V('M-1 -36L0 -8', null, '#a52f3a', 1.6); E(-4, -26, 1.4, 1.4, '#ffe2a8'); E(-4, -18, 1.4, 1.4, '#ffe2a8');
    // sacoche
    V('M9 -36L-12 -16', null, '#1c5a5e', 3); R(-20, -20, 14, 11, 3, '#2b8a88', INK, 2); V('M-20 -18l7 5l7 -5', null, '#c8efe6', 1.6);
    // tête
    V('M-14 -50Q-22 -40 -17 -28Q-12 -30 -10 -40Z', '#43274f', INK, 2);
    E(0, -48, 14, 13, '#c98a62', INK, 2.4); V('M7 -59Q15 -52 11 -39Q19 -47 13 -57Z', '#a8694a');
    V('M-14 -48Q-13 -60 0 -60Q13 -60 14 -48Q8 -55 -2 -54Q-9 -54 -14 -48Z', '#43274f');
    eyes(1, -46, 5, 2.2, INK, blinkAt(t)); V('M-1 -40q3 2 5 0', null, '#7c3b35', 1.6);
    // casquette
    V('M-15 -56Q-14 -70 0 -70Q15 -70 15 -56Q0 -61 -15 -56Z', '#1f6f73', INK, 2.4); V('M-15 -56Q0 -61 17 -55Q19 -51 13 -52Q0 -57 -15 -53Z', '#134a50', INK, 1.6);
    R(-5, -67, 10, 7, 1.5, '#fff4d9', INK, 1.4); V('M-5 -66l5 3.5l5 -3.5', null, '#ff6a55', 1.4);
  },
  tocsin(t, w) {
    const l = Math.sin(t * 9) * 4 * w, r = Math.sin(t * (w ? 9 : 2)) * (w ? 0.06 : 0.025);
    V(`M-8 -10L${-8 + l} -1h-4M8 -10L${8 - l} -1h4`, null, '#5a3a2a', 7);
    g.rotate(r);
    E(0, -66, 6, 6, null, INK, 6); E(0, -66, 6, 6, null, '#e9a04e', 2.6);
    V('M-26 -10Q-20 -18 -19 -36Q-18 -58 0 -60Q18 -58 19 -36Q20 -18 26 -10Q0 -2 -26 -10Z', '#e59a45', INK, 2.6);
    V('M8 -58Q18 -54 19 -36Q20 -18 26 -10Q18 -7 9 -6Q14 -30 8 -58Z', '#b86a35');
    V('M-13 -20Q-11 -46 -4 -54', null, '#ffd898', 3);
    V('M-18 -42Q0 -36 18 -42M-22 -16Q0 -9 22 -16', null, '#8c4d2c', 2);
    V('M-11 -31Q-11 -37 0 -37Q11 -37 11 -31V-24Q0 -19 -11 -24Z', '#3a2030', INK, 2);
    if (blinkAt(t, 1)) V('M-8 -28h5M3 -28h5', null, '#ffe9a0', 2); else { E(-5, -28, 2.6, 3.4, '#ffe9a0'); E(5, -28, 2.6, 3.4, '#ffe9a0'); }
    V('M-20 -30q-9 4 -8 12M20 -30q9 4 8 12', null, INK, 7); V('M-20 -30q-9 4 -8 12M20 -30q9 4 8 12', null, '#c87b3c', 3.6);
    V('M4 -50l3 5l-4 3l3 5', null, '#6d3a26', 1.6);
  },
  virgule(t, w) {
    const b = Math.sin(t * 3) * 1.6, s = w ? 3 : 1.2;
    g.translate(0, -3 - Math.abs(b) - w * Math.abs(Math.sin(t * 8)) * 3);
    for (let i = -2; i <= 2; i++) { const o = Math.sin(t * 5 + i) * s; const x = i * 7; g.beginPath(); g.moveTo(x, -10); g.quadraticCurveTo(x * 1.5 + o, -2, x * 1.6 + o * 2, 1); paint(null, INK, 7); paint(null, '#9a62d8', 4); }
    // encrier
    V('M-17 -26Q-19 -8 -13 -6H13Q19 -8 17 -26Z', '#bfeee6cc', INK, 2.4);
    V(`M-17 -18Q-8 ${-21 + b} 0 -18T17 -18Q17 -8 13 -7H-13Q-17 -8 -17 -18Z`, '#4b2a83');
    V('M-13 -23Q-14 -14 -11 -10', null, '#fff', 2.4); R(-18, -29, 36, 5, 2.5, '#e8b45c', INK, 2);
    // tête
    V('M-15 -30Q-20 -58 0 -59Q20 -58 15 -30Q0 -25 -15 -30Z', '#ad79ea', INK, 2.4);
    V('M6 -58Q19 -53 15 -30Q11 -28 7 -28Q13 -44 6 -58Z', '#8450c2'); V('M-10 -42Q-10 -51 -4 -54', null, '#dcc2ff', 3);
    E(-6, -40, 4.6, 5.4, '#fff', INK, 1.6); E(6, -40, 4.6, 5.4, '#fff', INK, 1.6);
    if (blinkAt(t, 2)) V('M-10 -40h8M2 -40h8', null, INK, 2); else { E(-5, -39, 2.2, 3, INK); E(7, -39, 2.2, 3, INK); }
    E(-6, -40, 6.4, 6.8, null, '#e8b45c', 1.6); E(6, -40, 6.4, 6.8, null, '#e8b45c', 1.6);
    V('M-2 -32q2 2 4 0', null, INK, 1.6);
    V('M8 -56Q16 -76 30 -80Q28 -66 12 -56Z', '#fff4d9', INK, 2); V('M9 -56Q18 -68 27 -77', null, '#c9a87a', 1.4);
  },
  // ——— Habitants ———
  person(t, o) {
    const b = Math.sin(t * 2 + (o.o || 0)) * 0.8;
    V('M-6 -8V-1h-3M6 -8V-1h3', null, '#3a2a4a', 6); g.translate(0, -b);
    V('M-14 -6Q-15 -30 -8 -35H8Q15 -30 14 -6Q0 -2 -14 -6Z', o.coat, INK, 2.4); V('M4 -35Q11 -28 10 -5L14 -6Q15 -30 8 -35Z', o.shade);
    if (o.apron) V('M-7 -28H6V-7Q0 -5 -7 -7Z', o.apron, INK, 1.6);
    E(0, -44, 12, 11.5, o.skin, INK, 2.4);
    if (o.beard) V('M-11 -42Q-10 -24 0 -24Q10 -24 11 -42Q0 -35 -11 -42Z', o.beard, INK, 2);
    if (o.hair) { V('M-12 -43Q-14 -58 0 -57Q14 -58 12 -43Q6 -51 -12 -43Z', o.hair, INK, 1.8); if (o.bun) E(6, -58, 6, 5.5, o.hair, INK, 2); }
    eyes(0, -43, 4.6, 2, INK, blinkAt(t, o.o));
    if (o.glass) { E(-5, -43, 4.6, 4.6, null, '#e8b45c', 1.6); E(5, -43, 4.6, 4.6, null, '#e8b45c', 1.6); }
    if (o.hat === 'marin') { V('M-13 -50Q-12 -64 1 -63Q14 -62 13 -50Q0 -54 -13 -50Z', '#f4efe0', INK, 2.2); V('M-13 -50Q0 -55 16 -49L15 -46Q0 -51 -13 -47Z', '#24506b', INK, 1.6); }
    if (o.hat === 'paille') { E(0, -52, 20, 5.5, '#f0cf7a', INK, 2.2); V('M-10 -53Q-9 -65 0 -65Q9 -65 10 -53Q0 -50 -10 -53Z', '#f7dd95', INK, 2.2); V('M-10 -54Q0 -51 10 -54', null, '#ff6a55', 3); }
    if (o.hat === 'capuche') V('M-14 -32Q-20 -60 0 -62Q20 -60 14 -32Q12 -52 0 -53Q-12 -52 -14 -32Z', o.coat, INK, 2.2);
    if (o.hat === 'facteur') { V('M-13 -51Q-13 -63 0 -63Q13 -63 13 -51Q0 -55 -13 -51Z', '#1f6f73', INK, 2.2); R(-4, -61, 8, 6, 1, '#fff4d9', INK, 1.2); }
  },
  // ——— Créatures ———
  bernacle(t) {
    const b = Math.sin(t * 2.2) * 1.5;
    V('M-30 0Q-26 -34 -12 -42H13Q27 -34 31 0Q0 7 -30 0Z', '#93a7a3', INK, 2.6); V('M12 -42Q27 -34 31 0Q22 4 12 4Q20 -20 12 -42Z', '#687c80');
    V('M-20 -2Q-17 -28 -9 -39M-3 2Q-3 -26 -1 -41M13 2Q12 -26 7 -41', null, '#556a70', 2);
    at(0, b, 0, 1, 1, () => { for (let i = -2; i <= 2; i++) V(`M${i * 4} -42Q${i * 9} -54 ${i * 9 + 3} -60`, null, '#ff9c8a', 3.4); });
    E(0, -42, 13, 4.5, '#3a2436', INK, 2);
    eyes(0, -22, 8, 3.4, INK, blinkAt(t)); V('M-14 -29l10 4M14 -29l-10 4M-6 -11q6 -5 12 0', null, INK, 3);
  },
  mouette(t) {
    const f = Math.sin(t * 9); g.translate(0, -26 + Math.sin(t * 3) * 4);
    at(-8, -8, -0.3 + f * 0.5, 1, 1, () => V('M0 0Q-20 -20 -42 -14Q-30 -6 -34 2Q-20 0 -20 8Q-8 6 0 4Z', '#dfe9ea', INK, 2.4));
    V('M-22 -2Q-14 -22 4 -20Q22 -18 20 0Q14 14 -4 12Q-18 10 -34 14Q-26 8 -22 -2Z', '#fbfbf4', INK, 2.4); V('M-22 5Q0 10 19 3Q14 14 -4 12Q-14 11 -34 14Z', '#c3d2d8');
    at(6, -8, 0.4 - f * 0.5, 1, 1, () => V('M-4 0Q-2 -26 -20 -34Q2 -36 12 -2Z', '#eef4f2', INK, 2.4));
    E(-20, -14, 11, 10, '#fbfbf4', INK, 2.4);
    const o = 0.2 + Math.abs(Math.sin(t * 5)) * 0.25;
    at(-28, -12, o, 1, 1, () => V('M2 -3L-24 0L2 4Z', '#b9c8d2', INK, 2)); at(-28, -11, -o, 1, 1, () => V('M2 -3L-24 0L2 4Z', '#e8f1f4', INK, 2));
    E(-29, -6, 3.4, 3.4, '#ff6a55', INK, 1.8); E(-22, -16, 2.2, 3, INK); V('M-28 -22l8 3', null, INK, 2.6);
  },
  crabe(t) {
    const b = Math.sin(t * 2) * 2, c = Math.sin(t * 1.6);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) at(s * (26 + i * 8), -14, 0, s, 1, () => V(`M-6 -4Q12 -${16 - i * 4} 16 12`, null, INK, 8));
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) at(s * (26 + i * 8), -14, 0, s, 1, () => V(`M-6 -4Q12 -${16 - i * 4} 16 12`, null, '#d8503f', 4));
    g.translate(0, b);
    V('M-46 -26Q-44 -62 0 -64Q44 -62 46 -26Q30 -4 0 -4Q-30 -4 -46 -26Z', '#f0634c', INK, 3); V('M20 -61Q44 -56 46 -26Q30 -4 4 -4Q34 -20 20 -61Z', '#b93b3f');
    V('M-34 -36Q-28 -52 -12 -56', null, '#ffb59d', 4); E(-2, -22, 0, 0);
    // pince-tampon
    at(-50, -40, -0.25 + c * 0.12, 1, 1, () => { V('M6 8L-4 -4', null, INK, 12); V('M6 8L-4 -4', null, '#f0634c', 7); R(-30, -46, 34, 22, 6, '#9a5b3c', INK, 3); R(-34, -26, 42, 11, 3, '#43274f', INK, 3); R(-34, -17, 42, 4, 1, '#ff3e5b'); R(-20, -62, 14, 18, 7, '#c07a4e', INK, 3); });
    at(50, -42, 0.2 - c * 0.12, 1, 1, () => { V('M-6 10L4 -4', null, INK, 12); V('M-6 10L4 -4', null, '#f0634c', 7); V('M-8 -8Q-10 -40 12 -44Q4 -30 12 -22Q18 -32 28 -34Q32 -8 8 -2Z', '#f0634c', INK, 3); });
    V('M-12 -60V-74M12 -60V-74', null, INK, 5); E(-12, -78, 8, 8, '#fff', INK, 2.6); E(12, -78, 8, 8, '#fff', INK, 2.6); E(-14, -77, 3, 4, INK); E(10, -77, 3, 4, INK); V('M-21 -86l13 4M21 -86l-13 4', null, INK, 3.4);
    V('M-14 -26q14 -8 28 0', null, INK, 3.4); at(20, -44, 0.2, 1, 1, () => { R(-11, -8, 22, 15, 2, null, '#ffe2a8', 2); V('M-7 0h14', null, '#ffe2a8', 2); });
  },
  buvard(t) {
    const q = Math.sin(t * 2.6) * 2;
    V(`M-36 0Q-40 -12 -26 -16Q-22 ${-40 - q} -2 ${-40 - q}Q16 -40 20 -20Q38 -18 38 0Z`, '#f3b9b0', INK, 2.6); V('M8 -39Q18 -36 20 -20Q38 -18 38 0H16Q24 -16 8 -39Z', '#d68b90');
    E(-6, -24, 9, 7, '#5b3d99aa'); E(8, -12, 6, 4, '#5b3d99aa'); E(-20, -7, 6, 4, '#5b3d9988'); E(24, -7, 5, 3, '#5b3d9988');
    V(`M-14 -36Q-18 -48 -24 ${-50 + q}M-2 -40Q-2 -52 -6 ${-56 - q}`, null, INK, 6); V(`M-14 -36Q-18 -48 -24 ${-50 + q}M-2 -40Q-2 -52 -6 ${-56 - q}`, null, '#f3b9b0', 3);
    E(-24, -51 + q, 4.4, 4.4, '#fff', INK, 2); E(-6, -57 - q, 4.4, 4.4, '#fff', INK, 2); E(-25, -51 + q, 2, 2, INK); E(-7, -57 - q, 2, 2, INK);
    V('M-26 -15q6 4 12 0', null, INK, 2.6);
  },
  plume(t) {
    g.translate(0, -30 + Math.sin(t * 4) * 4); const f = Math.sin(t * 40) * 0.25;
    at(2, -10, f, 1, 1, () => { V('M0 0Q-14 -30 6 -38Q20 -26 4 0Z', '#e6fbffcc', INK, 1.8); V('M4 0Q14 -28 32 -26Q32 -8 8 2Z', '#e6fbffaa', INK, 1.8); });
    V('M-10 -8Q12 -18 34 4Q42 16 44 32Q26 26 14 16Q0 12 -10 6Z', '#ffd35c', INK, 2.4); V('M6 -12Q2 0 6 14M18 -7Q12 4 17 18M29 0Q24 10 29 24', null, '#43274f', 5);
    V('M40 26L48 46L36 30Z', '#cfd8e2', INK, 2); E(-16, -4, 12, 11, '#ffd35c', INK, 2.4);
    E(-20, -5, 4.4, 5.6, '#fff', INK, 1.8); E(-22, -4, 2, 2.6, INK); V('M-27 -13l10 3', null, INK, 2.8); V('M-14 -14Q-16 -24 -24 -26M-9 -14Q-8 -26 -14 -30', null, INK, 2.2);
  },
  souffleur(t) {
    const p = Math.sin(t * 1.8), h = 34 + p * 9;
    V('M-34 0V-12M34 0V-12', null, INK, 12); V('M-34 0V-12M34 0V-12', null, '#a86a3f', 7);
    R(-46, -24, 92, 15, 7, '#b9743f', INK, 3);
    for (let i = 0; i < 4; i++) { const y = -24 - h * (i + 1) / 4; const w = 40 - (i % 2) * 7; g.beginPath(); g.moveTo(-w, y + h / 4); g.quadraticCurveTo(-w - 9, y + h / 8, -w, y); g.lineTo(w, y); g.quadraticCurveTo(w + 9, y + h / 8, w, y + h / 4); g.closePath(); paint(i % 2 ? '#5c3a78' : '#6f4892', INK, 2.4); }
    at(0, -24 - h, 0, 1, 1, () => {
      V('M-46 0Q-50 -30 -20 -38H20Q50 -30 46 0Z', '#cf8a4a', INK, 3); V('M22 -38Q50 -30 46 0H26Q36 -18 22 -38Z', '#99582f');
      E(-14, -20, 8, 9, '#fff4d9', INK, 2.6); E(14, -20, 8, 9, '#fff4d9', INK, 2.6); E(-16, -18, 3.4, 4.4, INK); E(12, -18, 3.4, 4.4, INK); V('M-26 -34l16 5M26 -34l-16 5', null, INK, 4);
      V('M-10 -8L-40 -12L-66 -4L-40 6L-10 4Z', '#d8dfe0', INK, 3); E(-66, -4, 4, 8, '#3a2436', INK, 2.4);
      V('M-6 -38Q0 -56 14 -50M6 -38Q14 -48 24 -44', null, INK, 5);
    });
    if (p < 0) V('M-76 -62q-12 -4 -20 2M-76 -54q-14 0 -24 8', null, '#ffffffaa', 3);
  },
  statue(t) {
    const b = Math.sin(t * 1.4) * 1;
    V('M-26 0L-22 -14H22L26 0Z', '#b9ccd2', INK, 2.6); g.translate(0, b);
    V('M-20 -14L-24 -46L-10 -58L12 -57L24 -44L20 -14Z', '#eef6f5', INK, 2.6); V('M12 -57L24 -44L20 -14H6L14 -36Z', '#b4c9d3');
    V('M-24 -44L-38 -30L-36 -12L-27 -14L-26 -28M24 -44L38 -28L34 -10L26 -14L27 -28', '#dbe8ea', INK, 2.6);
    V('M-13 -58L-15 -76L-2 -88L13 -78L14 -58Z', '#f8fcfa', INK, 2.6); V('M-2 -88L13 -78L14 -58H4L7 -74Z', '#c3d6dc');
    R(-9, -72, 6, 4, 1, '#2aa8a4'); R(3, -72, 6, 4, 1, '#2aa8a4'); V('M-6 -62h9', null, INK, 2.4); V('M-14 -40l8 6l-3 9M8 -30l6 -4', null, '#8fa9b5', 2);
  },
  meduse(t) {
    g.translate(0, -34 + Math.sin(t * 2) * 5);
    for (let i = -3; i <= 3; i++) { const o = Math.sin(t * 3 + i) * 4; g.beginPath(); g.moveTo(i * 8, -6); g.quadraticCurveTo(i * 9 + o, 12, i * 8 - o, 24 + (i % 2) * 5); paint(null, INK, 4.4); paint(null, i % 2 ? '#ff9fc4' : '#ffe08f', 2.4); E(i * 8 - o, 26 + (i % 2) * 5, 3.4, 4.4, '#ffe98f', INK, 1.6); }
    V('M-32 -4Q-34 -42 0 -44Q34 -42 32 -4Q24 -12 16 -4Q8 -12 0 -4Q-8 -12 -16 -4Q-24 -12 -32 -4Z', '#ff8fb8dd', INK, 2.6); V('M12 -42Q34 -36 32 -4Q26 -10 20 -7Q26 -26 12 -42Z', '#cf5b97'); V('M-22 -18Q-20 -32 -9 -37', null, '#ffe1ee', 4);
    eyes(-2, -20, 8, 3, INK, blinkAt(t)); V('M-5 -12q3 3 6 0', null, INK, 2); V('M0 -44V-54', null, INK, 3); E(0, -57, 4, 4, '#ffe98f', INK, 2);
  },
  dame(t) {
    g.translate(0, -6 + Math.sin(t * 1.6) * 4);
    for (let i = 0; i < 5; i++) { const a = t * 0.7 + i * TAU / 5; at(Math.cos(a) * 58, -62 + Math.sin(a) * 20, Math.sin(a) * 0.5, 1, 1, () => { R(-9, -6, 18, 12, 1.5, '#fff8e6', INK, 1.8); V('M-9 -5l9 6l9 -6', null, INK, 1.5); }); }
    V('M-22 -72Q-34 -34 -46 2Q-32 -6 -24 4Q-12 -6 0 4Q12 -6 24 4Q32 -6 46 2Q34 -34 22 -72Z', '#d5f1ef', INK, 3); V('M10 -76Q34 -34 46 2Q32 -6 24 4Q18 -2 12 -1Q22 -36 10 -76Z', '#8fc6cf');
    V('M-14 -60Q-22 -30 -28 -8M0 -58V-6', null, '#a6d5da', 2.4); V('M-20 -62Q-36 -48 -24 -36M20 -62Q36 -48 24 -36', null, INK, 9); V('M-20 -62Q-36 -48 -24 -36M20 -62Q36 -48 24 -36', null, '#d5f1ef', 5);
    V('M-24 -82Q-26 -120 0 -120Q26 -120 24 -82Q30 -60 20 -54Q0 -66 -20 -54Q-30 -60 -24 -82Z', '#3f7f92', INK, 3); E(0, -88, 15, 17, '#f0fbf8', INK, 2.4);
    V('M-10 -88q4 4 8 0M2 -88q4 4 8 0', null, INK, 2.6); V('M-6 -82l-1 9M7 -82l1 7', null, '#4fb6c8', 2.6); V('M-3 -77q3 -2 6 0', null, INK, 2);
    V('M-15 -98Q0 -112 15 -98', null, '#e8b45c', 3.4); R(-4, -112, 8, 8, 1, '#ff6a55', INK, 1.8);
  },
  pli(t) {
    g.translate(0, -36 + Math.sin(t * 3.4) * 5); const f = Math.sin(t * 7) * 9;
    V(`M4 -4L36 ${-30 + f}L22 6Z`, '#e0d2b8', INK, 2.4); V('M-34 -8L-14 -16L26 0L42 -10L28 14L-6 14Z', '#fff8e6', INK, 2.4); V('M-6 14L26 0L42 -10L28 14Z', '#d6c3a6');
    V(`M-4 -8L4 ${-44 + f}L22 0Z`, '#fffdf5', INK, 2.4); V('M-34 -8L-46 -2L-24 -2Z', '#ff6a55', INK, 2); E(-24, -9, 2.4, 3, INK); V('M-29 -16l8 3', null, INK, 2.4); V('M-8 6h16M0 1h12', null, '#9aa3b5', 1.6);
  },
  cire(t) {
    const b = Math.sin(t * 1.7) * 1.4;
    V('M-34 2Q-40 -6 -28 -8Q-34 -40 -24 -58Q0 -76 24 -58Q34 -40 28 -8Q42 -4 34 3Q0 8 -34 2Z', '#d2304a', INK, 2.8); V('M14 -66Q36 -52 28 -8Q42 -4 34 3Q22 6 10 6Q28 -30 14 -66Z', '#8e1e3e');
    V('M-20 -40Q-18 -54 -8 -60', null, '#ff8d92', 5); E(0, -26, 16, 15, '#e64f60', INK, 2.4); V('M-9 -32h18v12h-18zM-9 -32l9 7l9 -7', null, '#8e1e3e', 2.6);
    V(`M-26 -44Q-46 -36 -42 ${-14 + b}Q-34 ${-10 + b} -32 -24M26 -44Q46 -36 42 ${-14 - b}Q34 ${-10 - b} 32 -24`, '#d2304a', INK, 2.8);
    V('M-14 -54l9 3l-1 5h-8zM14 -54l-9 3l1 5h8z', '#ffe7a0', INK, 2); V(`M-3 -70Q-6 -80 0 ${-86 - b}Q7 -80 3 -70Z`, '#ffb340', INK, 2);
  },
  rebut(t, w, o) {
    const b = Math.sin(t * 1.5) * 3, rage = o && o.rage;
    for (let i = 0; i < 9; i++) { const a = t * (rage ? 1.6 : 0.6) + i * 0.7; at(Math.cos(a) * (74 + i % 3 * 9), -70 + Math.sin(a * 1.3) * 52, a, 1, 1, () => { R(-8, -5, 16, 11, 1, i % 3 ? '#fff4dc' : '#ffb7a6', INK, 1.6); }); }
    g.translate(0, b * 0.4);
    V('M-70 2Q-84 -30 -60 -48Q-70 -92 -34 -104Q-20 -138 12 -126Q48 -132 52 -98Q82 -78 64 -44Q86 -20 70 2Q0 12 -70 2Z', rage ? '#54255c' : '#3e3163', INK, 3.4);
    V('M30 -124Q50 -118 52 -98Q82 -78 64 -44Q86 -20 70 2Q50 7 30 7Q58 -40 30 -124Z', '#291c45');
    const L = [[-44, -18, -0.3], [-14, -8, 0.15], [24, -14, -0.12], [50, -26, 0.35], [-50, -52, 0.25], [42, -62, -0.3], [-28, -96, -0.35], [28, -106, 0.3], [2, -34, 0.05]];
    L.forEach(([x, y, r], i) => at(x, y + Math.sin(t * 2 + i) * 1.5, r, 1, 1, () => { R(-15, -10, 30, 20, 2, ['#fff4dc', '#f1dcc0', '#cfe9e4'][i % 3], INK, 2); V('M-15 -9l15 10l15 -10', null, '#8a7590', 1.8); if (i % 2) E(0, 1, 3.6, 3.6, '#e03e52'); }));
    V('M-34 -78L-6 -70L-10 -58Q-26 -56 -34 -78ZM36 -80L8 -71L12 -59Q28 -57 36 -80Z', rage ? '#ff5470' : '#8ff5e4', INK, 2.6); E(-18, -67, 3, 4, INK); E(20, -68, 3, 4, INK);
    V(`M-26 -46Q0 ${-34 + b} 28 -46L20 -38L12 -44L3 -35L-6 -43L-14 -36Z`, '#170d26', INK, 2.6);
  },
};
const NPC_LOOK = {
  oriel: { coat: '#2b8a88', shade: '#1b6468', skin: '#8f5b42', hair: '#e9e2ee', bun: 1, glass: 1, hat: 'facteur', o: 1 },
  nestor: { coat: '#24506b', shade: '#173a52', skin: '#e6b08c', beard: '#f1ece2', hat: 'marin', o: 2 },
  basile: { coat: '#6aa84f', shade: '#447a3a', skin: '#e0a37c', beard: '#c4683a', hat: 'paille', o: 3 },
  mirabelle: { coat: '#f0b44c', shade: '#c4843a', skin: '#74462f', hair: '#2a1b38', bun: 1, apron: '#fff4dc', o: 4 },
  octave: { coat: '#6c5394', shade: '#4b3872', skin: '#f0c9a6', hair: '#cfc6d8', glass: 1, o: 5 },
  colombe: { coat: '#dfeceb', shade: '#a5c3c8', skin: '#b3775a', hat: 'capuche', o: 6 },
  gamin: { coat: '#ff8f6b', shade: '#cc5d4b', skin: '#d99b72', hair: '#8b4a2b', o: 7 },
  gardienne: { coat: '#43274f', shade: '#2c1838', skin: '#c98a62', hair: '#f3efe6', hat: 'capuche', o: 8 },
};
function sprite(ctx, id, x, y, s, t, o = {}) {
  g = ctx; g.save(); g.translate(x, y); g.scale(o.flip ? -s : s, s);
  if (o.a != null) g.globalAlpha *= o.a;
  if (NPC_LOOK[id]) Sprites.person(t, NPC_LOOK[id]); else Sprites[id](t, o.walk || 0, o);
  g.restore();
}
function shadow(ctx, x, y, r) { g = ctx; E(x, y, r, r * 0.32, '#1b0f2a44'); }

// ——— Décor ———
const Deco = {
  arbre(c, t, i) { const w = Math.sin(t * 1.1 + i) * 1.5; V('M-5 0Q-3 -20 -6 -34H6Q3 -18 6 0Z', '#8a5a44', INK, 2.4); at(w, 0, 0, 1, 1, () => { V('M-30 -42Q-38 -62 -20 -70Q-14 -92 6 -86Q28 -88 28 -66Q40 -50 24 -38Q0 -28 -30 -42Z', c[0], INK, 2.6); V('M12 -86Q28 -84 28 -66Q40 -50 24 -38Q14 -34 4 -34Q28 -52 12 -86Z', c[1]); V('M-22 -56Q-18 -66 -9 -70', null, c[2], 4); }); },
  sapin(c, t, i) { const w = Math.sin(t * 1.1 + i); V('M0 0V-18', null, INK, 9); V('M0 0V-18', null, '#7a4c42', 5); at(w, 0, 0, 1, 1, () => { V('M-24 -14Q0 -4 24 -14Q12 -34 8 -40Q16 -40 18 -42Q8 -60 0 -82Q-8 -60 -18 -42Q-16 -40 -8 -40Q-12 -34 -24 -14Z', c[0], INK, 2.6); V('M0 -82Q8 -60 18 -42Q16 -40 8 -40Q12 -34 24 -14Q14 -10 4 -9Q10 -40 0 -82Z', c[1]); }); },
  rocher(c) { V('M-22 2Q-26 -18 -10 -26Q8 -32 20 -16Q28 0 20 3Q0 7 -22 2Z', '#a9b3bd', INK, 2.4); V('M6 -27Q14 -24 20 -16Q28 0 20 3Q14 5 6 5Q18 -10 6 -27Z', '#77828f'); V('M-14 -14Q-10 -20 -4 -22', null, '#dfe7ea', 3); },
  sel(c, t) { V('M-18 3L-22 -20L-12 -34L-4 -18L4 -48L16 -30L20 2Q0 7 -18 3Z', '#f4fbfa', INK, 2.4); V('M4 -48L16 -30L20 2Q12 5 6 5L10 -20Z', '#a9cdd8'); V('M-14 -20l3 -7', null, '#fff', 3); },
  maison(c) { R(-40, -48, 80, 50, 3, '#fff0d4', INK, 2.8); R(14, -46, 25, 47, 2, '#e4c6a8'); V('M-50 -44L-30 -84H30L50 -44Z', c[3], INK, 2.8); V('M10 -84H30L50 -44H22Z', c[4]); V('M-42 -56H40M-36 -69H36', null, '#00000022', 2); R(18, -98, 12, 22, 2, '#a5685a', INK, 2.4); V('M-12 2V-26Q-12 -34 -3 -34Q6 -34 6 -26V2Z', '#7a4636', INK, 2.4); E(2, -14, 1.6, 1.6, '#ffd35c'); R(-33, -32, 14, 14, 2, '#8fe0e0', INK, 2.2); V('M-26 -32v14M-33 -25h14', null, INK, 1.6); R(15, -32, 14, 14, 2, '#ffe08a', INK, 2.2); },
  poste(c) { R(-56, -58, 112, 60, 3, '#fff0d4', INK, 3); R(26, -56, 29, 57, 2, '#e4c6a8'); V('M-66 -54L-46 -100H46L66 -54Z', '#2b8a88', INK, 3); V('M22 -100H46L66 -54H36Z', '#1b6468'); R(-28, -92, 56, 28, 4, '#fff4d9', INK, 2.6); V('M-28 -90l28 17l28 -17', null, '#ff6a55', 3.4); V('M-14 2V-30Q-14 -38 0 -38Q14 -38 14 -30V2Z', '#ff6a55', INK, 2.6); R(-46, -36, 20, 16, 2, '#8fe0e0', INK, 2.4); R(26, -36, 20, 16, 2, '#ffe08a', INK, 2.4); },
  phare(c, t) { V('M-40 4L-28 -190H28L40 4Q0 14 -40 4Z', '#fff4e2', INK, 3.4); V('M-36 -50L-33 -96H33L36 -50Q0 -42 -36 -50ZM-31 -138L-28 -180H28L31 -138Q0 -131 -31 -138Z', '#ff6a55'); V('M12 -190H28L40 4Q28 9 16 9Q24 -80 12 -190Z', '#7b3b5a44'); R(-38, -200, 76, 12, 4, '#43274f', INK, 3); R(-22, -234, 44, 35, 3, c.lit ? '#ffe98f' : '#56747c', INK, 3); V('M-30 -232Q0 -272 30 -232Z', '#1f6f73', INK, 3); V('M-13 6V-22Q-13 -34 0 -34Q13 -34 13 -22V8Z', '#7a4636', INK, 3); },
  boite(c, t) { V('M0 2V-20', null, INK, 8); V('M0 2V-20', null, '#8a5a44', 4); R(-14, -46, 28, 27, 9, '#ff6a55', INK, 2.6); R(3, -44, 10, 23, 6, '#cf4040'); R(-9, -38, 16, 4, 2, INK); V('M14 -36h7v-10h-5', null, INK, 2.6); const p = 0.5 + Math.sin(t * 3) * 0.5; E(0, -58 - p * 3, 3, 3, '#fff4d9', INK, 1.6); },
  coffre(c, t, i, o) { R(-17, -20, 34, 21, 3, '#a8693e', INK, 2.6); V('M-9 -20V1M9 -20V1', null, '#e8b45c', 3.4); if (o) { V('M-19 -20L-15 -36H15L19 -20Z', '#5e3a35', INK, 2.6); } else { V('M-18 -18Q-18 -33 0 -33Q18 -33 18 -18Z', '#c4834f', INK, 2.6); V('M-9 -31V-18M9 -31V-18', null, '#e8b45c', 3.4); R(-4, -22, 8, 9, 2, '#ffd35c', INK, 2); } },
  fleur(c, t) { const b = Math.sin(t * 2.5) * 2; V('M0 0Q-3 -10 0 -18', null, '#4b8f6a', 3.4); at(0, -22 + b * 0.3, b * 0.05, 1, 1, () => { for (let i = 0; i < 5; i++) at(0, 0, i * TAU / 5, 1, 1, () => E(0, -7, 4.6, 7, '#7f55d6', INK, 1.8)); E(0, 0, 4, 4, '#ffe08a', INK, 1.8); }); E(0, -22, 18, 18, '#d8c2ff33'); },
  cloche(c, t, i, o) { const s = [0.7, 1, 1.35][o.size], r = o.ring > 0 ? Math.sin(t * 22) * 0.25 * o.ring : 0; at(0, 0, 0, s, s, () => { V('M-22 2V-58H22V2', null, INK, 8); V('M-22 2V-58H22V2', null, '#9c6748', 4); at(0, -54, r, 1, 1, () => { V('M-15 38Q-12 30 -11 18Q-10 4 0 3Q10 4 11 18Q12 30 15 38Q0 43 -15 38Z', o.on ? '#ffd35c' : '#d08a45', INK, 2.6); V('M4 4Q10 6 11 18Q12 30 15 38L6 40Q9 20 4 4Z', '#9a5a34'); E(0, 42, 4, 4, INK); }); }); },
  bateau(c, t) { g.translate(0, Math.sin(t * 1.6) * 3); V('M0 -14V-104', null, INK, 7); V('M0 -14V-104', null, '#b9774c', 3.6); V('M5 -100Q52 -76 48 -26L5 -22Z', '#fff4dc', INK, 2.8); V('M22 -90Q52 -72 48 -26L26 -24Q42 -60 22 -90Z', '#e6cba8'); R(16, -58, 20, 14, 2, null, '#ff6a55', 3); V('M16 -57l10 7l10 -7', null, '#ff6a55', 3); V('M-5 -90L-40 -28L-5 -24Z', '#ffd9a8', INK, 2.8); V('M0 -104l18 6l-18 6z', '#ff6a55', INK, 2); V('M-58 -20H60Q54 10 34 12H-32Q-52 8 -58 -20Z', '#ff6a55', INK, 3); V('M-54 -4H57Q50 10 34 12H-32Q-48 9 -54 -4Z', '#1f6f73', INK, 2); },
  brume(c, t) { for (let i = 0; i < 9; i++) { const a = i * 0.7; E(Math.cos(a + t * 0.5) * 30 + (i - 4) * 5, -24 + Math.sin(a * 2 + t * 0.8) * 24, 34 - i, 24 - i, i % 2 ? '#e8f2ee99' : '#cfdce488'); } },
};
function deco(ctx, k, x, y, s, t, c, i = 0, o) { g = ctx; g.save(); g.translate(x, y); g.scale(s, s); Deco[k](c, t, i, o); g.restore(); }

// Ciel et mer de l'écran-titre et des combats
const SCENES = {
  titre:   { sky: ['#ff9a76', '#ffd9a0'], far: '#d9717f', sea: ['#2f9a98', '#125660'], ground: '#f6d9a4', g2: '#d9a878' },
  ourlet:  { sky: ['#6fd0d8', '#fff0c4'], far: '#58a8a8', sea: ['#3fb0ac', '#1f7f86'], ground: '#a4d06c', g2: '#6ba653' },
  landes:  { sky: ['#8a74c9', '#ffc3b8'], far: '#7460a8', sea: ['#6a7fc0', '#3d5594'], ground: '#c89ad6', g2: '#9168b4' },
  salines: { sky: ['#8fd4ea', '#fdf6ee'], far: '#a9cfdd', sea: ['#6fc6d2', '#3a93a8'], ground: '#f7efe2', g2: '#cfd6da' },
  phare:   { sky: ['#4a2d63', '#f0686a'], far: '#5b3566', sea: ['#5a3f78', '#2f2350'], ground: '#a8788e', g2: '#74506f' },
};
function scene(ctx, id, W, H, hor, t) {
  const c = SCENES[id]; g = ctx;
  let q = g.createLinearGradient(0, 0, 0, hor); q.addColorStop(0, c.sky[0]); q.addColorStop(1, c.sky[1]); g.fillStyle = q; g.fillRect(0, 0, W, hor + 1);
  const sx = W * 0.7, r = Math.min(W, H) * 0.13; E(sx, hor - r * 0.8, r, r, '#fff6d8'); E(sx, hor - r * 0.8, r * 1.5, r * 1.5, '#fff6d822');
  for (let i = 0; i < 5; i++) { const x = ((i * 0.27 * W + t * (5 + i * 2)) % (W + 300)) - 150, y = hor * (0.16 + (i * 0.37 % 0.5)); E(x, y, 80, 13, '#ffffff66'); E(x + 22, y - 11, 42, 14, '#ffffff66'); E(x - 24, y - 7, 34, 11, '#ffffff66'); }
  g.fillStyle = c.far; g.beginPath(); g.moveTo(0, hor + 2);
  for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, hor - Math.max(0, Math.sin(x * 0.006 + 1) * 40 + Math.sin(x * 0.017) * 18)); g.lineTo(W, hor + 2); g.fill();
  q = g.createLinearGradient(0, hor, 0, H); q.addColorStop(0, c.sea[0]); q.addColorStop(1, c.sea[1]); g.fillStyle = q; g.fillRect(0, hor, W, H - hor);
  for (let i = 0; i < 26; i++) { const d = i / 26, y = hor + 5 + d * d * (H - hor), x = (i * 197 + Math.sin(t * 0.6 + i) * 24) % W, w = 14 + d * 60; g.globalAlpha = 0.25; E(x, y, w, 1.4 + d * 1.6, Math.abs(x - sx) < r * 2 ? '#fff6d8' : '#d8fff6'); g.globalAlpha = 1; }
}
