/* Karte "Geschenkfabrik": Halle mit Produktion hinter Glas, Greifarme an der Decke, Hof und Rentierstall.
   Die Karte ist links und rechts gespiegelt, damit Rot (links, x < 0) und Blau (rechts, x > 0) gleich gute Karten haben.
   K enthält die Werkzeuge aus index.html (Three.js, add, Materialien, bakeWorld, glow). */
window.Fabrik = K => {
  const { T, add, M, box, sph, low, con, cyl, SN, RED, PINE, WOOD, DARK, LIT, GOLD, SKIN, BEARD, glow, bakeWorld, tree } = K;
  const g = new T.Group(), w = new T.Group(), air = new T.Group(), glassW = new T.Group(), obs = [], anim = [];
  const CREAM = M(0xf3dfbc), GREEN = M(0x1f7354), STEEL = M(0x9aa3b8), BELT = M(0x3a3450), TIN = M(0x6d6478), HAY = M(0xe8b84a), BARN = M(0xa8342f), BROWN = M(0x8a5a3a), FUR = M(0xb9835a), BLUE = M(0x2f6fd6), KRAFT = M(0xc79a63), WHITE = M(0xfbfdff);
  const GLASS = new T.MeshLambertMaterial({ color: 0xbfe4ff, transparent: true, opacity: .2, depthWrite: false });
  const PI = Math.PI, H = 9.5;
  const block = (x, z, wd, d, h, more) => obs.push({ x, z, hx: wd / 2, hz: d / 2, h, ...more });
  const both = f => { f(-1); f(1); };

  /* ---- Boden der Halle: Fliesen mit roter und blauer Seite ---- */
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 720; const c = cv.getContext('2d');
  for (let i = 0; i < 27; i++) for (let j = 0; j < 18; j++) {
    const x = (i - 13) * 2, side = x < -16 ? 0 : x > 16 ? 1 : 2, odd = (i + j) % 2;
    c.fillStyle = [['#e79a92', '#d97e78'], ['#9db9ee', '#82a3e4'], ['#f4e3c6', '#e6cfa8']][side][odd]; c.fillRect(i * 40, j * 40, 40, 40);
  }
  c.fillStyle = '#ffcc3d'; for (const x of [-12.5, 12.5]) for (const z of [-19, -7]) { const X = (x + 27) * 20, Z = (z + 27) * 20; c.fillRect(X - 26, Z - 90, 4, 180); c.fillRect(X + 22, Z - 90, 4, 180); }
  c.lineWidth = 6; c.strokeStyle = '#fff'; both(s => { c.beginPath(); c.moveTo(540 + s * 340, 0); c.lineTo(540 + s * 340, 720); c.stroke(); });
  const fl = new T.Mesh(new T.PlaneGeometry(54, 36, 54, 36).rotateX(-PI / 2), new T.MeshLambertMaterial({ map: new T.CanvasTexture(cv) })); fl.position.set(0, .03, -9); fl.receiveShadow = true; g.add(fl);

  const sign = (txt, wd, h, bg, fg, x, y, z, ry = 0) => {
    const k = document.createElement('canvas'); k.width = 1024; k.height = Math.round(1024 * h / wd); const q = k.getContext('2d');
    q.fillStyle = bg; q.fillRect(0, 0, k.width, k.height); q.strokeStyle = fg; q.lineWidth = k.height * .06; q.strokeRect(k.height * .08, k.height * .08, k.width - k.height * .16, k.height * .84);
    let s = k.height * .6; do { q.font = `${s}px "Titan One",Nunito,sans-serif`; s *= .94; } while (q.measureText(txt).width > k.width * .88);
    q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, k.width / 2, k.height * .53);
    const m = new T.Mesh(new T.PlaneGeometry(wd, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(k) })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m);
  };

  /* ---- Aussenwände, Dach, Balken ---- */
  both(s => {
    block(s * 27.5, -9, 1, 36, H + 1); add(w, box, CREAM, s * 27.5, 5.4, -9, 1, 8.2, 36.8); add(w, box, GREEN, s * 27.45, .75, -9, 1.1, 1.5, 36.8); add(w, box, RED, s * 27.4, 1.6, -9, 1.1, .2, 36.8);
    for (let z = -24; z <= 6; z += 6) add(w, box, RED, s * 26.9, 4.7, z, .35, 9.4, .5);
  });
  sign('ROT', 5, 2, '#d3202f', '#ffffff', -26.7, 5.6, -15, PI / 2); sign('BLAU', 5, 2, '#2f6fd6', '#ffffff', 26.7, 5.6, -15, -PI / 2);
  // Nordwand mit langem Fenster zur Packstrasse
  block(0, -27.5, 56, 1, H + 1); add(w, box, GREEN, 0, .55, -27.45, 55, 1.1, 1.1); add(w, box, RED, 0, 1.15, -27.4, 55, .16, 1.2); add(w, box, CREAM, 0, 6.9, -27.5, 55, 5.4, 1);
  for (let x = -24; x <= 24; x += 6) add(w, box, RED, x, 4.7, -27, .5, 9.4, .4);
  add(glassW, box, GLASS, 0, 2.7, -27.3, 54, 3, .06);
  add(w, box, KRAFT, 0, .02, -30.6, 55, .1, 6); add(w, box, WOOD, 0, .4, -31.1, 53, .75, 1.3); for (const z of [-15.2, -12.8]) add(w, box, WOOD, 0, 1.2, z, 11.5, .4, 1); add(w, box, M(0x7a3f58), 0, 3, -33.6, 55, 6, .4); add(w, box, WOOD, 0, 4.6, -30.6, 55, .2, 6); both(s => add(w, box, CREAM, s * 27.4, 2.5, -30.6, .4, 5, 6));
  for (let i = -4; i <= 4; i++) { add(w, box, LIT, i * 6, 4.35, -30.6, 2.2, .12, .5); for (let k = 0; k < 3; k++) add(w, box, [RED, PINE, BLUE, GOLD][(i + k + 8) % 4], i * 6 - 1 + k, 2.2 + k % 2 * .3, -33.1, .8, .8 + k % 2 * .3, .7); add(w, box, WOOD, i * 6, 1.75, -33.1, 4, .1, .8); }
  // Südwand mit drei Toren zum Hof
  for (const [a, b] of [[-28, -19.5], [-14.5, -3], [3, 14.5], [19.5, 28]]) { const m = (a + b) / 2, l = b - a; block(m, 9, l, .8, H + 1); add(w, box, CREAM, m, 5.4, 9, l, 8.2, .8); add(w, box, GREEN, m, .75, 9, l, 1.5, .9); add(w, box, RED, m, 1.6, 9, l, .2, .95);
    if (l > 9) for (const o of [-3.2, 0, 3.2]) { add(w, box, WHITE, m + o, 4, 9, 2, 2.4, .95); add(w, box, LIT, m + o, 4, 9, 1.7, 2.1, 1); add(w, box, WHITE, m + o, 4, 9, .1, 2.1, 1.05); add(w, box, WHITE, m + o, 4, 9, 1.7, .1, 1.05); add(w, box, SN, m + o, 2.75, 9.55, 2.3, .22, .4); } }
  for (const x of [-17, 0, 17]) { const l = x ? 5 : 6; add(w, box, CREAM, x, 7.2, 9, l, 4.6, .8); add(w, box, RED, x, 4.95, 9, l + .4, .3, 1);
    for (const s of [-1, 1]) for (let k = 0; k < 10; k++) add(w, cyl, k % 2 ? RED : WHITE, x + s * (l / 2 + .05), .25 + k * .5, 9.65, .22, .5, .22); }
  sign('SANTAS GESCHENKFABRIK', 13, 2.1, '#1f7354', '#fff3d6', 0, 7.6, 9.45);
  sign('ZUM HOF', 4, 1, '#d3202f', '#ffffff', 0, 6, 8.55, PI);
  add(air, box, CREAM, 0, H + .15, -12, 55.5, .3, 43); add(air, box, SN, 0, H + .6, -12, 57, .6, 44.5);
  for (let i = 0; i < 24; i++) add(air, low, SN, -27 + i * 2.35, H + .45, 10.2, 1.4, .5, .6, 0, i);
  for (const x of [-20, 20]) { for (let k = 0; k < 5; k++) add(air, cyl, k % 2 ? WHITE : RED, x, H + 1.3 + k * 1.1, -2, 1.2, 1.1, 1.2); add(air, cyl, SN, x, H + 6.4, -2, 1.4, .3, 1.4); }
  for (let z = -24; z <= 6; z += 6) add(air, box, RED, 0, H - .25, z, 54, .45, .4);
  for (const x of [-20, -7, 7, 20]) for (const z of [-21, -3]) { add(air, cyl, DARK, x, 8.5, z, .04, 1.6, .04); add(air, con, PINE, x, 7.75, z, .75, .55, .75); add(air, sph, LIT, x, 7.5, z, .26); glow(x, 7.4, z, 3.6, 0xffb050, g); }

  /* ---- Packraum in der Mitte, rundum verglast ---- */
  block(0, -14, 14, 9, 4.3); add(w, box, GREEN, 0, .5, -14, 14, 1, 9); add(w, box, KRAFT, 0, 1.02, -14, 13.6, .08, 8.6); add(w, box, RED, 0, 4.25, -14, 14.4, .3, 9.4); add(w, box, WHITE, 0, 4.45, -14, 14.2, .12, 9.2);
  for (const x of [-7, -2.33, 2.33, 7]) for (const z of [-18.5, -9.5]) add(w, box, RED, x, 2.5, z, .22, 3.4, .22); for (const x of [-7, 7]) add(w, box, RED, x, 2.5, -14, .22, 3.4, .22);
  both(s => { add(glassW, box, GLASS, 0, 2.6, -14 + s * 4.5, 14, 3.1, .05); add(glassW, box, GLASS, s * 7, 2.6, -14, .05, 3.1, 9); });
  sign('PACKRAUM', 5, .9, '#d3202f', '#fff3d6', 0, 4.95, -9.4); sign('PACKRAUM', 5, .9, '#d3202f', '#fff3d6', 0, 4.95, -18.6, PI);
  for (const z of [-16.4, -11.6]) { add(w, box, TIN, 0, 1.35, z, 12.6, .6, .9); add(w, box, BELT, 0, 1.68, z, 12.6, .08, .8); add(w, box, STEEL, 0, 2.25, z, 1.5, 1.3, 1.15); add(w, box, RED, 0, 2.95, z, 1.7, .15, 1.3); both(s => add(w, box, DARK, s * .76, 2.05, z, .04, .7, .7)); add(w, sph, LIT, 0, 3.15, z, .16); }
  add(w, box, LIT, 0, 4.05, -14, 8, .08, .4); glow(0, 3.6, -14, 7, 0xffc070, g);

  /* ---- Rote und blaue Seite, Deckung ---- */
  both(s => {
    const C = s < 0 ? RED : BLUE;
    for (const z of [-19, -7]) { block(s * 12.5, z, 1.7, 8, 1.05, { belt: s * (z < -10 ? 1 : -1) * 1.7 }); add(w, box, TIN, s * 12.5, .45, z, 1.5, .9, 7.9); add(w, box, BELT, s * 12.5, .98, z, 1.5, .12, 8); both(q => add(w, box, C, s * 12.5 + q * .82, .92, z, .12, .22, 8)); for (let k = -3; k <= 3; k += 2) add(w, box, DARK, s * 12.5, .2, z + k, 1.7, .4, .3); }
    for (const z of [-20.5, -3.5]) { block(s * 18.8, z, 1.4, 6, 3.4); for (const y of [.1, 1.15, 2.2, 3.3]) add(w, box, WOOD, s * 18.8, y, z, 1.4, .12, 6); both(q => add(w, box, WOOD, s * 18.8, 1.7, z + q * 2.95, 1.4, 3.4, .14)); add(w, box, WOOD, s * 18.8, 1.7, z, .08, 3.2, 5.9);
      for (let i = 0; i < 21; i++) { const a = (i * 7 + (z < -10 ? 3 : 0)) % 5, y = [.16, 1.21, 2.26][i % 3], zz = z - 2.4 + (i / 3 | 0) * .8, q = i % 2 ? .33 : -.33, m = [RED, BLUE, GOLD, PINE, M(0x7a49b8)][a]; if (a === 0) add(w, sph, m, s * 18.8 + q, y + .3, zz, .3); else if (a === 1) { add(w, box, m, s * 18.8 + q, y + .25, zz, .5, .3, .55); add(w, box, m, s * 18.8 + q, y + .5, zz - .1, .4, .25, .25); for (const o of [-.18, .18]) add(w, cyl, DARK, s * 18.8 + q, y + .1, zz + o, .1, .56, .1, 0, 0, PI / 2); } else if (a === 2) { add(w, sph, KRAFT, s * 18.8 + q, y + .25, zz, .24, .27, .2); add(w, sph, KRAFT, s * 18.8 + q, y + .6, zz, .18); both(e => add(w, sph, KRAFT, s * 18.8 + q, y + .74, zz + e * .13, .07)); } else add(w, box, m, s * 18.8 + q, y + .28, zz, .5, .52, .5); } }
    block(s * 22.4, -12, 1, 5.4, 1.15); for (let k = -2; k <= 2; k++) { add(w, box, C, s * 22.4, .55, -12 + k * 1.08, .96, 1.1, 1); add(w, box, WHITE, s * 22.4, .55, -12 + k * 1.08, .98, 1.12, .18); add(w, box, WHITE, s * 22.4, .55, -12 + k * 1.08, .2, 1.12, 1.02); }
    gift(s * 5.4, -4.2, 1.7, C, GOLD); gift(s * 7, -3.6, 1.1, PINE, WHITE); gift(s * 8.6, -24, 1.6, C, WHITE); gift(s * 23.4, -2.5, 1.5, C, GOLD); gift(s * 22.6, -21.5, 1.2, PINE, GOLD); gift(s * 9.4, 4.6, 1.5, C, GOLD); gift(s * 14, 3.4, 1.1, M(0x7a49b8), WHITE);
    both(q => add(w, cyl, C, s * 26.6, 7.6, -15 + q * 3.4, .06, 2.4, .06)); add(w, box, C, s * 21.8, .035, -12, .3, .02, 30);
    // Hof
    block(s * 5.8, 13.4, 2.4, 1.2, 1.1); add(w, box, HAY, s * 5.8, .5, 13.4, 2.4, 1, 1.2); for (const o of [-.6, .6]) add(w, box, BROWN, s * 5.8 + o, .51, 13.4, .1, 1.03, 1.23); add(w, low, SN, s * 5.8, 1.02, 13.4, 1.2, .12, .55);
    snow(s * 20, 20.5, 5, 1); snow(s * 11.8, 23, 1, 4);
    block(s * 14, 14.4, 2, 4.2, 1.2); sleigh(s * 14, 14.4, C);
    obs.push({ x: s * 23.6, z: 12.6, r: .5, h: 5 }); tree(s * 23.6, 12.6, 1.5, w); obs.push({ x: s * 24, z: 24.4, r: .5, h: 5 }); tree(s * 24, 24.4, 1.8, w);
    obs.push({ x: s * 10.4, z: 11.2, r: .25, h: 4 }); add(w, cyl, DARK, s * 10.4, 1.7, 11.2, .09, 3.4, .09); add(w, box, LIT, s * 10.4, 3.6, 11.2, .45, .6, .45); add(w, con, DARK, s * 10.4, 4.05, 11.2, .45, .35, .45); glow(s * 10.4, 3.6, 11.2, 3.4, 0xffa040, g);
    for (let z = 10; z <= 27; z += 1.5) { add(w, box, RED, s * 27.6, .5, z, .22, 1, .22); add(w, sph, SN, s * 27.6, 1.05, z, .2); } add(w, box, SN, s * 27.6, .7, 18.5, .12, .14, 17);
  });
  for (let x = -27; x <= 27; x += 1.5) { add(w, box, RED, x, .5, 27.9, .22, 1, .22); add(w, sph, SN, x, 1.05, 27.9, .2); } add(w, box, SN, 0, .7, 27.9, 55, .14, .12);
  bench(0, -23.2); bench(0, 3.6);
  function bench(x, z) { block(x, z, 5.6, 1.3, 1.1); add(w, box, WOOD, x, 1, z, 5.6, .2, 1.3); both(s => add(w, box, WOOD, x + s * 2.4, .45, z, .3, .9, 1.1)); add(w, box, KRAFT, x, .4, z, 4.4, .7, .9); add(w, cyl, RED, x - 1.6, 1.25, z, .16, .9, .16, 0, 0, PI / 2); add(w, cyl, GOLD, x - .2, 1.2, z + .2, .1, .8, .1, 0, .5, PI / 2); add(w, box, PINE, x + 1.5, 1.3, z, .5, .4, .5); }
  function gift(x, z, s, m, rb) { block(x, z, s, s, s); add(w, box, m, x, s / 2, z, s); add(w, box, rb, x, s / 2, z, s * 1.02, s * 1.02, s * .2); add(w, box, rb, x, s / 2, z, s * .2, s * 1.02, s * 1.02); both(q => add(w, sph, rb, x + q * .2 * s, s * 1.08, z, .2 * s, .12 * s, .12 * s, 0, 0, -q * .5)); }
  function snow(x, z, wd, d) { block(x, z, wd, d, 1.15); add(w, box, SN, x, .5, z, wd, 1, d); const n = Math.ceil(Math.max(wd, d) / .8); for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5; add(w, low, SN, x + (wd > d ? t * wd : 0), .9, z + (wd > d ? 0 : t * d), wd > d ? .56 : .47, .32, wd > d ? .47 : .56); } }
  function sleigh(x, z, m) { add(w, box, m, x, .7, z + .1, 1.5, .55, 3); add(w, box, m, x, 1.05, z + 1.5, 1.5, .9, .3, -.25); add(w, box, m, x, .95, z - 1.5, 1.4, .5, .25, .5); add(w, box, GOLD, x, 1, z + .1, 1.6, .08, 3.05); add(w, sph, BROWN, x, 1, z + .8, .6, .55, .6); both(s => { add(w, box, GOLD, x + s * .65, .12, z, .1, .1, 3.8); add(w, cyl, GOLD, x + s * .65, .42, z - 2, .06, .7, .06, -.7); both(q => add(w, cyl, GOLD, x + s * .65, .3, z + q, .05, .4, .05)); }); }

  /* ---- Stall mit den Rentieren ---- */
  for (const [x, z, a, b] of [[0, 26.6, 17, .4], [-5.4, 17.5, 6.2, .4], [5.4, 17.5, 6.2, .4], [-8.5, 24.4, .4, 4.6], [8.5, 24.4, .4, 4.6], [-8.5, 18, .4, 1], [8.5, 18, .4, 1]]) { block(x, z, a, b, 5); add(w, box, BARN, x, 2.4, z, a, 4.8, b); }
  both(s => { add(w, box, BARN, s * 8.5, 4.2, 20.3, .4, 1.4, 4.4); add(w, box, WHITE, s * 8.5, 3.5, 20.3, .5, .2, 3.8); add(w, box, WHITE, s * 2.35, 2, 17.5, .22, 4, .5); for (const o of [4, 6.6]) add(w, box, WHITE, s * o, 1.6, 17.28, .14, 2.6, .1, 0, 0, s * .7); });
  add(w, box, BARN, 0, 4.4, 17.5, 4.8, .8, .4); add(w, box, WHITE, 0, 3.95, 17.5, 4.9, .2, .5);
  const gab = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-8.7, 0), new T.Vector2(8.7, 0), new T.Vector2(0, 3.6)]), { depth: .35, bevelEnabled: false }); add(w, gab, BARN, 0, 4.8, 17.3); add(w, gab, BARN, 0, 4.8, 26.4);
  both(s => { add(air, box, WOOD, s * 4.6, 6.5, 22, 10.1, .2, 10.6, 0, 0, -s * .39); add(air, box, SN, s * 4.7, 6.78, 22, 10.4, .34, 11, 0, 0, -s * .39); });
  sign('RENTIERSTALL', 6, 1.2, '#fff3d6', '#a8342f', 0, 6.1, 17.2, PI);
  add(w, box, HAY, 0, .03, 22, 16.6, .06, 8.6); add(w, sph, LIT, 0, 4.1, 20.5, .22); glow(0, 4.1, 20.5, 5, 0xffb050, g);
  block(0, 24.7, 16.6, 3.6, 2.3); add(w, box, BROWN, 0, 1.15, 22.9, 16.6, .14, .14); add(w, box, BROWN, 0, .6, 22.9, 16.6, .14, .14); for (let i = 0; i <= 6; i++) { add(w, box, BROWN, -8.3 + i * 2.77, .7, 22.9, .2, 1.4, .2); if (i && i < 6) add(w, box, BROWN, -8.3 + i * 2.77, .6, 24.7, .1, 1.1, 3.4); }
  // Mein eigenes Leitren: Köbi mit Treichel, Blumenkranz und Lichterkette im Geweih, wie beim Alpaufzug
  ['Vreni', 'Hansli', 'Köbi', 'Rösli', 'Fritzli', 'Trudi'].forEach((n, i) => { const x = -6.92 + i * 2.77, star = n === 'Köbi'; deer(x, 24.9, star); sign(n, 1.5, .42, star ? '#ffcc3d' : '#fff3d6', '#5a3420', x, .9, 22.78, PI); });
  function deer(x, z, star) {
    const b = new T.Group(); b.position.set(x, 0, z); w.add(b); const m = star ? M(0xa0683f) : FUR;
    add(b, sph, m, 0, 1.05, .1, .42, .42, .75); add(b, sph, WHITE, 0, .95, .72, .26, .24, .2); add(b, sph, WHITE, 0, 1.2, .85, .09); for (const s of [-1, 1]) for (const q of [-.4, .5]) { add(b, cyl, m, s * .22, .4, q, .075, .8, .075); add(b, cyl, DARK, s * .22, .06, q, .085, .12, .085); }
    add(b, cyl, m, 0, 1.4, -.6, .17, .7, .17, -.5);
    const hd = new T.Group(), hs = new T.Group(); add(hs, sph, m, 0, 0, 0, .22, .23, .26); add(hs, sph, WHITE, 0, -.08, -.28, .13, .12, .16); add(hs, sph, DARK, 0, -.05, -.44, .055, .045, .04); both(s => { add(hs, sph, DARK, s * .13, .07, -.19, .035); add(hs, sph, m, s * .26, .12, .06, .13, .06, .05, 0, 0, s * .4); add(hs, cyl, BROWN, s * .16, .4, .08, .03, .5, .03, 0, 0, -s * .35); add(hs, cyl, BROWN, s * .33, .62, .04, .025, .36, .025, -.3, 0, -s * .7); add(hs, cyl, BROWN, s * .2, .68, .1, .025, .3, .025, .3, 0, s * .25); });
    if (star) { add(hs, new T.TorusGeometry(.24, .06, 6, 16), PINE, 0, -.05, .16, 1, 1, 1, .3); for (let i = 0; i < 8; i++) add(hs, sph, [RED, WHITE, GOLD][i % 3], Math.cos(i * .785) * .26, -.05 + Math.sin(i * .785) * .26, .12, .06); add(b, box, GOLD, 0, .98, -.82, .3, .34, .24); add(b, cyl, BROWN, 0, 1.25, -.72, .24, .07, .24, -.5); }
    bakeWorld(hs, hd); hd.position.set(x, 1.85, z - .82); g.add(hd); if (star) for (let i = 0; i < 6; i++) glow((i % 2 ? .3 : -.3) * (.7 + i * .08), .3 + i * .09, .05, .28, [0xffd060, 0x7fd0ff, 0x9dff9d][i % 3], hd);
    const o = x * 1.7; anim.push(t => { const eat = Math.sin(t * .35 + o) > .55 ? 1 : 0; hd.userData.e = (hd.userData.e || 0) + (eat - (hd.userData.e || 0)) * .04; const e = hd.userData.e; hd.position.y = 1.85 - e * .75; hd.position.z = z - .82 - e * .12; hd.rotation.set(-e * .7 + Math.sin(t * (e > .5 ? 7 : 1.3) + o) * .06, Math.sin(t * .5 + o) * .4 * (1 - e), 0); });
  }

  /* ---- Santa schaut aus dem Büro über der Packstrasse zu ---- */
  { const s = new T.Group(); s.position.set(0, 1.1, -29.2); w.add(s); add(s, sph, RED, 0, .55, 0, .62, .65, .5); add(s, cyl, DARK, 0, .45, 0, .63, .14, .52); add(s, box, GOLD, 0, .45, .5, .22, .2, .06); add(s, sph, SKIN, 0, 1.4, 0, .32); add(s, sph, BEARD, 0, 1.18, .16, .33, .32, .22); add(s, sph, SKIN, 0, 1.4, .32, .07); both(q => { add(s, sph, DARK, q * .12, 1.48, .28, .035); add(s, sph, BEARD, q * .1, 1.3, .32, .12, .05, .05); }); add(s, cyl, WHITE, 0, 1.6, 0, .34, .12, .34); add(s, con, RED, .06, 1.9, 0, .28, .6, .28, 0, 0, -.25); add(s, sph, WHITE, .2, 2.17, 0, .09); add(s, cyl, RED, -.55, .7, .15, .13, .6, .13, .5, 0, .4);
    const a = new T.Group(); a.position.set(.5, 1.95, -29.15); add(a, cyl, RED, 0, .3, 0, .12, .6, .12); add(a, cyl, WHITE, 0, .6, 0, .14, .1, .14); add(a, sph, WHITE, 0, .74, 0, .14); g.add(a); anim.push(t => { a.rotation.z = -.55 + Math.sin(t * 5) * .28 * (Math.sin(t * .7) > -.2 ? 1 : .1); }); }

  /* ---- Feste Türen für die bösen Wichtel (Solo) ---- */
  const doors = [[-26.2, -5.5, PI / 2], [26.2, -5.5, -PI / 2], [-15.4, -26.2, 0], [15.4, -26.2, 0], [-26.4, 17, PI / 2], [26.4, 17, -PI / 2]].map(([x, z, ry]) => {
    const d = new T.Group(); d.position.set(x - Math.sin(ry) * .55, 0, z - Math.cos(ry) * .55); d.rotation.y = ry; const f = new T.Group(); d.add(f); const st = new T.Group();
    add(st, box, DARK, 0, 1.25, -.05, 2.2, 2.5, .3); both(s => add(st, box, GOLD, s * 1.15, 1.3, .1, .25, 2.6, .4)); add(st, box, GOLD, 0, 2.65, .1, 2.6, .3, .4); add(st, sph, M(0xff3b3b, 0xaa1111), 0, 3, .1, .2); add(st, con, RED, 0, 3.35, .05, .5, .7, .3); bakeWorld(st, f);
    const p = [-1, 1].map(s => add(d, box, M(0x7a49b8), s * .5, 1.22, .14, 1, 2.44, .1)); const gl = glow(0, 1.4, .35, 3.4, 0xff4060, d); g.add(d); const o = { x, z, ry, open: 0 };
    anim.push((t, dt) => { o.open = Math.max(0, o.open - dt); const k = Math.min(1, o.open * 2.2); p.forEach((m, i) => { m.position.x = (i ? 1 : -1) * (.5 + k * .46); m.scale.x = 1 - k * .85; }); gl.material.opacity = .25 + k * .75; }); return o; });

  /* ---- Alles Unbewegte zusammenfassen ---- */
  bakeWorld(w, g); bakeWorld(air, g, true); bakeWorld(glassW, g, true);

  /* ---- Fliessbänder und Geschenke ---- */
  const PAL = [0xd3202f, 0x2f6fd6, 0x1c8a5c, 0x7a49b8, 0xf0a02a].map(x => new T.Color(x)), RAW = new T.Color(0xc79a63), lines = [];
  both(s => { for (const z of [-19, -7]) lines.push({ x: s * 12.5, z, len: 8, y: 1.04, v: s * (z < -10 ? 1 : -1) * 1.7, n: 4, s: .62, axis: 'z', no: 1 }); });
  lines.push({ x: 0, z: -29.9, len: 52, y: 1.16, v: 1.5, n: 26, s: .62, axis: 'x', wrap: 1 }, { x: 0, z: -16.4, len: 12.4, y: 1.72, v: 1, n: 9, s: .5, axis: 'x', wrap: 1 }, { x: 0, z: -11.6, len: 12.4, y: 1.72, v: -1, n: 9, s: .5, axis: 'x', wrap: 1 });
  add(g, box, TIN, 0, .6, -29.9, 53, 1, .9); add(g, box, BELT, 0, 1.12, -29.9, 53, .08, .8);
  const N = lines.reduce((a, l) => a + l.n, 0) + 5, bx = new T.InstancedMesh(box, new T.MeshLambertMaterial({ color: 0xffffff }), N), r1 = new T.InstancedMesh(box, WHITE, N), r2 = new T.InstancedMesh(box, WHITE, N); for (const m of [bx, r1, r2]) { m.frustumCulled = false; g.add(m); }
  const mt = new T.Matrix4(), set = (i, x, y, z, s, col, rib) => { mt.makeScale(s, s, s).setPosition(x, y + s / 2, z); bx.setMatrixAt(i, mt); bx.setColorAt(i, col); const k = rib ? 1 : 0; mt.makeScale(s * 1.03 * k, s * 1.03 * k, s * .22 * k).setPosition(x, y + s / 2, z); r1.setMatrixAt(i, mt); mt.makeScale(s * .22 * k, s * 1.03 * k, s * 1.03 * k).setPosition(x, y + s / 2, z); r2.setMatrixAt(i, mt); };
  // Arbeiter: viele gleiche Wichtel, darum als Instanzen
  const W = []; for (let i = 0; i < 13; i++) W.push([-24 + i * 4, .78, -30.75, 0, 1.2]); for (const x of [-5, -3, 3, 5]) { W.push([x, 1.42, -15.1, PI, 1.05]); W.push([x, 1.42, -12.9, 0, 1.05]); }
  const part = (geo, m) => { const o = new T.InstancedMesh(geo, m, W.length * 2); o.frustumCulled = false; g.add(o); return o; }, pBody = part(con, M(0x2f8f5f)), pHat = part(con, RED), pHead = part(sph, SKIN), pBeard = part(sph, WHITE), pHand = part(sph, WHITE), pBrim = part(cyl, WHITE), qq = new T.Quaternion(), vv = new T.Vector3(), ss = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  const put = (m, i, wk, x, y, z, a, b, d) => { const cs = Math.cos(wk[3]), sn = Math.sin(wk[3]), k = wk[4]; qq.setFromAxisAngle(UP, wk[3]); vv.set(wk[0] + (x * cs + z * sn) * k, wk[1] + y * k, wk[2] + (-x * sn + z * cs) * k); ss.set(a * k, b * k, d * k); mt.compose(vv, qq, ss); m.setMatrixAt(i, mt); };
  for (const m of [pBody, pHat, pHead, pBeard, pBrim]) m.count = W.length;

  /* ---- Greifarme an der Decke ---- */
  const arms = [[-12.5, -7, 1.1, -5.4, -4.2, 1.75, 0], [12.5, -7, 1.1, 5.4, -4.2, 1.75, .5], [-12.5, -19, 1.1, -8.6, -24, 1.65, .3], [12.5, -19, 1.1, 8.6, -24, 1.65, .8], [-23.4, -2.5, 1.55, 23.4, -2.5, 1.55, .15]].map(([ax, az, ay, bx2, bz, by, off], i) => {
    const len = Math.hypot(bx2 - ax, bz - az), ra = new T.Group(); add(ra, box, STEEL, (ax + bx2) / 2, 8.75, (az + bz) / 2, len + 1.6, .22, .3, 0, -Math.atan2(bz - az, bx2 - ax)); bakeWorld(ra, g, true);
    const a = new T.Group(), top = new T.Group(); add(top, box, GOLD, 0, 8.45, 0, .8, .4, .7); add(top, sph, M(0xff3b3b, 0xaa1111), 0, 8.2, .3, .09); bakeWorld(top, a, true); const rope = add(a, cyl, DARK, 0, 7, 0, .035, 1, .035), hand = new T.Group(); a.add(hand); const hs = new T.Group(); add(hs, cyl, TIN, 0, .32, 0, .22, .3, .22); add(hs, box, GOLD, 0, .16, 0, .5, .1, .5); bakeWorld(hs, hand, true);
    const cl = [0, 1, 2, 3].map(k => { const f = new T.Group(); f.rotation.y = k * PI / 2; hand.add(f); const j = new T.Group(); j.position.set(.22, .12, 0); f.add(j); add(j, box, STEEL, .1, -.16, 0, .07, .42, .12, 0, 0, .5); add(j, box, STEEL, .14, -.46, 0, .07, .34, .12, 0, 0, -.35); return j; }); g.add(a);
    return { ax, az, ay, bx: bx2, bz, by, off, a, rope, hand, cl, T: 9 + len * .32, i }; });
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  function tick(t, dt) {
    let i = 0; for (const l of lines) for (let k = 0; k < l.n; k++, i++) { let p = ((k / l.n + t * l.v / l.len) % 1 + 1) % 1; const o = (p - .5) * l.len, edge = Math.min(1, Math.min(p, 1 - p) * l.len * 1.6), done = !l.wrap || (l.v > 0 ? o > 0 : o < 0), s = l.s * edge * (1 - .22 * ((k * 7) % 3) / 2); set(i, l.x + (l.axis === 'x' ? o : 0), l.y, l.z + (l.axis === 'z' ? o : 0), Math.max(.001, s), done ? PAL[k % 5] : RAW, done); }
    for (const a of arms) { const p = (t / a.T + a.off) % 1, go = sm((p - .26) / .24) - sm((p - .76) / .24), x = a.ax + (a.bx - a.ax) * go, z = a.az + (a.bz - a.az) * go; let low = 6.6; if (p < .13) low = 6.6 + (a.ay + .72 - 6.6) * sm(p / .1); else if (p < .26) low = a.ay + .72 + (6.6 - a.ay - .72) * sm((p - .14) / .11); else if (p > .5 && p < .62) low = 6.6 + (a.by + .72 - 6.6) * sm((p - .5) / .1); else if (p >= .62 && p < .76) low = a.by + .72 + (6.6 - a.by - .72) * sm((p - .64) / .11);
      const has = p > .12 && p < .63; a.a.position.set(x, 0, z); a.hand.position.y = low; a.hand.rotation.z = Math.sin(t * 2 + a.i) * .05; a.rope.position.y = (8.3 + low + .4) / 2; a.rope.scale.y = 8.3 - low - .4; for (const j of a.cl) j.rotation.z = has ? -.12 : .4; set(i++, x, low - .72, z, has ? .66 : .001, PAL[a.i], has); }
    for (const m of [bx, r1, r2]) m.instanceMatrix.needsUpdate = true; if (bx.instanceColor) bx.instanceColor.needsUpdate = true;
    W.forEach((k, n) => { const q = t * 5 + n * 1.9, y = Math.abs(Math.sin(q * .5)) * .05, u = Math.sin(q), v = Math.sin(q + 1.6); put(pBody, n, k, 0, .45 + y, 0, .36, .9, .34); put(pHead, n, k, 0, .98 + y, 0, .2, .2, .2); put(pBeard, n, k, 0, .86 + y, .13, .19, .2, .12); put(pBrim, n, k, 0, 1.11 + y, 0, .22, .08, .22); put(pHat, n, k, 0, 1.4 + y, 0, .2, .55, .2); put(pHand, n * 2, k, -.24, .86 + u * .1, .42 + v * .08, .08, .08, .08); put(pHand, n * 2 + 1, k, .24, .86 - u * .1, .42 - v * .08, .08, .08, .08); });
    for (const m of [pBody, pHat, pHead, pBeard, pHand, pBrim]) m.instanceMatrix.needsUpdate = true;
    for (const f of anim) f(t, dt);
  }
  tick(0, 0);

  const Y = (x, z) => Math.atan2(x, z);
  return {
    name: 'Geschenkfabrik', g, obs, tick, doors,
    start: [0, 13.2, 0],
    spots: [[-23.4, -23.4], [23.4, 22], [23.4, -23.4], [-23.4, 22]].map(p => [...p, Y(...p)]),
    teams: [[[-24.6, -12], [-24.6, -8.5], [-24.6, -16]], [[24.6, -12], [24.6, -8.5], [24.6, -16]]].map(t => t.map(p => [...p, p[0] < 0 ? -PI / 2 : PI / 2])),
    drops: [[0, -20.8], [0, .3], [-16, -12], [16, -12], [0, 11.6], [0, 20.3], [-17, 24], [17, 24]],
    exits: doors.map(d => [d.x, d.z]),
    seed: [0, 0],
    closed: (x, z, r) => Math.abs(x) > 27.2 - r || z > 27.4 - r || z < -27 + r,
    roof: (x, y, z) => (z < 9 && y > H) || (z > 17 && z < 27 && Math.abs(x) < 9 && y > 8.4 - Math.abs(x) * .41),
    inside: (x, z) => z < 9.3 || (Math.abs(x) < 9.4 && z > 16.6 && z < 27.5),
    posts: [[-25.5, 6.5, -25], [25.5, 6.5, -25], [-25.5, 6.5, 7], [25.5, 6.5, 7], [0, 7, 7.4], [0, 7, -25.5], [-25, 6, 11.5], [25, 6, 11.5], [0, 5.6, 11.5]],
    crane: (a, c2, p, l) => { if (c2.z < 9.5) { p.set(Math.sin(a) * 14, 8, -9 + Math.cos(a) * 14); l.set(c2.x * .8, 1, Math.min(7, c2.z * .9)); } else { p.set(Math.sin(a) * 17, 8.4, 13.4); l.set(c2.x * .6, 1, 19); } },
    light: { sun: [-14, 44, 16], sunI: .42, sky: 0xffeedd, gnd: 0xc89a80, hemi: .7, warm: [0, 3.4, -14] }
  };
};
