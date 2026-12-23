// QUEENA ARIANSYAH — STOP BULLYING!  (toon-pov piece, 9:16, 60 s, Indonesian)
// 24 shots across 6 scenes: corridor morning, school yard with the bench, and the playground finale.
// Queena keeps the exact look of the reference: long straight black hair, big dark eyes, white short-sleeve
// school shirt with a red tie, red pleated skirt, black belt and a pink backpack (drawn as layers that follow her body).
const { scenes, split, core } = TOON;
const { paint, flat, line, glow, vgrad, text, rrect, rect, ellipse, circle, poly, curve, capsule, blob, mix, darken, lighten, rgba, RNG, noise1, clamp, lerp, EASE, DEG, LIGHT } = core;

// ---------------------------------------------------------------- splits (extra cuts inside spoken lines)
split('n1', 'anak', 2, 'n1b');            // "Setiap anak berhak dihargai..."
split('t1', 'begitu', 1, 't1b');          // reaction on Dimas
split('t1c', 'tambalan', 1, 't1c_b');     // Dimas alone, crying
split('n2', 'menggunakan', 1, 'n2b');     // Queena sees him
split('n2', 'menyakiti', 1, 'n2c');       // close-up, worried -> determined
split('q0', 'menolongnya', 1, 'q0b');     // she walks to him
split('q1', 'Kita', 1, 'q1b');            // "Kita semua berbeda."
split('q1', 'Tidak', 1, 'q1c');           // "Tidak ada yang berhak merendahkan orang lain!"
split('q1', 'orang', 1, 'q1d');           // the two teasers look down, ashamed
split('q2', 'Ayo', 1, 'q2b');             // "Ayo, kita berteman!"
split('t3', 'akan', 1, 't3b');            // Dimas and Queena smile
split('q3', 'Jadilah', 1, 'q3b');         // final group shot + message card

// ---------------------------------------------------------------- cast
const SKINS = { q: '#f3c6a2', d: '#dba57b', k: '#f0c09c', o: '#e8b58e' };
const BASE = {
  queena: { name: 'queena', seed: 'queena', fem: true, height: 150, headScale: 1.24, body: 'slim', skin: SKINS.q, eyes: '#2f1d15', hair: 'long', hairColor: '#1c1516', outfit: 'blouse', colors: { shirt: '#f8f6fd', skirt: '#b3202a', skirtHem: -44, pleats: true, sleeves: 'short', collar: '#ffffff', pants: '#f3c6a2', shoes: 'sneakers', shoeColor: '#f4f1ec' }, blush: 0.38, nose: 'button', jaw: 'soft', brows: 0.95 },
  dimas: { name: 'dimas', seed: 'dimas', height: 138, headScale: 1.25, body: 'slim', skin: SKINS.d, eyes: '#2a1b13', hair: 'messy', hairColor: '#2b201c', outfit: 'tee', colors: { shirt: '#9cc6d6', pants: '#56617a', collar: '#86b4c6', shoes: 'sneakers', shoeColor: '#b89f7a' }, blush: 0.25, nose: 'button', jaw: 'soft', brows: 1.05 },
  kira: { name: 'kira', seed: 'kira', fem: true, height: 146, headScale: 1.22, body: 'slim', skin: SKINS.k, eyes: '#3a2418', hair: 'bun', hairColor: '#3a251d', outfit: 'blouse', colors: { shirt: '#ffa3b6', skirt: '#7a5cbf', skirtHem: -44, pleats: true, sleeves: 'short', pants: '#f0c09c', shoes: 'sneakers', shoeColor: '#ffffff' }, blush: 0.3, nose: 'button', jaw: 'soft' },
  doni: { name: 'doni', seed: 'doni', height: 148, headScale: 1.18, body: 'average', skin: SKINS.o, eyes: '#2a1b13', hair: 'short', hairColor: '#241915', outfit: 'tee', colors: { shirt: '#ffb347', pants: '#3f5b8c', collar: '#f09a2e', shoes: 'sneakers', shoeColor: '#f2efe9' }, blush: 0.2, nose: 'round', jaw: 'soft' },
};
const Q = (x, o = {}) => S_char('queena', x, o);
const D = (x, o = {}) => S_char('dimas', x, o);
const K = (x, o = {}) => S_char('kira', x, o);
const N = (x, o = {}) => S_char('doni', x, o);
// helper that just merges the base look; the actual S.char call happens in the scenes
function S_char(who, x, o = {}) { return { ...BASE[who], x, ...o, _who: who }; }
function actorShadow(S, A, o = {}) { // soft contact shadow on the ground
  S.layer(A.depth - 0.003, (c, t) => {
    const F = A.frame(t);
    c.save(); c.globalAlpha = o.a ?? 0.2; c.fillStyle = o.col || '#25331f';
    c.beginPath(); c.ellipse(A.x + F.mx, A.y + 1.5, (o.w ?? 28) * (A.scale || 1), (o.h ?? 6.5) * (A.scale || 1), 0, 0, Math.PI * 2); c.fill(); c.restore();
  });
}
function addQueena(S, o) { const a = S.char(o); actorShadow(S, a, { w: 30 }); queenaBack(S, a); queenaFront(S, a); return a; }
function addDimas(S, o) { const a = S.char(o); actorShadow(S, a, { w: 27 }); dimasExtras(S, a); return a; }
function addKira(S, o) { const a = S.char(o); actorShadow(S, a, { w: 26 }); return a; }
function addDoni(S, o) { const a = S.char(o); actorShadow(S, a, { w: 27 }); return a; }

// ---------------------------------------------------------------- torso mapping (same maths as the character kit) + Queena outfit layers
function torsoX(F, x0, y) {
  const B = F.B, hs = B.hs, k = clamp((y - B.shY) / Math.max(1, B.hipY - B.shY));
  const halfw = lerp(B.sw + 1.6 * hs, B.hw, k), depth = lerp(B.sw * 0.5, B.hw * 0.62, k);
  const c = Math.cos(F.phi), sn = Math.sin(F.phi), u = clamp(x0 / Math.max(1, halfw), -1, 1);
  return x0 * c + sn * depth * Math.sqrt(Math.max(0, 1 - u * u));
}
function actorSpace(c, A, F) {
  c.translate(A.x + F.mx + F.sway * 0.5 + F.tremble * 0.6, A.y + F.my);
  if (A.rot) c.rotate(A.rot * DEG);
  c.scale(A.scale * (F.mirror ? -1 : 1), A.scale);
}
function queenaBack(S, q) { // the pink backpack peeking out behind her shoulders and hips
  S.layer(q.depth - 0.002, (c, t) => {
    const F = q.frame(t), B = F.B, hs = B.hs;
    c.save(); actorSpace(c, q, F);
    const xo = -Math.sin(F.phi) * B.sw * 0.8, hw = Math.max(B.sw + 9.5 * hs, B.hw + 12 * hs), y0 = B.shY - 5.5 * hs, y1 = B.hipY + 18 * hs;
    c.save(); c.strokeStyle = '#d9678f'; c.lineWidth = 3.2 * hs; c.lineCap = 'round'; c.beginPath(); c.ellipse(xo, y0 + 2 * hs, 9 * hs, 7 * hs, 0, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); c.restore();
    paint(c, rrect(xo - hw, y0, hw * 2, y1 - y0, 11 * hs), { fill: '#f48cb2', ink: 0.95, inkColor: '#7c2f4a', shade: 0.38, soft: 0, rim: LIGHT.rimAmt * 0.5 });
    line(c, [[xo - hw + 3.2 * hs, y0 + 22 * hs], [xo - hw + 3.2 * hs, y1 - 8 * hs]], { width: 0.9 * hs, color: 'rgba(150,60,95,0.5)' });
    line(c, [[xo + hw - 3.2 * hs, y0 + 22 * hs], [xo + hw - 3.2 * hs, y1 - 8 * hs]], { width: 0.9 * hs, color: 'rgba(150,60,95,0.5)' });
    line(c, [[xo - hw * 0.7, y0 + 9 * hs], [xo, y0 + 6.5 * hs], [xo + hw * 0.7, y0 + 9 * hs]], { width: 1.1 * hs, color: '#c24f7a' });
    c.restore();
  });
}
function queenaFront(S, q) { // pink straps, red tie, black belt + buckle, pocket badge — drawn over the white shirt each frame
  S.layer(q.depth + 0.001, (c, t) => {
    const F = q.frame(t), B = F.B, hs = B.hs, cf = Math.max(0.28, Math.cos(F.phi));
    c.save(); actorSpace(c, q, F);
    const TX = (x0, y) => torsoX(F, x0, y);
    // straps
    for (const s of [-1, 1]) {
      const pts = [];
      for (let i = 0; i <= 6; i++) { const u = i / 6, y = lerp(B.shY + 0.8 * hs, B.waistY - 1.2 * hs, u), x0 = s * lerp(B.sw * 0.56, B.ww * 0.62, u); pts.push([TX(x0, y), y]); }
      const path = () => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); };
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      path(); c.lineWidth = 5.7 * hs; c.strokeStyle = '#7c2f4a'; c.stroke();
      path(); c.lineWidth = 4.2 * hs; c.strokeStyle = '#f086ac'; c.stroke();
      c.restore();
      const by = lerp(B.shY, B.waistY, 0.76), bx = TX(s * lerp(B.sw * 0.56, B.ww * 0.62, 0.76), by), bw = 6.4 * hs * cf, bh = 3.2 * hs;
      paint(c, rrect(bx - bw / 2, by - bh / 2, bw, bh, 1.1 * hs), { fill: '#2e2c34', ink: 0.7, inkColor: '#151318', shade: 0.3, soft: 0 });
    }
    // tie blade + knot
    const yK = B.shY + 1.2 * hs, yE = B.waistY - 2.4 * hs;
    const bladePts = [[TX(-1.9 * hs, yK + 3.4 * hs), yK + 3.4 * hs], [TX(1.9 * hs, yK + 3.4 * hs), yK + 3.4 * hs], [TX(5.1 * hs, yE - 6.5 * hs), yE - 6.5 * hs], [TX(0, yE), yE], [TX(-5.1 * hs, yE - 6.5 * hs), yE - 6.5 * hs]];
    paint(c, curve(bladePts, true, 0.25), { fill: '#b6202d', ink: 1.0, inkColor: '#4a0d12', shade: 0.36, soft: 0, rim: LIGHT.rimAmt * 0.45 });
    line(c, [[TX(0, yK + 5.6 * hs), yK + 5.6 * hs], [TX(0, yE - 7.5 * hs), yE - 7.5 * hs]], { width: 0.9 * hs, color: 'rgba(255,185,185,0.32)', smooth: false });
    const knot = poly([[TX(-3.4 * hs, yK), yK], [TX(3.4 * hs, yK), yK], [TX(2.6 * hs, yK + 4.4 * hs), yK + 4.4 * hs], [TX(-2.6 * hs, yK + 4.4 * hs), yK + 4.4 * hs]], true);
    paint(c, knot, { fill: '#c92734', ink: 1.0, inkColor: '#4a0d12', shade: 0.42, soft: 0 });
    // chest pocket + school badge (her left = screen right when facing us)
    const py = B.shY + 18.5 * hs, px = TX(11 * hs, py), pw = Math.max(2, 10.5 * hs * cf), ph = 12 * hs;
    paint(c, rrect(px - pw / 2, py - ph / 2, pw, ph, 1.4 * hs), { fill: '#f1eef8', ink: 0.55, inkColor: '#8a7f9a', shade: 0.2, soft: 0 });
    const bw2 = Math.min(pw * 0.64, 7.4 * hs * cf), bh2 = 7.2 * hs, by2 = py + 0.8 * hs;
    if (bw2 > 1.6) {
      paint(c, poly([[px - bw2 / 2, by2 - bh2 / 2], [px + bw2 / 2, by2 - bh2 / 2], [px + bw2 / 2, by2 + bh2 * 0.12], [px, by2 + bh2 / 2], [px - bw2 / 2, by2 + bh2 * 0.12]], true), { fill: '#a51c28', ink: 0.6, inkColor: '#4a0d12', shade: 0.3, soft: 0 });
      c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.moveTo(px, by2 - bh2 * 0.26); c.lineTo(px + bw2 * 0.2, by2 + bh2 * 0.18); c.lineTo(px - bw2 * 0.2, by2 + bh2 * 0.18); c.closePath(); c.fill();
    }
    // the shirt is tucked in: red pleated skirt top drawn over the shirt hem down to the hip
    const yS0 = B.waistY + 0.2 * hs, yS1 = B.hipY + 9.5 * hs;
    const halfT = (y) => { const k = clamp((y - B.shY) / Math.max(1, B.hipY - B.shY)); return lerp(B.ww + 2.2 * hs, B.hw + 3.2 * hs, k); };
    const sp = [];
    for (let i = 0; i <= 6; i++) { const y = lerp(yS0, yS1, i / 6); sp.push([TX(-halfT(y), y), y]); }
    for (let i = 6; i >= 0; i--) { const y = lerp(yS0, yS1, i / 6); sp.push([TX(halfT(y), y), y]); }
    paint(c, curve(sp, true, 0.22), { fill: '#b3202a', ink: 1.0, inkColor: '#4a0d12', shade: 0.36, soft: 0 });
    for (const f of [-0.74, -0.42, -0.1, 0.22, 0.54, 0.84]) line(c, [[TX(f * halfT(yS0), yS0 + 1.6 * hs), yS0 + 1.6 * hs], [TX(f * halfT(yS1) * 1.05, yS1 - 3.5 * hs), yS1 - 3.5 * hs]], { width: 0.7 * hs, color: 'rgba(86,12,18,0.45)', smooth: false });
    // black belt + silver buckle
    const yb = B.waistY - 1.5 * hs, bh = 4.8 * hs, band = [];
    for (let i = 0; i <= 8; i++) { const x0 = lerp(-B.ww * 1.03, B.ww * 1.03, i / 8); band.push([TX(x0, yb), yb]); }
    for (let i = 8; i >= 0; i--) { const x0 = lerp(-B.ww * 1.03, B.ww * 1.03, i / 8); band.push([TX(x0, yb + bh), yb + bh]); }
    paint(c, poly(band, true), { fill: '#2d2b33', ink: 0.85, inkColor: '#121016', shade: 0.3, soft: 0 });
    const kx = TX(0, yb + bh / 2), ky = yb + bh / 2, kw = 7.4 * hs * cf, kh = 5.4 * hs;
    paint(c, rrect(kx - kw / 2, ky - kh / 2, kw, kh, 1.2 * hs), { fill: '#d8d8e2', ink: 0.8, inkColor: '#3a3a44', shade: 0.3, soft: 0, gloss: 0.5 });
    paint(c, rrect(kx - kw * 0.26, ky - kh * 0.2, kw * 0.52, kh * 0.4, 0.6 * hs), { fill: '#2d2b33', ink: 0.4, inkColor: '#121016', shade: 0.2, soft: 0 });
    c.restore();
  });
}
function dimasExtras(S, d) { // round glasses + a sewn patch on his old shirt (the thing they tease him about)
  S.layer(d.depth + 0.001, (c, t) => {
    const F = d.frame(t), B = F.B, hs = B.hs, cf = Math.max(0.3, Math.cos(F.phi));
    c.save(); actorSpace(c, d, F);
    const py = B.shY + 23 * hs, px = torsoX(F, 6 * hs, py), w = 8.5 * hs * cf, h = 8 * hs;
    paint(c, rrect(px - w / 2, py - h / 2, w, h, 1.2 * hs), { fill: '#f3d98a', ink: 0.65, inkColor: '#7a5c2a', shade: 0.25, soft: 0 });
    c.save(); c.strokeStyle = '#7a5c2a'; c.lineWidth = 0.7 * hs; c.setLineDash([1.6 * hs, 1.4 * hs]);
    c.beginPath(); c.moveTo(px - w / 2 + 1.2 * hs, py - h / 2 + 1.2 * hs); c.lineTo(px + w / 2 - 1.2 * hs, py - h / 2 + 1.2 * hs); c.stroke();
    c.beginPath(); c.moveTo(px - w / 2 + 1.2 * hs, py + h / 2 - 1.2 * hs); c.lineTo(px + w / 2 - 1.2 * hs, py + h / 2 - 1.2 * hs); c.stroke();
    c.restore(); c.restore();
  });
  S.layer(d.depth + 0.002, (c, t) => {
    const b = d.headBox(t), u = b.hf / 34.8, cx = b.cx, cy = b.eyeY;
    c.save(); c.lineWidth = 0.6 * u; c.strokeStyle = '#3a2a24'; c.fillStyle = 'rgba(255,255,255,0.14)';
    for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(cx + sx * 5.6 * u, cy + 0.6 * u, 3.9 * u, 3.6 * u, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.beginPath(); c.moveTo(cx - 1.7 * u, cy + 0.3 * u); c.quadraticCurveTo(cx, cy - 1.0 * u, cx + 1.7 * u, cy + 0.3 * u); c.stroke();
    c.beginPath(); c.moveTo(cx - 9.5 * u, cy + 0.2 * u); c.lineTo(cx - 12.2 * u, cy - 0.7 * u); c.moveTo(cx + 9.5 * u, cy + 0.2 * u); c.lineTo(cx + 12.2 * u, cy - 0.7 * u); c.stroke();
    c.restore();
  });
}

// ---------------------------------------------------------------- small helpers
function cutIn(S, color = '#fff4e0', a = 0.8, o = {}) { // soft dip-to-warm-light at both ends of a shot
  S.layer(9, (c, t) => {
    const k0 = o.fadeIn === false ? 1 : clamp(t / 0.28), k1 = o.fadeOut === false ? 1 : clamp((S.dur - t) / 0.24);
    const al = a * Math.max(1 - EASE.out(k0), 1 - EASE.out(k1));
    if (al > 0.004) { c.save(); c.globalAlpha = al; c.fillStyle = color; c.fillRect(0, 0, S.W, S.H); c.restore(); }
  }, { screen: true, post: true });
}
function heartPath(c, x, y, r) {
  c.beginPath(); c.moveTo(x, y + r * 1.05);
  c.bezierCurveTo(x - r * 1.65, y + r * 0.1, x - r * 1.05, y - r * 1.0, x, y - r * 0.3);
  c.bezierCurveTo(x + r * 1.05, y - r * 1.0, x + r * 1.65, y + r * 0.1, x, y + r * 1.05);
  c.closePath();
}
function drawHeart(c, x, y, r, col = '#ff5d7a', rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); heartPath(c, 0, 0, r);
  c.lineWidth = r * 0.34; c.strokeStyle = '#ffffff'; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = col; c.fill();
  c.fillStyle = 'rgba(255,255,255,0.55)'; c.beginPath(); c.ellipse(-r * 0.42, -r * 0.38, r * 0.2, r * 0.13, -0.6, 0, Math.PI * 2); c.fill();
  c.restore();
}
function floatHearts(S, o = {}) { // gentle hearts drifting up around a spot (joy)
  const N = o.n ?? 9, x = o.x ?? 0, y = o.y ?? -120, sp = o.spread ?? 70, col = o.color || '#ff6b8b';
  S.layer(o.depth ?? 1.06, (c, t) => {
    if (o.at != null && t < S.tt(o.at, 0)) return;
    const R = RNG('hearts', o.seed ?? 1);
    for (let i = 0; i < N; i++) {
      const px = x + R.r(-sp, sp), p0 = y + R.r(-30, 30), ph = R.r(0, 2.2), r = R.r(5, 9), spd = R.r(16, 28);
      const life = ((t + ph) % 2.4) / 2.4, yy = p0 - life * 90 + Math.sin(life * 9 + i) * 5, xx = px + Math.sin(life * 5 + i * 2) * 7;
      const al = Math.sin(life * Math.PI) * (o.amt ?? 0.95);
      if (al <= 0.02) continue;
      c.save(); c.globalAlpha *= al; drawHeart(c, xx, yy, r, i % 3 === 0 ? '#ffd166' : col, Math.sin(life * 6 + i) * 0.3); c.restore();
    }
  }, { post: o.post });
}

// ---------------------------------------------------------------- set pieces
function drawPlant(c, x, y, s, t, seed) {
  c.save(); c.translate(x, y); c.scale(s, s);
  paint(c, poly([[-13, 0], [13, 0], [10, -24], [-10, -24]], true), { fill: '#dc8258', ink: 0.85, inkColor: '#7a3a26', shade: 0.35, soft: 0 });
  paint(c, rrect(-14.5, -29, 29, 8, 2.5), { fill: '#e8936a', ink: 0.8, inkColor: '#7a3a26', shade: 0.3, soft: 0 });
  const leaves = [[-14, -46, -0.85, 15], [13, -48, 0.8, 16], [-5, -62, -0.35, 19], [6, -64, 0.35, 20], [0, -50, 0, 15], [-18, -36, -1.25, 12], [18, -37, 1.2, 12]];
  leaves.forEach(([lx, ly, rot, len], i) => {
    const sw = Math.sin(t * 1.4 + seed + i * 0.7) * 0.07;
    c.save(); c.translate(lx * 0.4, -26); c.rotate(rot + sw);
    paint(c, ellipse(0, -len * 0.62, len * 0.36, len * 0.74), { fill: i % 2 ? '#63b468' : '#7cc677', ink: 0.75, inkColor: '#2f6a3a', shade: 0.3, soft: 0 });
    line(c, [[0, -len * 0.2], [0, -len * 1.1]], { width: 0.9, color: 'rgba(38,96,52,0.6)', smooth: false });
    c.restore();
  });
  c.restore();
}
function treeCanopy(c, x, y, s, t, seed = 1) {
  const sway = Math.sin(t * 0.9 + seed) * 2.2;
  c.save(); c.translate(x, y);
  paint(c, curve([[-9, 4], [-15, 0], [-12, -26], [-16, -60], [-8, -120], [-7, -176], [7, -176], [8, -120], [16, -60], [12, -26], [15, 0], [9, 4], [0, 2]], true, 0.35), { fill: '#8a5a3a', ink: 1.0, inkColor: '#4f2f1c', shade: 0.4, soft: 0 });
  line(c, [[-2, -30], [3, -90], [-2, -150]], { width: 1.6, color: 'rgba(90,52,28,0.55)' });
  c.translate(sway, 0); c.scale(s, s);
  paint(c, blob(0, -248, 118, 62, seed, 14, 0.1), { fill: '#4f9f5b', ink: 1.0, inkColor: '#2b5a34', shade: 0.4, soft: 0 });
  paint(c, blob(-58, -266, 60, 40, seed + 3, 12, 0.12), { fill: '#66b866', ink: 0.9, inkColor: '#2b5a34', shade: 0.35, soft: 0 });
  paint(c, blob(46, -278, 64, 42, seed + 5, 12, 0.12), { fill: '#72c06c', ink: 0.9, inkColor: '#2b5a34', shade: 0.3, soft: 0 });
  paint(c, blob(2, -306, 68, 40, seed + 7, 12, 0.1), { fill: '#8ad27a', ink: 0.85, inkColor: '#2f6a3a', shade: 0.25, soft: 0, rim: LIGHT.rimAmt * 0.5 });
  paint(c, blob(-26, -318, 34, 18, seed + 9, 10, 0.12), { fill: '#a8e08c', ink: 0.6, inkColor: '#2f6a3a', shade: 0.15, soft: 0 });
  for (let i = 0; i < 5; i++) { const lx = -70 + i * 34, ly = -222 + (i % 2) * 8, a = Math.sin(t * 1.8 + i + seed) * 0.25; c.save(); c.translate(lx, ly); c.rotate(a); paint(c, ellipse(0, 0, 9, 4.2), { fill: i % 2 ? '#7cc677' : '#5fae64', ink: 0.55, inkColor: '#2b5a34', shade: 0.2, soft: 0 }); c.restore(); }
  c.restore();
}
function drawBench(c, x, y) {
  c.save(); c.translate(x, y);
  c.save(); c.globalAlpha = 0.22; c.fillStyle = '#3f6a34'; c.beginPath(); c.ellipse(0, 3, 54, 9, 0, 0, Math.PI * 2); c.fill(); c.restore();
  // back posts
  for (const sx of [-34, 34]) paint(c, rrect(sx - 3.4, -104, 6.8, 74, 2), { fill: '#a3673a', ink: 0.9, inkColor: '#4f2f1c', shade: 0.35, soft: 0 });
  // back slats
  for (const yy of [-100, -85, -70]) paint(c, rrect(-42, yy, 84, 10, 3.5), { fill: '#d09258', ink: 0.9, inkColor: '#4f2f1c', shade: 0.32, soft: 0 });
  line(c, [[-30, -92], [-6, -92.6], [18, -91.8], [32, -92]], { width: 1.1, color: 'rgba(120,72,36,0.5)' });
  line(c, [[-28, -77], [4, -77.8], [28, -76.6]], { width: 1.1, color: 'rgba(120,72,36,0.5)' });
  // front legs
  for (const sx of [-36, 36]) paint(c, rrect(sx - 3.6, -34, 7.2, 34, 2), { fill: '#8a5a34', ink: 0.9, inkColor: '#4f2f1c', shade: 0.35, soft: 0 });
  // seat
  paint(c, rrect(-46, -42, 92, 9, 3.2), { fill: '#d09258', ink: 1.0, inkColor: '#4f2f1c', shade: 0.32, soft: 0 });
  line(c, [[-36, -36.5], [-4, -36.8], [24, -36.2], [38, -36.6]], { width: 1.1, color: 'rgba(110,66,32,0.5)' });
  c.restore();
}
function extras(S, list, o = {}) { // background school friends (simple painted kids, not probed by the layout check)
  S.layer(o.depth ?? 0.9, (c, t) => { for (const k of list) extraKid(c, typeof k.x === 'function' ? k.x(t) : k.x, k.y ?? 4, k.s ?? 0.92, k, t); }, { blur: o.blur });
}
function extraKid(c, x, y, s, o, t) {
  const ph = o.ph || 0, bob = Math.sin(t * (o.speed || 2.4) + ph) * (o.bob ?? 1.2);
  const skin = o.skin || '#f1c29f', hair = o.hair || '#2b1d18', red = '#b3202a', shirt = '#f6f3fb', inkC = '#3a2220', face = o.face ?? 1;
  c.save(); c.translate(x, y + bob); c.scale(s * face, s);
  for (const sx of [-7, 7]) {
    paint(c, capsule(sx, -60, sx, -14, 4.6, 4.0), { fill: skin, ink: 0.8, inkColor: inkC, shade: 0.3, soft: 0 });
    paint(c, rrect(sx - 5.5, -19, 11, 8, 3), { fill: '#ffffff', ink: 0.55, inkColor: inkC, shade: 0.15, soft: 0 });
    paint(c, rrect(sx - 7, -12, 14, 8, 3.5), { fill: o.shoe || '#3b3b44', ink: 0.7, inkColor: inkC, shade: 0.3, soft: 0 });
  }
  if (o.skirt !== false) paint(c, curve([[-15, -92], [15, -92], [22, -52], [0, -49], [-22, -52]], true, 0.4), { fill: red, ink: 0.85, inkColor: inkC, shade: 0.3, soft: 0 });
  else paint(c, rrect(-15, -92, 30, 42, 5), { fill: o.pants || '#3f5b8c', ink: 0.85, inkColor: inkC, shade: 0.3, soft: 0 });
  const armUp = o.wave ? Math.sin(t * 6 + ph) * 5 : 0;
  if (o.wave) { paint(c, capsule(13, -131, 26, -156 + armUp, 4.4, 3.8), { fill: skin, ink: 0.8, inkColor: inkC, shade: 0.3, soft: 0 }); paint(c, circle(27, -160 + armUp, 5), { fill: skin, ink: 0.8, inkColor: inkC, shade: 0.25, soft: 0 }); }
  else { paint(c, capsule(13, -131, 17, -98, 4.4, 3.8), { fill: skin, ink: 0.8, inkColor: inkC, shade: 0.3, soft: 0 }); paint(c, circle(17, -96, 4.6), { fill: skin, ink: 0.75, inkColor: inkC, shade: 0.25, soft: 0 }); }
  paint(c, capsule(-13, -131, -17, -98, 4.4, 3.8), { fill: skin, ink: 0.8, inkColor: inkC, shade: 0.3, soft: 0 }); paint(c, circle(-17, -96, 4.6), { fill: skin, ink: 0.75, inkColor: inkC, shade: 0.25, soft: 0 });
  paint(c, curve([[-14, -134], [14, -134], [17, -126], [15, -90], [-15, -90], [-17, -126]], true, 0.4), { fill: shirt, ink: 0.9, inkColor: inkC, shade: 0.3, soft: 0 });
  paint(c, ellipse(15, -128, 6.6, 7.2), { fill: shirt, ink: 0.8, inkColor: inkC, shade: 0.25, soft: 0 });
  paint(c, ellipse(-15, -128, 6.6, 7.2), { fill: shirt, ink: 0.8, inkColor: inkC, shade: 0.25, soft: 0 });
  paint(c, poly([[-2.4, -131], [2.4, -131], [3.8, -97], [0, -91], [-3.8, -97]], true), { fill: o.tie || red, ink: 0.6, inkColor: '#5a1418', shade: 0.3, soft: 0 });
  if (o.pack) paint(c, rrect(-21, -130, 9, 32, 4), { fill: '#f48cb2', ink: 0.7, inkColor: '#7c2f4a', shade: 0.3, soft: 0 });
  paint(c, ellipse(0, -150, 14.5, 15.5), { fill: skin, ink: 0.95, inkColor: inkC, shade: 0.3, soft: 0 });
  paint(c, curve([[-15.5, -151], [-13.5, -165], [-3, -170.5], [9, -168], [15.5, -155], [10, -158], [2, -160.5], [-7, -157.5]], true, 0.5), { fill: hair, ink: 0.85, inkColor: '#120c0b', shade: 0.3, soft: 0 });
  if (o.bun) paint(c, circle(0, -172, 6.8), { fill: hair, ink: 0.85, inkColor: '#120c0b', shade: 0.3, soft: 0 });
  for (const sx of [-5.2, 5.2]) { const blink = (Math.sin(t * 1.7 + ph + sx) > 0.985) ? 0.2 : 1; c.fillStyle = '#2a1a14'; c.beginPath(); c.ellipse(sx, -150, 1.9, 2.3 * blink, 0, 0, Math.PI * 2); c.fill(); }
  c.fillStyle = 'rgba(255,130,130,0.45)'; for (const sx of [-9, 9]) { c.beginPath(); c.ellipse(sx, -145, 3, 1.8, 0, 0, Math.PI * 2); c.fill(); }
  if (o.laugh) paint(c, curve([[-4.6, -142], [0, -140.2], [4.6, -142], [2.6, -136.6], [0, -135.6], [-2.6, -136.6]], true, 0.5), { fill: '#a82a3a', ink: 0.7, inkColor: inkC, shade: 0.2, soft: 0 });
  else line(c, [[-4.2, -142.5], [0, -140.2], [4.2, -142.5]], { width: 1.5, color: '#7a3a30' });
  c.restore();
}

// ---------------------------------------------------------------- SETS
function corridor(S, o = {}) { // bright Indonesian elementary school corridor, morning sun through the windows
  S.layer(0.1, (c) => { vgrad(c, 0, 0, S.W, S.H, ['#fff0d2', '#ffd8a6']); }, { screen: true });
  S.layer(0.5, (c, t) => {
    vgrad(c, -900, -700, 1800, 700, ['#fdf4e3', '#f7e3c5']);
    flat(c, rect(-900, -700, 1800, 120), '#fbe9cf');
    for (const lx of [-150, -30, 90, 210]) { paint(c, rrect(lx - 26, -640, 52, 12, 5), { fill: '#fff6d8', ink: 0.5, inkColor: '#c9a878', shade: 0.1, soft: 0, gloss: 0.3 }); glow(c, lx, -626, 60, '#fff0c0', 0.35); }
    const win = (cx, w, y0, y1) => {
      const r = w / 2;
      paint(c, rrect(cx - w / 2 - 6, y0 - 6, w + 12, y1 - y0 + 16, r + 6), { fill: '#fffaf0', ink: 0.8, inkColor: '#9a7a5c', shade: 0.25, soft: 0 });
      c.save(); const p = new Path2D(); p.roundRect(cx - w / 2, y0, w, y1 - y0, r); c.clip(p);
      vgrad(c, cx - w / 2, y0, w, y1 - y0, ['#8fd0ff', '#d9f1ff', '#f3fbff']);
      glow(c, cx - w * 0.25, y0 + (y1 - y0) * 0.22, w * 0.5, '#fff4c2', 0.9);
      const cl = (x, y, s) => { c.fillStyle = 'rgba(255,255,255,0.92)'; for (const [dx, dy, rr] of [[0, 0, 14], [13, -4, 17], [28, 0, 13], [14, 5, 14]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, rr * s, rr * s * 0.72, 0, 0, Math.PI * 2); c.fill(); } };
      cl(cx - w * 0.35 + ((t * 2.2) % w), y0 + 52, 0.8); cl(cx - w * 0.1 + ((t * 1.3 + 30) % w), y0 + 96, 0.6);
      c.fillStyle = '#79c078'; for (const [dx, rr] of [[-22, 22], [0, 28], [24, 20]]) { c.beginPath(); c.ellipse(cx + dx, y1 - 22, rr, rr * 0.8, 0, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#5fae66'; for (const [dx, rr] of [[-12, 18], [14, 20]]) { c.beginPath(); c.ellipse(cx + dx, y1 - 12, rr, rr * 0.75, 0, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#fffaf0'; c.fillRect(cx - 2.4, y0, 4.8, y1 - y0); c.fillRect(cx - w / 2, (y0 + y1) / 2 - 2.4, w, 4.8);
      c.restore();
      const p2 = new Path2D(); p2.roundRect(cx - w / 2, y0, w, y1 - y0, r); c.save(); c.lineWidth = 2.2; c.strokeStyle = '#8a6b4f'; c.stroke(p2); c.restore();
      paint(c, rrect(cx - w / 2 - 12, y1 + 2, w + 24, 9, 3), { fill: '#fffaf0', ink: 0.7, inkColor: '#9a7a5c', shade: 0.3, soft: 0 });
      paint(c, rrect(cx - w / 2 + 6, y1 - 8, w - 12, 11, 3), { fill: '#e8826a', ink: 0.7, inkColor: '#7a3a2a', shade: 0.3, soft: 0 });
      for (let i = 0; i < 6; i++) { const fx = cx - w / 2 + 15 + i * (w - 30) / 5; paint(c, circle(fx, y1 - 14 - (i % 2) * 3, 5.2), { fill: i % 2 ? '#ffd24d' : '#ff7a90', ink: 0.55, inkColor: '#7a3a2a', shade: 0.3, soft: 0 }); paint(c, ellipse(fx, y1 - 8.5, 4.6, 2.4), { fill: '#5fae66', ink: 0.4, inkColor: '#2f6a3a', shade: 0.2, soft: 0 }); }
    };
    win(-48, 84, -384, -172); win(56, 84, -384, -172);
    vgrad(c, -900, -128, 1800, 128, ['#a6dcd6', '#86c9c4']);
    flat(c, rect(-900, -134, 1800, 10), '#ffffff');
    line(c, [[-900, -122], [900, -122]], { width: 2.2, color: '#6fb7b0', smooth: false });
    for (let i = 0; i < 16; i++) { const x = -180 + i * 25 + ((i * 7) % 9); paint(c, circle(x, -64 + ((i * 13) % 34), 4.5), { fill: ['#ffd166', '#ff9fb2', '#ffffff', '#ffe8a3'][i % 4], ink: 0.4, inkColor: 'rgba(90,110,120,0.5)', shade: 0.15, soft: 0 }); }
    // notice board
    paint(c, rrect(-262, -300, 96, 124, 8), { fill: '#e9b872', ink: 0.9, inkColor: '#7a5632', shade: 0.3, soft: 0 });
    paint(c, rrect(-254, -292, 80, 108, 5), { fill: '#f6e3bf', ink: 0.6, inkColor: '#9a7a55', shade: 0.2, soft: 0 });
    for (const [px, py, col] of [[-242, -280, '#ffd166'], [-208, -276, '#ff9fb2'], [-214, -238, '#9fe0d8'], [-180, -280, '#c5b3f0']]) paint(c, rect(px, py, 22, 28), { fill: col, ink: 0.5, inkColor: '#7a5632', shade: 0.2, soft: 0 });
    // bunting
    const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([-160 + u * 320, -496 + Math.sin(u * Math.PI) * 28]); }
    line(c, pts, { width: 1.8, color: '#8a6b4f' });
    for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12, x = -160 + u * 320, y = -496 + Math.sin(u * Math.PI) * 28, sway = Math.sin(t * 1.6 + i) * 3; paint(c, poly([[x - 11, y], [x + 11, y], [x + sway, y + 24]], true), { fill: ['#ff8fa3', '#ffd166', '#8fd6cf', '#b7a6f0', '#ffb27a'][i % 5], ink: 0.6, inkColor: '#6b4a3a', shade: 0.25, soft: 0 }); }
  });
  S.layer(0.88, (c, t) => { // floor
    vgrad(c, -900, 0, 1800, 900, ['#f3d9b0', '#e2bd88']);
    c.save(); c.globalAlpha = 0.5; c.fillStyle = '#fff2c8';
    for (const cx of [-48, 56]) { c.beginPath(); c.moveTo(cx - 38, 0); c.lineTo(cx + 38, 0); c.lineTo(cx + 86, 330); c.lineTo(cx - 70, 330); c.closePath(); c.fill(); }
    c.restore();
    c.save(); c.strokeStyle = 'rgba(150,105,60,0.26)';
    for (let x0 = -210; x0 <= 210; x0 += 35) { c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 * 4.2, 680); c.stroke(); }
    for (const [yy, lw] of [[26, 1.4], [66, 1.8], [122, 2.2], [200, 2.6], [310, 3.2], [470, 3.8]]) { c.lineWidth = lw; c.beginPath(); c.moveTo(-900, yy); c.lineTo(900, yy); c.stroke(); }
    c.restore();
    const sg = c.createLinearGradient(0, 0, 0, 40); sg.addColorStop(0, 'rgba(120,80,40,0.28)'); sg.addColorStop(1, 'rgba(120,80,40,0)'); c.fillStyle = sg; c.fillRect(-900, 0, 1800, 40);
  });
  S.layer(0.95, (c, t) => { drawPlant(c, -106, 8, 1, t, 1); drawPlant(c, 106, 8, 1, t, 2); });
  S.fx('shafts', { x: -46, y: -350, angle: 24, len: 580, w: 120, spread: 0.9, count: 4, color: o.shaft || '#ffe2a2', amt: 0.24, blur: 2.5 });
  S.fx('dust', { count: 26, area: [-130, -260, 130, 40], light: { x: -10, y: -140, r: 210 }, amt: 0.65 });
}

function schoolyard(S, o = {}) { // school yard / playground: school building, flag pole, clouds, big tree, grass & flowers
  const sky = o.sky || ['#7fc4f2', '#dff3ff'], sunC = o.sun || '#fff3c4';
  S.layer(0.08, (c) => {
    vgrad(c, 0, 0, S.W, S.H, [sky[0], sky[1]]);
    glow(c, S.W * (o.sunX ?? 0.2), S.H * 0.1, S.W * 0.95, sunC, 0.85);
  }, { screen: true });
  S.layer(0.3, (c, t) => {
    const cloud = (x, y, s) => { c.save(); c.fillStyle = 'rgba(255,255,255,0.95)'; for (const [dx, dy, rx, ry] of [[-34, 4, 26, 16], [-10, -6, 30, 22], [18, 0, 28, 18], [42, 6, 20, 13]]) { c.beginPath(); c.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, Math.PI * 2); c.fill(); } c.restore(); };
    cloud(-118 + Math.sin(t * 0.08) * 6, -328, 1.0); cloud(84 + Math.sin(t * 0.1 + 1) * 7, -356, 0.82); cloud(-14 + Math.sin(t * 0.11 + 2) * 5, -296, 0.55);
  }, { blur: 0.5 });
  S.layer(0.42, (c, t) => { // far school building + flag + trees
    if (o.farTrees !== false) { treeCanopy(c, -168, 0, 0.62, t, 21); treeCanopy(c, 178, 0, 0.66, t, 27); }
    const bx = o.bx ?? 0, by = -20;
    paint(c, poly([[bx - 190, by - 116], [bx + 190, by - 116], [bx + 148, by - 172], [bx - 148, by - 172]], true), { fill: '#d9584a', ink: 1.0, inkColor: '#7c342c', shade: 0.4, soft: 0 });
    paint(c, rrect(bx - 166, by - 176, 332, 12, 4), { fill: '#e86a58', ink: 0.9, inkColor: '#7c342c', shade: 0.3, soft: 0 });
    paint(c, rect(bx - 170, by - 116, 340, 116), { fill: '#fdf3e3', ink: 1.0, inkColor: '#8d6a4f', shade: 0.35, soft: 0 });
    flat(c, rect(bx - 169, by - 30, 338, 30), '#a9d8d2');
    paint(c, rrect(bx - 58, by - 111, 116, 19, 5), { fill: '#2f7f9f', ink: 0.8, inkColor: '#1d4d63', shade: 0.3, soft: 0 });
    text(c, 'SD HARAPAN BANGSA', bx, by - 101.5, { size: 10.5, color: '#ffffff' });
    for (const wx of [-140, -94, -48, 48, 94, 140]) for (const wy of [by - 78, by - 46]) {
      paint(c, rrect(bx + wx - 11, wy - 12, 22, 24, 3), { fill: '#bfe6ff', ink: 0.7, inkColor: '#7a5a44', shade: 0.25, soft: 0, gloss: 0.25 });
      line(c, [[bx + wx, wy - 12], [bx + wx, wy + 12]], { width: 1.5, color: '#fdf3e3', smooth: false });
      line(c, [[bx + wx - 11, wy], [bx + wx + 11, wy]], { width: 1.5, color: '#fdf3e3', smooth: false });
    }
    paint(c, rrect(bx - 15, by - 40, 30, 40, 4), { fill: '#8a5a3a', ink: 0.9, inkColor: '#4d2f1c', shade: 0.35, soft: 0 });
    paint(c, rrect(bx - 9, by - 34, 18, 15, 3), { fill: '#bfe6ff', ink: 0.6, inkColor: '#4d2f1c', shade: 0.2, soft: 0 });
    paint(c, rrect(bx - 26, by - 1, 52, 7, 2), { fill: '#e6d6bd', ink: 0.7, inkColor: '#8d6a4f', shade: 0.25, soft: 0 });
    const fx0 = bx + (o.flagDx ?? 152), wave = Math.sin(t * 2.2 + 0.4) * 3;
    line(c, [[fx0, by + 2], [fx0, by - 206]], { width: 2.6, color: '#c9c9cf', smooth: false });
    paint(c, circle(fx0, by - 208, 3.2), { fill: '#ffd166', ink: 0.6, inkColor: '#8a6a2a', shade: 0.3, soft: 0 });
    paint(c, poly([[fx0 + 1, by - 200], [fx0 + 36, by - 198 + wave * 0.4], [fx0 + 36, by - 184 + wave * 0.4], [fx0 + 1, by - 186]], true), { fill: '#e03131', ink: 0.6, inkColor: '#8a1c1c', shade: 0.25, soft: 0 });
    paint(c, poly([[fx0 + 1, by - 186], [fx0 + 36, by - 184 + wave * 0.4], [fx0 + 36, by - 170 + wave * 0.4], [fx0 + 1, by - 172]], true), { fill: '#ffffff', ink: 0.6, inkColor: '#8a8a8a', shade: 0.2, soft: 0 });
    // hedge along the ground line
    for (let x = -330; x <= 330; x += 36) paint(c, blob(x, by - 6, 24, 13, (x + 400) | 0, 9, 0.16), { fill: (x / 36) % 2 ? '#63b05e' : '#74bf68', ink: 0.7, inkColor: '#2f6a3a', shade: 0.3, soft: 0 });
  });
  S.layer(0.84, (c, t) => { // grass ground
    vgrad(c, -1000, -8, 2000, 760, ['#a6db80', '#7cc267', '#63ab57']);
    c.save(); c.globalAlpha = 0.32; c.fillStyle = '#f1dcb0'; c.beginPath(); c.ellipse(0, 84, 190, 46, 0, 0, Math.PI * 2); c.fill(); c.restore();
    const R = RNG('grass', o.seed ?? 1);
    for (let i = 0; i < 80; i++) { const x = R.r(-300, 300), y = R.r(-2, 140), a = Math.sin(t * 1.3 + i) * 0.8; line(c, [[x, y], [x + 2 + a, y - 7], [x + 5, y]], { width: 1.7, color: 'rgba(60,140,70,0.5)' }); }
    for (let i = 0; i < 18; i++) { const x = R.r(-260, 260), y = R.r(6, 130), col = ['#ff8fa3', '#ffd166', '#ffffff', '#c5b3f0'][i % 4], sw = Math.sin(t * 1.6 + i) * 1.2; paint(c, circle(x + sw, y - 6, 2.8), { fill: col, ink: 0.4, inkColor: '#7a6a4a', shade: 0.2, soft: 0 }); line(c, [[x, y - 3], [x, y + 4]], { width: 1.2, color: '#4f9f55', smooth: false }); }
  });
  if (o.mode !== 'play') {
    const bx = o.benchX ?? 0;
    S.layer(0.97, (c, t) => { treeCanopy(c, bx + 66, 0, 1.0, t, o.treeSeed ?? 3); });
    S.layer(0.995, (c) => { drawBench(c, bx, 0); });
  } else {
    S.layer(0.6, (c, t) => { // playground dressing: slide + trees at the sides
      treeCanopy(c, -156, 0, 0.9, t, 31); treeCanopy(c, 160, 0, 0.94, t, 35);
      c.save(); c.translate(112, 2);
      paint(c, poly([[-20, 0], [-12, 0], [-12, -28], [-20, -28]], true), { fill: '#4f8fd6', ink: 0.8, inkColor: '#2a4f80', shade: 0.3, soft: 0 });
      paint(c, poly([[-14, -28], [-12, -28], [-46, -66], [-50, -64]], true), { fill: '#ffd166', ink: 0.8, inkColor: '#8a6a2a', shade: 0.3, soft: 0 });
      paint(c, rrect(40, -70, 5, 70, 2), { fill: '#d94f43', ink: 0.8, inkColor: '#7c342c', shade: 0.3, soft: 0 });
      paint(c, rrect(58, -70, 5, 70, 2), { fill: '#d94f43', ink: 0.8, inkColor: '#7c342c', shade: 0.3, soft: 0 });
      for (const yy of [-66, -50, -34]) paint(c, rrect(42, yy, 19, 5, 2), { fill: '#e8705c', ink: 0.6, inkColor: '#7c342c', shade: 0.25, soft: 0 });
      c.restore();
    });
    S.layer(1.14, (c, t) => { // foreground flowers
      drawPlant(c, -108, 96, 0.9, t, 5); drawPlant(c, 112, 100, 0.95, t, 7);
    }, { blur: 1.6 });
  }
  if (o.shafts) S.fx('shafts', { x: o.shafts.x ?? -90, y: -320, angle: o.shafts.angle ?? 26, len: 520, w: 100, spread: 0.8, count: 4, color: o.shafts.color || '#ffe2a2', amt: o.shafts.amt ?? 0.2, blur: 2.5 });
  if (o.dust) S.fx('dust', { count: 22, area: [-150, -270, 150, 20], amt: 0.5, color: o.dustColor || '#fff0c8' });
}
function schoolYard(S, o = {}) { return schoolyard(S, { ...o, mode: 'yard' }); }
function playgroundSet(S, o = {}) { return schoolyard(S, { mode: 'play', farTrees: false, ...o }); }

// ---------------------------------------------------------------- final message card (screen space)
function drawFinalCard(c, S, t) {
  const W = S.W, H = S.H, font = (s) => `800 ${s}px ToonHead, "Arial Black", sans-serif`;
  const fit = (str, size, maxW) => { let s = size; c.font = font(s); while (c.measureText(str).width > maxW && s > 10) { s -= 2; c.font = font(s); } return s; };
  const block = (str, cx, cy, size, fill, stroke, alpha, scale) => {
    if (alpha <= 0.004) return;
    c.save(); c.globalAlpha *= alpha; c.translate(cx, cy); c.scale(scale, scale); c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.miterLimit = 2; c.shadowColor = 'rgba(30,8,12,0.5)'; c.shadowBlur = size * 0.22; c.shadowOffsetY = size * 0.07;
    c.lineWidth = size * 0.2; c.strokeStyle = stroke; c.strokeText(str, 0, 0); c.shadowColor = 'transparent';
    c.fillStyle = fill; c.fillText(str, 0, 0); c.restore();
  };
  // soft warm glow at the top so the text reads clearly
  c.save(); const g = c.createLinearGradient(0, 0, 0, H * 0.34); g.addColorStop(0, 'rgba(255,244,214,0.75)'); g.addColorStop(0.75, 'rgba(255,240,205,0.28)'); g.addColorStop(1, 'rgba(255,240,205,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * 0.34); c.restore();
  // STOP BULLYING!
  if (t >= 0.18) {
    const k = EASE.pop(clamp((t - 0.18) / 0.45)), sc = 0.7 + 0.3 * EASE.back(k);
    const size = fit('STOP BULLYING!', Math.round(W * 0.108), W * 0.88);
    block('STOP BULLYING!', W / 2, H * 0.087, size, '#ffe14d', '#7d1420', clamp((t - 0.18) / 0.2), sc);
  }
  // BERANI ...
  const lines = [['BERANI PEDULI.', 0.163, 0.72], ['BERANI MEMBELA.', 0.199, 1.02], ['BERANI BERBUAT BAIK.', 0.235, 1.32]];
  for (const [str, yf, at] of lines) {
    if (t < at) continue;
    const k = clamp((t - at) / 0.32), e = EASE.out3(k), size = fit(str, Math.round(W * 0.054), W * 0.88);
    block(str, W / 2, H * yf + (1 - e) * 18, size, '#ffffff', '#5e1620', k, 1);
  }
  // name + heart
  if (t >= 1.75) {
    const k = clamp((t - 1.75) / 0.4), e = EASE.out3(k), size = fit('QUEENA ARIANSYAH', Math.round(W * 0.05), W * 0.78);
    c.save(); c.globalAlpha *= k; c.font = font(size); c.textBaseline = 'middle'; c.textAlign = 'left';
    const name = 'QUEENA ARIANSYAH', wn = c.measureText(name).width, r = size * 0.36, gap = size * 0.34, total = wn + gap + r * 2, x0 = W / 2 - total / 2, cy = H * 0.286 + (1 - e) * 12;
    c.lineJoin = 'round'; c.lineWidth = size * 0.18; c.strokeStyle = '#7d1420'; c.strokeText(name, x0, cy);
    c.fillStyle = '#fff6e2'; c.fillText(name, x0, cy);
    c.restore();
    c.save(); c.globalAlpha *= k; drawHeart(c, x0 + wn + gap + r, cy - size * 0.04, r, '#ff5d7a', Math.sin(t * 4) * 0.12); c.restore();
  }
}

// ================================================================ SCENES
// -------- SCENE 1: THE SCHOOL MORNING (0-8 s)
scenes.n1 = (S) => { // "Setiap anak punya keunikan."
  S.look('morning'); corridor(S);
  extras(S, [
    { x: 54 - ((0) % 1), y: 8, s: 0.84, face: -1, bun: true, pack: true, ph: 0.4 },
    { x: 78, y: 10, s: 0.88, face: -1, skirt: false, ph: 2.1, laugh: true },
  ], { depth: 0.86, blur: 0.6 });
  const q = addQueena(S, Q(-74, { turn: 0.12, expr: 'smile', pose: 'hold-one', poseOpts: { dx: 15, y: 24 }, gaze: [0.45, 0] }));
  q.move({ to: [-34, 0], t0: 0.1, t1: 3.1, gait: 'walk' });
  q.head({ tilt: 4 }, 0.2, 0.4);
  S.cam.frame(q, { shot: 'fs', fill: 0.6, at: 0.48, move: 'in', amt: 0.06 });
  cutIn(S, '#fff3dc', 0.85);
};
scenes.n1b = (S) => { // "Setiap anak berhak dihargai dan mendapatkan teman."
  S.look('morning'); corridor(S);
  extras(S, [
    { x: 14, y: 8, s: 0.9, face: -1, bun: true, pack: true, ph: 0.4, wave: false },
    { x: 36, y: 10, s: 0.94, face: -1, skirt: false, ph: 2.1, laugh: true, wave: false },
  ], { depth: 0.86, blur: 0.5 });
  const q = addQueena(S, Q(-34, { expr: 'smile', pose: 'down', turn: 0.08 }));
  q.expr('grin', 'berhak', 0.35).pose('wave', 'berhak', 0.35).look(0.25, 0, 0.2).head({ tilt: 5 }, 0.2, 0.4);
  q.expr('smile', 'teman', 0.4).pose('chest', 'teman', 0.4);
  S.callout('SEMUA ANAK BERHARGA', { at: 'berhak', until: 'teman', y: 0.15, size: 0.075, color: '#ffffff', stroke: 'rgba(150,32,42,0.95)' });
  S.fx('glints', { count: 7, area: [-95, -190, 40, -40], size: 4.5, rate: 1.1, amt: 0.9, color: '#fff6cf' });
  S.cam.frame(q, { shot: 'ms', at: 0.31, move: 'in', amt: 0.09 });
  cutIn(S, '#fff3dc', 0.85);
};

// -------- SCENE 2: THE BULLYING INCIDENT (8-18 s)
scenes.t1 = (S) => { // "Kenapa penampilanmu begitu?"
  S.look('day'); schoolYard(S, { benchX: 0 });
  const d = addDimas(S, D(0, { stance: 'sit', turn: -0.22, expr: 'sad', pose: 'down', gaze: [-0.4, 0.6], tilt: -4 }));
  const k = addKira(S, K(-64, { flip: true, turn: 0.34, expr: 'smug', pose: 'hips', gaze: [0.4, 0.1] }));
  const n = addDoni(S, N(-36, { flip: true, turn: 0.3, expr: 'smirk', pose: 'crossed', gaze: [0.4, 0.1] }));
  k.talk(0.05, S.dur).expr('smirk', 0.0, 0.05).pose('point', 'penampilanmu', 0.4, { dx: 44, dy: 4 }).expr('laugh', 'begitu', 0.3);
  n.pose('hips', 'Kenapa', 0.45).expr('laugh', 'begitu', 0.3);
  d.expr('sad', 0, 0.1).head({ nod: 6, tilt: -6 }, 0.6, 0.5).look(-0.2, 0.8, 0.5);
  S.cam.frame([d, k, n], { shot: 'ms', at: 0.31, move: 'in', amt: 0.07 });
  cutIn(S, '#f3fbff', 0.7);
};
scenes.t1b = (S) => { // Dimas looks down, hurt
  S.look('day'); schoolYard(S, { benchX: 0 });
  const d = addDimas(S, D(0, { stance: 'sit', turn: -0.2, expr: 'sad', pose: 'down', gaze: [-0.2, 0.9], tilt: -5 }));
  d.expr('worried', 0.25, 0.4).head({ nod: 8, tilt: -8 }, 0.3, 0.6).look(0, 1, 0.4);
  S.fx('shafts', { x: 90, y: -300, angle: 26, len: 460, w: 90, spread: 0.8, count: 3, color: '#ffe2a2', amt: 0.16, blur: 3 });
  S.cam.frame(d, { shot: 'mcu', at: 0.33, move: 'in', amt: 0.08 });
  cutIn(S, '#f3fbff', 0.7);
};
scenes.t2 = (S) => { // "Hahaha, aneh banget!"
  S.look('day'); schoolYard(S, { benchX: -150 });
  const k = addKira(S, K(-17, { flip: true, turn: 0.22, expr: 'laugh', pose: 'chest' }));
  const n = addDoni(S, N(15, { turn: -0.22, expr: 'laugh', pose: 'point', poseOpts: { dx: 40, dy: 2 } }));
  n.talk(0.0, S.dur).pose('point', 0, 0.2, { dx: 40, dy: 2 });
  n.head({ tilt: 7 }, 0.1, 0.3); k.head({ tilt: -6 }, 0.15, 0.3).pose('chest', 0.1, 0.3);
  S.cam.frame([k, n], { shot: 'mcu', at: 0.34, move: 'in', amt: 0.08 });
  cutIn(S, '#f3fbff', 0.7);
};
scenes.t1c = (S) => { // "Bajunya kotor, penuh tambalan lagi!"
  S.look('day'); schoolYard(S, { benchX: 0 });
  const d = addDimas(S, D(0, { stance: 'sit', turn: -0.2, expr: 'worried', pose: 'down', gaze: [0, 0.8], tilt: -8 }));
  const k = addKira(S, K(-68, { turn: 0.34, expr: 'smirk', pose: 'point', poseOpts: { dx: 46, dy: 0 }, gaze: [0.45, 0.2] }));
  const n = addDoni(S, N(-40, { turn: 0.3, expr: 'laugh', pose: 'hips', gaze: [0.45, 0.2] }));
  k.talk(0.0, S.dur).pose('point', 0, 0.2, { dx: 46, dy: 0 }).expr('laugh', 'tambalan', 0.3);
  n.head({ tilt: 5 }, 0.2, 0.3).pose('chest', 'tambalan', 0.35).expr('laugh', 0, 0.1);
  d.expr('sad', 0.2, 0.5).pose('crossed', 0.15, 0.6).look(0, 1, 0.2).head({ nod: 10, tilt: -10 }, 0.2, 0.6);
  S.cam.frame([d, k, n], { shot: 'ms', at: 0.32, move: 'left', amt: 0.05 });
  cutIn(S, '#f3fbff', 0.7);
};
scenes.t1c_b = (S) => { // Dimas alone, holding back tears
  S.look('day'); schoolYard(S, { benchX: 0 });
  const d = addDimas(S, D(0, { stance: 'sit', turn: -0.16, expr: 'sad', pose: 'crossed', gaze: [0, 0.95], tilt: -9 }));
  d.expr('cry', 0.7, 0.8).head({ nod: 12, tilt: -11 }, 0.6, 0.9).pose('chest', 1.3, 0.7);
  const tear = S.layer(1.011, (c, t) => { // one slow tear rolling down his cheek
    const b = d.headBox(t), u = b.hf / 34.8, k = clamp((t - 0.9) / 2.0);
    if (k <= 0) return;
    const x = b.cx - 5.6 * u, y = b.eyeY + 2.6 * u + k * 9.5 * u;
    c.save(); c.globalAlpha = 0.9; c.fillStyle = '#bfe8ff'; c.strokeStyle = 'rgba(80,130,170,0.7)'; c.lineWidth = 0.5 * u;
    c.beginPath(); c.ellipse(x, y, 1.15 * u, 1.6 * u, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.restore();
  });
  S.layer(1.012, (c, t) => { const b = d.headBox(t); c.save(); c.globalCompositeOperation = 'screen'; const g = c.createRadialGradient(b.cx, b.eyeY, 0, b.cx, b.eyeY, 150); g.addColorStop(0, 'rgba(120,150,190,0.16)'); g.addColorStop(1, 'rgba(120,150,190,0)'); c.fillStyle = g; c.fillRect(b.cx - 150, b.eyeY - 150, 300, 300); c.restore(); });
  S.cam.frame(d, { shot: 'cu', at: 0.36, move: 'in', amt: 0.1 });
  cutIn(S, '#eef6ff', 0.7);
  S.fx('dust', { count: 14, area: [-110, -170, 110, -20], amt: 0.4 });
};

// -------- SCENE 3: QUEENA NOTICES (18-28 s)
scenes.n2 = (S) => { // "Sayangnya, masih ada anak yang menggunakan kata-kata..."
  S.look('day'); corridor(S, { shaft: '#ffe0a0' });
  extras(S, [{ x: 34, y: 8, s: 0.8, face: -1, bun: true, pack: true, ph: 1.2 }], { depth: 0.86, blur: 1.0 });
  const q = addQueena(S, Q(-42, { turn: 0.14, expr: 'smile', pose: 'hold-one', poseOpts: { dx: 15, y: 24 }, gaze: [0.5, 0] }));
  q.move({ to: [-8, 0], t0: 0.0, t1: 1.7, gait: 'walk' });
  q.expr('worried', 0.9, 0.4).pose('down', 0.95, 0.4).turn(0.42, 1.1, 0.5).look(0.8, 0.1, 1.1, 0.3).head({ tilt: 4 }, 1.2, 0.5);
  S.cam.frame(q, { shot: 'ms', at: 0.31, move: 'left', amt: 0.06 });
  cutIn(S, '#fff4e2', 0.8);
};
scenes.n2b = (S) => { // Queena sees Dimas mocked in the yard
  S.look('day'); schoolYard(S, { benchX: 22 });
  const q = addQueena(S, Q(-52, { turn: 0.34, expr: 'worried', pose: 'down', gaze: [0.6, 0.15] }));
  const d = addDimas(S, D(22, { stance: 'sit', turn: -0.24, expr: 'sad', pose: 'crossed', gaze: [0, 0.9], tilt: -8 }));
  const k = addKira(S, K(74, { flip: true, turn: 0.28, expr: 'laugh', pose: 'hips' })); // giggling behind
  k.hidden = true; // keep her out of frame (sound of laughing comes from the yard)
  q.expr('shock', 0.15, 0.4).look(0.7, 0.1, 0.2).pose('chest', 0.3, 0.4);
  d.head({ nod: 8, tilt: -8 }, 0.2, 0.6);
  S.cam.frame([q, d], { shot: 'ms', at: 0.33, move: 'in', amt: 0.06 });
  cutIn(S, '#fff4e2', 0.8);
};
scenes.n2c = (S) => { // close-up: worry turns into determination
  S.look('day'); schoolYard(S, { benchX: 60 });
  const q = addQueena(S, Q(-10, { turn: 0.3, expr: 'worried', pose: 'chest', gaze: [0.65, 0.05] }));
  q.expr('determined', 'menyakiti', 0.35).look(0.5, 0, 'menyakiti', 0.3).head({ tilt: -3 }, 'menyakiti', 0.4).pose('fist', 0.55, 0.45);
  S.cam.frame(q, { shot: 'mcu', at: 0.33, move: 'in', amt: 0.1 });
  cutIn(S, '#fff4e2', 0.8);
};
scenes.q0 = (S) => { // "Kasihan... aku harus menolongnya."
  S.look('day'); schoolYard(S, { benchX: 70 });
  const q = addQueena(S, Q(-10, { turn: 0.24, expr: 'worried', pose: 'chest', gaze: [0.5, 0.1] }));
  q.talk(0.05, S.dur).expr('determined', 'harus', 0.35).pose('fist', 'harus', 0.4).look(0.3, 0, 'harus', 0.3).head({ tilt: -4 }, 'harus', 0.4);
  S.cam.frame(q, { shot: 'mcu', at: 0.33, move: 'in', amt: 0.08 });
  cutIn(S, '#f3fbff', 0.7);
};
scenes.q0b = (S) => { // Queena walks firmly toward him
  S.look('day'); schoolYard(S, { benchX: 26 });
  const d = addDimas(S, D(26, { stance: 'sit', turn: -0.3, expr: 'sad', pose: 'crossed', gaze: [-0.4, 0.8], tilt: -8 }));
  const q = addQueena(S, Q(-88, { turn: 0.3, expr: 'determined', pose: 'down' }));
  q.move({ to: [-44, 0], t0: 0.15, t1: 2.35, gait: 'walk' }).pose('fist', 2.3, 0.4);
  d.head({ nod: 6 }, 1.4, 0.6).look(-0.6, 0, 1.8, 0.4).expr('hope', 2.25, 0.4);
  S.cam.frame([q, d], { shot: 'ms', at: 0.36, move: 'in', amt: 0.05 });
  cutIn(S, '#f3fbff', 0.7);
};

// -------- SCENE 4: QUEENA TAKES ACTION (28-42 s)
scenes.q1 = (S) => { // "Hei, jangan mengejek!"
  S.look('day'); schoolYard(S, { benchX: -95 });
  const q = addQueena(S, Q(-34, { turn: 0.32, expr: 'determined', pose: 'down', gaze: [0.6, 0] }));
  const k = addKira(S, K(40, { flip: true, turn: 0.32, expr: 'smirk', pose: 'hips', gaze: [0.5, 0] }));
  const n = addDoni(S, N(70, { flip: true, turn: 0.28, expr: 'laugh', pose: 'crossed', gaze: [0.5, 0] }));
  q.talk(0.05, S.dur).pose('point', 0.2, 0.3, { dx: 48, dy: -4 }).expr('determined', 0, 0.1).head({ tilt: -2 }, 0.2, 0.4);
  k.expr('smirk', 0, 0.1).expr('surprised', 'Hei', 0.3).pose('down', 'Hei', 0.35).look(0.4, 0, 'Hei', 0.2);
  n.expr('laugh', 0, 0.1).expr('worried', 'jangan', 0.35).pose('down', 'jangan', 0.35).look(0.4, 0.1, 'jangan', 0.2);
  S.cam.frame([q, k, n], { shot: 'ms', at: 0.33, move: 'in', amt: 0.06 });
  cutIn(S, '#fff4e2', 0.8);
};
scenes.q1b = (S) => { // "Kita semua berbeda."
  S.look('morning'); schoolYard(S, { benchX: -32, sky: ['#8fcdf5', '#e9f7ff'] });
  const d = addDimas(S, D(-32, { stance: 'sit', turn: 0.32, expr: 'sad', pose: 'chest', gaze: [0.5, 0.2], tilt: 4 }));
  const q = addQueena(S, Q(28, { flip: true, turn: 0.34, expr: 'determined', pose: 'chest', gaze: [-0.4, 0.15] }));
  q.talk(0.0, S.dur).expr('smile', 0.55, 0.4).pose('chest', 0.3, 0.45).look(-0.4, 0.15, 0.5).head({ tilt: 4 }, 0.5, 0.5);
  d.expr('hope', 0.6, 0.5).look(0.6, 0.05, 0.6, 0.3).head({ tilt: 6 }, 0.7, 0.5);
  S.callout('KITA SEMUA BERBEDA', { at: 'Kita', y: 0.135, size: 0.068, color: '#ffffff', stroke: 'rgba(150,32,42,0.95)' });
  S.cam.frame([d, q], { shot: 'ms', at: 0.335, move: 'in', amt: 0.06 });
  cutIn(S, '#fff4e2', 0.8);
};
scenes.q1c = (S) => { // "Tidak ada yang berhak merendahkan orang lain!"
  S.look('day'); schoolYard(S, { benchX: 70 });
  const q = addQueena(S, Q(4, { flip: true, turn: 0.34, expr: 'determined', pose: 'fist', gaze: [-0.55, 0.05] }));
  q.talk(0.0, S.dur).pose('point', 'berhak', 0.4, { dx: 50, dy: -2 }).head({ tilt: -3 }, 'berhak', 0.4).expr('determined', 0, 0.1);
  S.cam.frame(q, { shot: 'mcu', at: 0.33, move: 'in', amt: 0.1 });
  cutIn(S, '#f3fbff', 0.7);
};
scenes.q1d = (S) => { // the two teasers look down, ashamed
  S.look('day'); schoolYard(S, { benchX: 150 });
  const k = addKira(S, K(-16, { flip: true, turn: 0.18, expr: 'sad', pose: 'chest', gaze: [-0.1, 0.9] }));
  const n = addDoni(S, N(16, { flip: true, turn: 0.16, expr: 'worried', pose: 'down', gaze: [-0.1, 0.9] }));
  k.head({ nod: 10, tilt: 3 }, 0.15, 0.6).look(0, 0.9, 0.2);
  n.head({ nod: 12, tilt: -4 }, 0.2, 0.6).look(0, 0.9, 0.2);
  S.cam.frame([k, n], { shot: 'ms', at: 0.33, move: 'in', amt: 0.06 });
  cutIn(S, '#f3fbff', 0.7);
};
scenes.q2 = (S) => { // "Kamu tidak sendirian."
  S.look('day'); schoolYard(S, { benchX: 26 });
  const d = addDimas(S, D(26, { stance: 'sit', turn: -0.34, expr: 'sad', pose: 'chest', gaze: [-0.5, 0.25], tilt: -4 }));
  const q = addQueena(S, Q(-28, { turn: 0.34, expr: 'smile', pose: 'reach', poseOpts: { dx: -30, dy: 20 }, gaze: [0.45, 0.2] }));
  q.talk(0.05, S.dur).expr('smile', 0, 0.1).head({ tilt: 5 }, 0.2, 0.5).pose('reach', 0.1, 0.4, { dx: -30, dy: 20 });
  d.expr('worried', 0.1, 0.4).expr('hope', 'sendirian', 0.5).look(-0.5, 0.1, 'sendirian', 0.3).head({ tilt: 5 }, 'sendirian', 0.5);
  S.cam.frame([q, d], { shot: 'ms', at: 0.34, move: 'in', amt: 0.07 });
  cutIn(S, '#fff4e2', 0.8);
};
scenes.q2b = (S) => { // "Ayo, kita berteman!" — Dimas stands up, takes her hand
  S.look('morning'); schoolYard(S, { benchX: 24, sky: ['#9ad4f7', '#eef9ff'] });
  const d = addDimas(S, D(22, { stance: 'sit', turn: -0.32, expr: 'hope', pose: 'chest', gaze: [-0.5, 0.1], tilt: -2 }));
  d.stance('stand', 0.12, 0.55).expr('smile', 'kita', 0.45).expr('grin', 'berteman', 0.4).pose('reach', 'Ayo', 0.4, { dx: -30, dy: 18 });
  const q = addQueena(S, Q(-28, { turn: 0.32, expr: 'grin', pose: 'reach', poseOpts: { dx: -30, dy: 20 }, gaze: [0.45, 0.15] }));
  q.talk(0.0, 1.7).head({ tilt: 5 }, 0.3, 0.5).pose('cheer', 'berteman', 0.45).expr('laugh', 'berteman', 0.4);
  d.head({ tilt: 4 }, 'berteman', 0.4);
  floatHearts(S, { n: 8, x: -2, y: -150, spread: 62, at: 'berteman', seed: 5 });
  S.callout('AYO, KITA BERTEMAN!', { at: 'berteman', y: 0.14, size: 0.07, color: '#ffe14d', stroke: 'rgba(150,32,42,0.95)' });
  S.cam.frame([q, d], { shot: 'mcu', at: 0.36, move: 'in', amt: 0.07 });
  cutIn(S, '#fff4e2', 0.8);
};

// -------- SCENE 5: A CHANGE OF HEART (42-52 s)
scenes.t3 = (S) => { // "Maaf ya, kami tidak akan mengulanginya."
  S.look('day'); schoolYard(S, { benchX: 150 });
  const k = addKira(S, K(-17, { flip: true, turn: 0.24, expr: 'sad', pose: 'chest', gaze: [-0.1, 0.85] }));
  const n = addDoni(S, N(16, { flip: true, turn: 0.22, expr: 'worried', pose: 'down', gaze: [-0.1, 0.85] }));
  k.talk(0.05, S.dur).head({ nod: 8, tilt: 5 }, 0.2, 0.5).expr('sad', 0, 0.1);
  n.head({ nod: 10, tilt: -4 }, 0.3, 0.6).pose('chest', 'maaf', 0.45).expr('sad', 'kami', 0.5).look(0, 0.8, 0.3);
  S.cam.frame([k, n], { shot: 'ms', at: 0.33, move: 'in', amt: 0.06 });
  cutIn(S, '#fff6e6', 0.8);
};
scenes.t3b = (S) => { // Dimas and Queena smile
  S.look('morning'); schoolYard(S, { benchX: 40, sky: ['#a7dbf8', '#f2fbff'] });
  const q = addQueena(S, Q(-27, { turn: 0.32, expr: 'smile', pose: 'chest', gaze: [0.45, 0.1] }));
  const d = addDimas(S, D(22, { turn: -0.3, expr: 'smile', pose: 'down', gaze: [-0.45, 0.1], blush: 0.5 }));
  d.expr('grin', 'mengulanginya', 0.4).head({ tilt: 4 }, 0.7, 0.5);
  q.expr('grin', 'mengulanginya', 0.4).head({ nod: 6 }, 0.5, 0.4).look(0.4, 0.1, 0.6);
  S.cam.frame([q, d], { shot: 'ms', at: 0.34, move: 'in', amt: 0.06 });
  cutIn(S, '#fff6e6', 0.8);
};
scenes.b1 = (S) => { // "Terima kasih, Queena."
  S.look('morning'); schoolYard(S, { benchX: 44, sky: ['#a7dbf8', '#f2fbff'] });
  const q = addQueena(S, Q(-23, { turn: 0.28, expr: 'grin', pose: 'chest', gaze: [0.45, 0.05] }));
  const d = addDimas(S, D(20, { turn: -0.28, expr: 'smile', pose: 'down', gaze: [-0.45, 0.05], blush: 0.62 }));
  d.talk(0.05, S.dur).head({ tilt: 6 }, 0.2, 0.4).expr('grin', 'kasih', 0.4);
  q.head({ nod: 6 }, 'kasih', 0.4).look(0.4, 0.05, 0.3);
  S.cam.frame([q, d], { shot: 'mcu', at: 0.35, move: 'in', amt: 0.08 });
  cutIn(S, '#fff6e6', 0.8);
};
scenes.q4 = (S) => { // "Ayo, kita bermain bersama!" — all four play together on the playground
  S.look('golden'); playgroundSet(S, { sky: ['#ffd08e', '#fff1d2'], sun: '#fff0c0', sunX: 0.22, bx: 6 });
  extras(S, [
    { x: -102, y: 10, s: 0.8, bun: true, pack: true, ph: 1.1 },
    { x: 96, y: 12, s: 0.82, skirt: false, ph: 3.0, laugh: true, face: -1 },
  ], { depth: 0.8, blur: 1.2 });
  const d = addDimas(S, D(-42, { turn: 0.2, expr: 'grin', pose: 'cheer', gaze: [0.3, -0.2] }));
  const n = addDoni(S, N(-70, { turn: 0.24, expr: 'laugh', pose: 'wave', gaze: [0.3, -0.2] }));
  const k = addKira(S, K(42, { flip: true, turn: 0.22, expr: 'grin', pose: 'cheer', gaze: [-0.3, -0.2] }));
  const q = addQueena(S, Q(0, { turn: 0, expr: 'grin', pose: 'wave', gaze: [0, 0] }));
  q.talk(0.05, S.dur).pose('cheer', 'bermain', 0.4, {}).expr('laugh', 'bersama', 0.4).head({ tilt: 4 }, 0.3, 0.4);
  d.pose('cheer', 'Ayo', 0.35).expr('laugh', 'bermain', 0.4);
  n.pose('hips', 'bermain', 0.4).expr('grin', 'bersama', 0.4);
  k.pose('hands-up', 'bermain', 0.4).expr('laugh', 'bersama', 0.4).head({ tilt: -4 }, 0.3, 0.4);
  // a colourful ball hopping above the friends
  S.layer(1.05, (c, t) => {
    const u = ((t + 0.15) % 1.05) / 1.05, x = lerp(44, -44, u), y = -150 - Math.sin(u * Math.PI) * 108;
    c.save(); c.translate(x, y); c.rotate(t * 4.2);
    paint(c, circle(0, 0, 11), { fill: '#ff6f61', ink: 1.0, inkColor: '#7a2a22', shade: 0.35, soft: 0 });
    for (const [col, a0] of [['#ffd166', -0.4], ['#5bc8e8', 1.2], ['#ffffff', 2.8]]) { c.save(); c.rotate(a0); c.beginPath(); c.ellipse(-4.5, 0, 4.2, 9.0, 0, 0, Math.PI * 2); c.fillStyle = col; c.globalAlpha = 0.9; c.fill(); c.restore(); }
    c.restore();
  });
  S.fx('glints', { count: 8, area: [-90, -190, 90, -50], size: 4.2, rate: 1.2, amt: 0.9, color: '#fff6cf' });
  S.fx('shafts', { x: -90, y: -320, angle: 24, len: 520, w: 100, spread: 0.8, count: 4, color: '#ffe6b0', amt: 0.2, blur: 3 });
  S.captions({ y: 0.7 });
  S.cam.frame([d, n, k, q], { shot: 'fs', fill: 0.56, at: 0.6, move: 'in', amt: 0.05 });
  cutIn(S, '#fff2d6', 0.85);
};

// -------- SCENE 6: THE FINAL MESSAGE (52-60 s)
scenes.q3 = (S) => { // "Yuk, hentikan bullying!"
  S.look('golden'); playgroundSet(S, { sky: ['#ffd08e', '#fff1d2'], sun: '#fff0c0', sunX: 0.2, bx: 0 });
  const q = addQueena(S, Q(0, { turn: 0, expr: 'determined', pose: 'down', gaze: [0, 0] }));
  q.talk(0.05, S.dur).pose('fist', 'hentikan', 0.4).expr('smile', 'bullying', 0.45).head({ tilt: -2 }, 0.2, 0.4).head({ tilt: 3 }, 'bullying', 0.5);
  S.callout('STOP BULLYING!', { at: 'hentikan', y: 0.145, size: 0.13, color: '#ffe14d', stroke: 'rgba(125,20,32,0.96)' });
  S.fx('glints', { count: 8, area: [-80, -200, 80, -50], size: 4.6, rate: 1.1, amt: 0.95, color: '#fff6cf' });
  S.fx('shafts', { x: -85, y: -320, angle: 24, len: 520, w: 100, spread: 0.8, count: 4, color: '#ffe6b0', amt: 0.22, blur: 3 });
  S.cam.frame(q, { shot: 'mcu', at: 0.36, move: 'in', amt: 0.1 });
  cutIn(S, '#fff2d6', 0.85);
};
scenes.q3b = (S) => { // "Jadilah teman yang baik, bukan orang yang menyakiti!" + final message card
  S.look('golden'); playgroundSet(S, { sky: ['#ffcf8a', '#fff2d6'], sun: '#fff0c0', sunX: 0.24, bx: 8 });
  extras(S, [
    { x: -100, y: 12, s: 0.82, bun: true, pack: true, ph: 0.5, wave: true },
    { x: 92, y: 13, s: 0.84, skirt: false, ph: 2.2, laugh: true, face: -1 },
    { x: 108, y: 16, s: 0.78, bun: true, ph: 4.1, wave: true, face: -1 },
  ], { depth: 0.8, blur: 1.4 });
  const d = addDimas(S, D(-42, { turn: 0.22, expr: 'grin', pose: 'cheer', gaze: [0.3, 0.1] }));
  const n = addDoni(S, N(-78, { turn: 0.26, expr: 'laugh', pose: 'wave', gaze: [0.3, 0.1] }));
  const k = addKira(S, K(42, { flip: true, turn: 0.22, expr: 'grin', pose: 'cheer', gaze: [-0.3, 0.1] }));
  const q = addQueena(S, Q(0, { turn: 0, expr: 'smile', pose: 'wave', gaze: [0, 0] }));
  q.talk(0.05, 3.85).expr('grin', 'baik', 0.4).pose('fist', 'menyakiti', 0.45).head({ tilt: 4 }, 0.3, 0.5).head({ tilt: -3 }, 2.2, 0.5);
  d.pose('wave', 0.4, 0.4).expr('laugh', 1.4, 0.4);
  n.pose('cheer', 0.8, 0.4).head({ tilt: 4 }, 0.5, 0.4);
  k.pose('wave', 1.2, 0.4).expr('laugh', 1.9, 0.4);
  floatHearts(S, { n: 10, x: -6, y: -130, spread: 78, color: '#ff7d95', seed: 11 });
  S.fx('glints', { count: 10, area: [-95, -190, 95, -50], size: 4.6, rate: 1.2, amt: 0.95, color: '#fff6cf' });
  S.fx('shafts', { x: -85, y: -320, angle: 24, len: 540, w: 110, spread: 0.85, count: 4, color: '#ffe6b0', amt: 0.24, blur: 3 });
  S.captions({ hide: true });
  S.layer(9.5, (c, t) => drawFinalCard(c, S, t), { screen: true, post: true });
  S.cam.frame([d, n, k, q], { shot: 'fs', fill: 0.54, at: 0.675, move: 'out', amt: 0.045 });
  cutIn(S, '#fff2d6', 0.85, { fadeOut: false });
};
