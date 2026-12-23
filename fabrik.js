/* Karte "Geschenkfabrik", aufgebaut wie die Team Deathmatch Karten in Valorant:
   Büro oben (Rot) und Laderampe unten (Blau) haben je drei Ausgänge. Dazwischen liegen drei Wege: links der Stall (lange Sicht),
   in der Mitte die Halle, rechts der Packraum (nah und verwinkelt). Vier breite Durchgänge verbinden sie, es gibt keine Sackgassen.
   Regeln: Deckung ist für beide Seiten gespiegelt und steht frei oder ganz an der Wand. Wege sind mindestens 2.5 Meter breit.
   Es gibt nur zwei Höhen, niedrig (man schiesst darüber und springt hinauf) und hoch (man sieht nicht darüber). Kleinkram steht nie im Weg.
   Alle Masse sind Bildpunkte eines Plans, X() und Z() rechnen sie in Meter um. Die Räume stehen in ROOMS:
   Wände, Türstürze, Decken, Boden und Kollision entstehen daraus von selbst. Wo kein Raum ist, ist Mauer.
   K enthält die Werkzeuge aus index.html (Three.js, add, Materialien, bakeWorld, glow). */
window.Fabrik = K => {
  const { T, add, M, box, sph, low, con, cyl, SN, RED, PINE, WOOD, DARK, LIT, GOLD, SKIN, BEARD, glow, bakeWorld, tree } = K;
  const g = new T.Group(), w = new T.Group(), flat = new T.Group(), obs = [], anim = [];
  const GREEN = M(0x1f7354), STEEL = M(0x9aa3b8), BELT = M(0x3a3450), TIN = M(0x6d6478), HAY = M(0xe8b84a), BROWN = M(0x8a5a3a), FUR = M(0xb9835a), BLUE = M(0x2f6fd6), KRAFT = M(0xc79a63), WHITE = M(0xfbfdff), PLANK = M(0xa06a42), EDGE = M(0x6e4630), COAL = M(0x2a2433), VIO = M(0x7a49b8), LEATHER = M(0xb03a32), PINK = M(0xf08ab0);
  // Die Karte wird in Metern des Plans gebaut und am Schluss vergrössert: GR in der Fläche, GH in der Höhe
  const GR = 1.4, GH = 1.28;
  let ox = 0, oy = 0; const versetzt = (a, b, f) => { ox = a; oy = b; f(); ox = oy = 0; };
  const PI = Math.PI, S = .032, X = p => (p + ox - 1106) * S, Z = p => (p + oy - 881) * S, both = f => { f(-1); f(1); };

  /* ---- Räume: x0, y0, x1, y1, Höhe, Stil ---- */
  const ROOMS = [
    [860, 300, 1352, 500, 4.4, 'buero'], [860, 520, 1352, 1242, 7.4, 'halle'], [860, 1262, 1352, 1462, 5.2, 'rampe'], [1028, 1462, 1186, 1495, 4, 'tor'],
    [500, 520, 760, 1242, 4.8, 'stall'], [1452, 520, 1712, 1242, 4.8, 'pack'],
    [620, 360, 846, 470, 3.4, 'heugang'], [620, 470, 740, 520, 3.4, 'heugang'], [620, 1292, 846, 1402, 3.4, 'heugang'], [620, 1242, 740, 1292, 3.4, 'heugang'],
    [1366, 360, 1592, 470, 3.4, 'gang'], [1472, 470, 1592, 520, 3.4, 'gang'], [1366, 1292, 1592, 1402, 3.4, 'gang'], [1472, 1242, 1592, 1292, 3.4, 'gang'],
    [760, 650, 860, 760, 3.4, 'heugang'], [760, 1002, 860, 1112, 3.4, 'heugang'], [1352, 650, 1452, 760, 3.4, 'gang'], [1352, 1002, 1452, 1112, 3.4, 'gang'],
    [1041, 500, 1171, 520, 3.4, 'rot'], [846, 365, 860, 465, 2.9, 'rot'], [1352, 365, 1366, 465, 2.9, 'rot'],
    [1041, 1242, 1171, 1262, 4.2, 'blau'], [846, 1297, 860, 1397, 2.9, 'blau'], [1352, 1297, 1366, 1397, 2.9, 'blau']
  ];
  // Stil: Wand, Sockel, Leiste, Decke, Bodenfarben
  const ST = {
    halle: [0xd3defa, 0x1f7354, 0xc93024, 0x7480a6, '#7e8cb0', '#7482a6'], buero: [0xc9835a, 0x7a4630, 0xf4b62a, 0x8a5a3a, '#a9693f', '#9d5f38'], rampe: [0xc3d8f8, 0x2f6fd6, 0xffffff, 0x7f8cab, '#aeb8cb', '#a5b0c4'],
    stall: [0xb5443a, 0x7a4630, 0xfbfdff, 0x8a5a3a, '#b98c55', '#b0834c'], pack: [0xf1dcc0, 0x7a49b8, 0xf4b62a, 0xc9a98a, '#7d86a8', '#7580a0'], lager: [0xbf9a72, 0x8a5a3a, 0x6e4630, 0x8a7a70, '#8790a8', '#7e88a1'], kohle: [0x6a6178, 0x3a3450, 0x3a3450, 0x4a4258, '#4a4560', '#443f59'],
    heugang: [0xa8703f, 0x7a4630, 0x6e4630, 0x7a5034, '#b98c55', '#b0834c'], gang: [0xb4c5ea, 0x59658a, 0xf4b62a, 0x66708e, '#7d8aa8', '#74819f'], schacht: [0xaab6d2, 0x6d6478, 0x6d6478, 0x7f88a0, '#6d7690', '#59617a'], steg: [0xb4c5ea, 0x59658a, 0xf4b62a, 0x66708e, '#59617a', '#59617a'],
    tuer: [0xf4b62a, 0xf4b62a, 0xf4b62a, 0xf4b62a, '#6b6480', '#6b6480'], rot: [0xc93024, 0xc93024, 0xc93024, 0xc93024, '#e0584c', '#e0584c'], blau: [0x2f6fd6, 0x2f6fd6, 0x2f6fd6, 0x2f6fd6, '#4d8bea', '#4d8bea'], tor: [0x2f6fd6, 0x2f6fd6, 0x2f6fd6, 0x2f6fd6, '#eaf0fb', '#e2eaf8']
  };
  const wallBit = (style, ax, c, a, b, y0, y1, n) => { // Wandstück entlang x (ax = 0) oder z (ax = 1), n zeigt in den Raum
    const s = ST[style], l = b - a, m = (a + b) / 2, put = (mat, y, h, d) => ax ? add(flat, box, mat, c - n * (.1 - d / 2), y, m, .2 + d, h, l + (d ? 0 : .01)) : add(flat, box, mat, m, y, c - n * (.1 - d / 2), l + (d ? 0 : .01), h, .2 + d);
    put(M(s[0]), (y0 + y1) / 2, y1 - y0, 0); if (!y0 && y1 > 2.4 && l > .3 && s[0] !== s[1]) { put(M(s[1]), .5, 1, .03); put(M(s[2]), 1.04, .1, .07); }
  };
  for (const r of ROOMS) { const [x0, y0, x1, y1, H, st] = r;
    for (const [ax, c, a, b, n] of [[0, y0, x0, x1, 1], [0, y1, x0, x1, -1], [1, x0, y0, y1, 1], [1, x1, y0, y1, -1]]) { if (st === 'tor' && !ax && n < 0) continue;
      const cut = []; for (const q of ROOMS) if (q !== r) { const [p0, p1, s0, s1] = ax ? [q[0], q[2], q[1], q[3]] : [q[1], q[3], q[0], q[2]]; if ((n > 0 ? p1 : p0) === c) { const s = Math.max(a, s0), e = Math.min(b, s1); if (e > s) cut.push([s, e, q[4]]); } }
      cut.sort((p, q) => p[0] - q[0]); let at = a; const P = ax ? Z : X, C = (ax ? X : Z)(c); for (const [s, e, h] of cut) { if (s > at) wallBit(st, ax, C, P(at), P(s), 0, H, n); if (h < H) wallBit(st, ax, C, P(s), P(e), h, H, n); at = e; } if (at < b) wallBit(st, ax, C, P(at), P(b), 0, H, n); }
    add(flat, box, M(ST[st][3]), X((x0 + x1) / 2), H + .1, Z((y0 + y1) / 2), (x1 - x0) * S, .2, (y1 - y0) * S);
  }
  // Alles ausserhalb der Räume ist fest: in möglichst wenige Rechtecke zerlegen
  { const xs = [...new Set([130, 2082, ...ROOMS.flatMap(r => [r[0], r[2]])])].sort((a, b) => a - b), ys = [...new Set([-95, 1857, ...ROOMS.flatMap(r => [r[1], r[3]])])].sort((a, b) => a - b), done = new Set(), free = (i, j) => { const x = (xs[i] + xs[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2; return ROOMS.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3]); };
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) { if (done.has(i + ',' + j) || free(i, j)) continue; let e = i; while (e + 1 < xs.length - 1 && !free(e + 1, j) && !done.has(e + 1 + ',' + j)) e++; let f = j; grow: while (f + 1 < ys.length - 1) { for (let k = i; k <= e; k++) if (free(k, f + 1) || done.has(k + ',' + (f + 1))) break grow; f++; }
      for (let a = i; a <= e; a++) for (let b = j; b <= f; b++) done.add(a + ',' + b); const [p, q, r, s] = [X(xs[i]), X(xs[e + 1]), Z(ys[j]), Z(ys[f + 1])]; obs.push({ x: (p + q) / 2, z: (r + s) / 2, hx: (q - p) / 2, hz: (s - r) / 2, h: 9, wall: 1 }); } }

  /* ---- Boden als ein grosses Bild ---- */
  { const cv = document.createElement('canvas'), k = 1.25; cv.width = 1700 * k; cv.height = 1290 * k; const c = cv.getContext('2d'); c.scale(k, k); c.translate(-256, -255); c.fillStyle = '#2b2440'; c.fillRect(0, 0, 2100, 1700);
    for (const [x0, y0, x1, y1, , st] of ROOMS) { const [a, b] = ST[st].slice(4); c.fillStyle = a; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.fillStyle = b;
      if (st === 'buero') { for (let y = y0, i = 0; y < y1; y += 13, i++) { if (i % 2) c.fillRect(x0, y, x1 - x0, 13); c.fillStyle = 'rgba(60,25,10,.35)'; c.fillRect(x0, y, x1 - x0, 1.2); for (let x = x0 + (i * 47) % 90; x < x1; x += 90) c.fillRect(x, y, 1.2, 13); c.fillStyle = b; } }
      else if (st === 'stall' || st === 'heugang') { for (let i = 0; i < (x1 - x0) * (y1 - y0) / 90; i++) { c.strokeStyle = ['#d9ad5e', '#a4763f', '#e6c069'][i % 3]; c.globalAlpha = .5; c.lineWidth = 1.4; const x = x0 + Math.random() * (x1 - x0), y = y0 + Math.random() * (y1 - y0), t = Math.random() * 6.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(t) * 11, y + Math.sin(t) * 11); c.stroke(); } c.globalAlpha = 1; }
      else for (let y = y0, j = 0; y < y1; y += 31, j++) for (let x = x0, i = 0; x < x1; x += 31, i++) if ((i + j) % 2) c.fillRect(x, y, 31, 31); c.restore(); }
    const haz = (x0, y0, x1, y1) => { c.save(); c.beginPath(); c.rect(x0, y0, x1 - x0, y1 - y0); c.clip(); c.fillStyle = '#f4b62a'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = '#1d172b'; for (let q = x0 - (y1 - y0) - 40; q < x1 + 40; q += 20) { c.beginPath(); c.moveTo(q, y1); c.lineTo(q + 10, y1); c.lineTo(q + 10 + (y1 - y0), y0); c.lineTo(q + (y1 - y0), y0); c.fill(); } c.restore(); };
    // Linien: rot im Norden, blau im Süden, damit man immer weiss, wo man ist
    for (const [y, m] of [[528, '#c93024'], [1222, '#2f6fd6']]) { c.fillStyle = m; c.fillRect(860, y, 492, 12); }
    haz(1064, 670, 1070, 806); haz(1142, 670, 1148, 806); haz(1064, 956, 1070, 1092); haz(1142, 956, 1148, 1092); haz(1024, 794, 1188, 800); haz(1024, 962, 1188, 968);
    for (const x of [1000, 1206]) for (let y = 1270; y < 1456; y += 24) { c.fillStyle = '#f4b62a'; c.fillRect(x, y, 6, 14); }
    c.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, r] of [[866, 1456, 50], [1350, 1456, 60], [1106, 1470, 95]]) { c.save(); c.beginPath(); c.rect(860, 1262, 492, 240); c.clip(); c.beginPath(); for (let i = 0; i <= 20; i++) { const a = i / 20 * 6.283, q = r * (.75 + .25 * Math.sin(i * 2.7 + x)); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); c.restore(); }
    c.fillStyle = '#a82a24'; c.fillRect(1030, 420, 152, 64); c.strokeStyle = '#f4b62a'; c.lineWidth = 3; c.strokeRect(1035, 425, 142, 54);
    c.font = '700 30px "Bowlby One",sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff5e1'; c.fillText('ROT', 1106, 463); c.fillStyle = 'rgba(255,255,255,.95)'; c.fillText('BLAU', 1106, 1322);
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 4; const f = new T.Mesh(new T.PlaneGeometry(1700 * S, 1290 * S, 40, 30).rotateX(-PI / 2), new T.MeshLambertMaterial({ map: tx })); f.position.set(X(1106), .03, Z(900)); f.receiveShadow = true; g.add(f); }

  /* ---- Bausteine ---- */
  const bk = (x0, y0, x1, y1, h, more) => { const o = { x: X((x0 + x1) / 2), z: Z((y0 + y1) / 2), hx: (x1 - x0) * S / 2, hz: (y1 - y0) * S / 2, h, ...more }; obs.push(o); return o; };
  const rd = (x, y, r, h) => obs.push({ x: X(x), z: Z(y), r, h });
  const B = (m, x0, y0, x1, y1, a, b, p = w) => add(p, box, m, X((x0 + x1) / 2), (a + b) / 2, Z((y0 + y1) / 2), (x1 - x0) * S, b - a, (y1 - y0) * S);
  const crate = (x0, y0, x1, y1, h = 1.06, base = 0) => { bk(x0, y0, x1, y1, base + h); const n = Math.max(1, Math.round(h / 1.1)), q = h / n, wx = (x1 - x0) * S, wz = (y1 - y0) * S, cx = X((x0 + x1) / 2), cz = Z((y0 + y1) / 2); for (let i = 0; i < n; i++) { const y = base + q * (i + .5), t = i ? .94 : 1; add(w, box, PLANK, cx, y, cz, wx * .94 * t, q * .96, wz * .94 * t); for (const s of [-1, 1]) for (const u of [-1, 1]) { add(w, box, EDGE, cx + s * wx * .46 * t, y, cz + u * wz * .46 * t, .12, q, .12); add(w, box, EDGE, cx, y + s * q * .45, cz + u * wz * .47 * t, wx * t, .1, .06); add(w, box, EDGE, cx + u * wx * .47 * t, y + s * q * .45, cz, .06, .1, wz * t); } for (const u of [-1, 1]) add(w, box, EDGE, cx, y, cz + u * wz * .475 * t, .1, q * 1.2, .04, 0, 0, .75); } };
  const gift = (x, y, s, m, rb, base = 0) => { const a = X(x), b = Z(y); add(w, box, m, a, base + s / 2, b, s); add(w, box, rb, a, base + s / 2, b, s * 1.02, s * 1.02, s * .2); add(w, box, rb, a, base + s / 2, b, s * .2, s * 1.02, s * 1.02); both(q => add(w, sph, rb, a + q * .2 * s, base + s * 1.08, b, .2 * s, .12 * s, .12 * s, 0, 0, -q * .5)); };
  const sign = (txt, wd, h, bg, fg, x, y, z, ry = 0) => { const k = document.createElement('canvas'); k.width = 768; k.height = Math.round(768 * h / wd); const q = k.getContext('2d'); q.fillStyle = bg; q.fillRect(0, 0, k.width, k.height); q.strokeStyle = fg; q.lineWidth = k.height * .06; q.strokeRect(k.height * .08, k.height * .08, k.width - k.height * .16, k.height * .84); let s = k.height * .6; do { q.font = `${s}px "Bowlby One","Arial Black",sans-serif`; s *= .94; } while (q.measureText(txt).width > k.width * .86); q.fillStyle = fg; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(txt, k.width / 2, k.height * .53); const m = new T.Mesh(new T.PlaneGeometry(wd, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(k) })); m.position.set(X(x), y, Z(y0s(z))); m.rotation.y = ry; g.add(m); };
  const y0s = z => z, lampe = (x, y, h, s = 3.4) => { const a = X(x), b = Z(y); add(flat, cyl, DARK, a, h - .5, b, .035, 1, .035); add(flat, con, GREEN, a, h - 1.1, b, .55, .42, .55); add(flat, sph, LIT, a, h - 1.3, b, .2); glow(a, h - 1.35, b, s, 0xffb050, g); };
  // Grosses Geschenk als Deckung
  const paket = (x0, y0, x1, y1, h, m, rb) => { bk(x0, y0, x1, y1, h); B(m, x0, y0, x1, y1, 0, h); const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, q = 6; B(rb, mx - q, y0 - .6, mx + q, y1 + .6, 0, h + .02); B(rb, x0 - .6, my - q, x1 + .6, my + q, 0, h + .02); B(rb, x0 - .5, y0 - .5, x1 + .5, y1 + .5, h - .14, h + .01); both(s => add(w, sph, rb, X(mx) + s * .3, h + .1, Z(my), .32, .14, .2, 0, 0, -s * .4)); };
  const oben = [[RED, GOLD], [GREEN, WHITE]], unten = [[BLUE, WHITE], [VIO, GOLD]];

  /* ---- Halle: Geschenkmaschine in der Mitte, je ein Band nach Norden und Süden, das in einen Sack führt ---- */
  const V = 1.15, BH = .5, band = (x0, y0, x1, y1, bx, bz) => { bk(x0, y0, x1, y1, BH, { bx: bx * V, belt: bz * V }); B(TIN, x0 + 2, y0 + 2, x1 - 2, y1 - 2, 0, BH - .1); B(BELT, x0 + 3, y0 + 3, x1 - 3, y1 - 3, BH - .1, BH); if (bx && !bz) { B(GOLD, x0, y0, x1, y0 + 4, BH - .22, BH + .04); B(GOLD, x0, y1 - 4, x1, y1, BH - .22, BH + .04); } if (bz && !bx) { B(GOLD, x0, y0, x0 + 4, y1, BH - .22, BH + .04); B(GOLD, x1 - 4, y0, x1, y1, BH - .22, BH + .04); } };
  band(1070, 670, 1142, 806, 0, -1); band(1070, 956, 1142, 1092, 0, 1);
  bk(1036, 806, 1176, 956, 3.4); B(TIN, 1034, 804, 1178, 958, 0, .3); B(RED, 1036, 806, 1176, 956, .3, 2.5); B(WHITE, 1035, 805, 1177, 957, 2.5, 2.66); B(STEEL, 1044, 814, 1168, 948, 2.66, 3.4); B(GOLD, 1042, 812, 1170, 950, 3.36, 3.46);
  for (const y of [805, 957]) { B(DARK, 1074, y - 1, 1138, y + 1, .5, 1.5); B(GOLD, 1068, y - 1.6, 1144, y + 1.6, 1.5, 1.66); for (const x of [1069, 1143]) B(GOLD, x - 2.5, y - 1.6, x + 2.5, y + 1.6, .3, 1.66); }
  for (const [x, y] of [[1064, 836], [1148, 926]]) { for (let k = 0; k < 5; k++) add(w, cyl, k % 2 ? RED : WHITE, X(x), 3.6 + k * .36, Z(y), .3, .36, .3); add(w, cyl, GOLD, X(x), 5.42, Z(y), .38, .12, .38); }
  add(w, new T.CylinderGeometry(1.1, .6, .9, 4, 1).rotateY(PI / 4), STEEL, X(1106), 3.95, Z(881)); const stern = add(g, sph, LIT, X(1106), 4.7, Z(881), .3); glow(X(1106), 4.7, Z(881), 3.4, 0xffd060, g); anim.push(t => stern.scale.setScalar(.3 + .06 * Math.sin(t * 5)));
  sign('GESCHENK-O-MAT', 3.9, .8, '#fff5e1', '#c93024', 1177.2, 1.75, 881, PI / 2); sign('GESCHENK-O-MAT', 3.9, .8, '#fff5e1', '#c93024', 1034.8, 1.75, 881, -PI / 2);
  for (const [y, m] of [[640, RED], [1122, BLUE]]) { rd(1106, y, 1.02, 1.9); add(w, sph, m, X(1106), .72, Z(y), 1.08, .95, 1.08); add(w, con, m, X(1106), 1.5, Z(y), .85, 1.1, .85); add(w, cyl, WHITE, X(1106), 1.62, Z(y), .62, .26, .62); add(w, cyl, GOLD, X(1106), 1.42, Z(y), .66, .1, .66); add(w, sph, GREEN, X(1106) - .2, 1.85, Z(y), .26); add(w, sph, GOLD, X(1106) + .22, 1.86, Z(y) + .1, .24); }
  // Deckung: niedrig vor jedem Durchgang, hoch in der Mitte an der Wand
  for (const [y, m] of [[700, oben], [1017, unten]]) { paket(950, y, 1010, y + 45, 1.06, ...m[0]); paket(1202, y, 1262, y + 45, 1.06, ...m[1]); }
  paket(860, 846, 930, 916, 2.1, GREEN, GOLD); paket(1282, 846, 1352, 916, 2.1, VIO, GOLD);
  for (const x of [945, 1267]) for (const y of [600, 881, 1162]) lampe(x, y, 7.4, 4.2);
  sign('SANTAS BÜRO', 5, 1.1, '#c93024', '#fff5e1', 1106, 4.6, 523.5); sign('LADERAMPE', 5, 1.1, '#2f6fd6', '#fff5e1', 1106, 5.3, 1238.5, PI);
  for (const y of [705, 1057]) { sign('STALL', 2.6, .75, '#b5443a', '#fff5e1', 863.5, 3.95, y, PI / 2); sign('PACKRAUM', 3, .75, '#7a49b8', '#fff5e1', 1348.5, 3.95, y, -PI / 2); }
  for (const y of [590, 805, 957, 1172]) for (const x of [863, 1349]) B(y < 881 ? RED : BLUE, x - 3, y - 7, x + 3, y + 7, 0, 7.4, flat);

  // Tannengirlande mit Lichtern rund um die Halle
  { const v = [], cl = [], q = new T.Color(), gir = (ax, c, a, b, n) => { const m = Math.round((b - a) * S / 2.2), L = (b - a) / m; for (let i = 0; i < m; i++) for (let k = 0; k < 6; k++) { const t = (k + .5) / 6, p = a + (i + t) * L, y = 4.75 - Math.sin(t * PI) * .5, x = ax ? X(c) + n * .16 : X(p), z = ax ? Z(p) : Z(c) + n * .16; add(flat, low, PINE, x, y, z, ax ? .14 : .26, .15, ax ? .26 : .14, 0, k); if (k % 2) { v.push(x + (ax ? n * .16 : 0), y - .1, z + (ax ? 0 : n * .16)); q.set([0xffd060, 0xff6a6a, 0x8fd8ff, 0xa8ffa8][(i + k) % 4]); cl.push(q.r, q.g, q.b); } if (!k) { add(flat, sph, RED, ax ? x + n * .08 : X(a + i * L), 4.72, ax ? Z(a + i * L) : z + n * .08, .17); } } };
    gir(0, 520, 866, 1346, 1); gir(0, 1242, 866, 1346, -1); gir(1, 860, 526, 1236, 1); gir(1, 1352, 526, 1236, -1);
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(v, 3)); ge.setAttribute('color', new T.Float32BufferAttribute(cl, 3)); g.add(new T.Points(ge, new T.PointsMaterial({ size: .26, vertexColors: true, transparent: true, depthWrite: false }))); }

  /* ---- Büro: alles steht an der Rückwand ---- */
  const regal = (x0, y0, x1, y1, h, seed) => { bk(x0, y0, x1, y1, h); B(WOOD, x0, y0, x1, y1, 0, .12); B(WOOD, x0, y0, x1, y1, h - .1, h); const lx = x1 - x0 > y1 - y0, n = Math.round((lx ? x1 - x0 : y1 - y0) / 6), rows = Math.max(1, Math.floor((h - .2) / .62)); B(EDGE, lx ? x0 : (x0 + x1) / 2 - 2, lx ? (y0 + y1) / 2 - 2 : y0, lx ? x1 : (x0 + x1) / 2 + 2, lx ? (y0 + y1) / 2 + 2 : y1, 0, h); for (const e of [0, 1]) B(WOOD, lx ? (e ? x1 - 3 : x0) : x0, lx ? y0 : (e ? y1 - 3 : y0), lx ? (e ? x1 : x0 + 3) : x1, lx ? y1 : (e ? y1 : y0 + 3), 0, h);
    for (let r = 0; r < rows; r++) { const yy = .12 + r * (h - .2) / rows; if (r) B(WOOD, x0, y0, x1, y1, yy - .05, yy + .02); for (let i = 1; i < n - 1; i++) { const v = (i * 7 + r * 13 + seed) % 11; if (v === 3) continue; const hh = .34 + (v % 4) * .05, p = (lx ? x0 : y0) + i * 6; B([RED, GREEN, BLUE, GOLD, VIO, KRAFT, LEATHER][v % 7], lx ? p : x0 + 4, lx ? y0 + 4 : p, lx ? p + 5 : x1 - 4, lx ? y1 - 4 : p + 5, yy + .02, yy + .02 + hh); } } };
  regal(880, 300, 1040, 326, 2.6, 1); regal(1290, 300, 1350, 326, 2.6, 5);
  versetzt(0, 19, () => {
  bk(1062, 281, 1148, 326, 2.4); B(M(0xd8cfc4), 1062, 281, 1148, 322, 0, 2.2); B(M(0xb98d74), 1066, 281, 1144, 312, 2.2, 4.2); B(WOOD, 1056, 281, 1154, 328, 2.1, 2.28); B(DARK, 1080, 300, 1130, 323.5, .1, 1.4); for (const x of [1084, 1106, 1126]) add(w, cyl, BROWN, X(x), .25, Z(318), .1, .8, .1, 0, .3, PI / 2); const fire = [0, 1, 2].map(i => add(g, con, M([0xff7a1e, 0xffc23a, 0xff9a2a][i], [0xc04000, 0xb07000, 0xc05800][i]), X(1094 + i * 12), .6, Z(320), .24, .7, .18)), fg = glow(X(1106), .9, Z(330), 4.5, 0xff8a30, g); anim.push(t => { fire.forEach((f, i) => { f.scale.y = .6 + .22 * Math.sin(t * 11 + i * 2.1); f.rotation.z = Math.sin(t * 7 + i) * .12; }); fg.scale.setScalar(4.4 + .4 * Math.sin(t * 9)); }); for (const x of [1076, 1092, 1122, 1138]) { add(w, box, RED, X(x), 1.85, Z(330), .22, .42, .12); add(w, box, WHITE, X(x), 2.08, Z(330), .26, .12, .15); }
  });
  versetzt(-13, -20, () => {
  bk(1180, 378, 1288, 425, 1.05); B(WOOD, 1180, 378, 1288, 425, .93, 1.05); B(BROWN, 1184, 382, 1210, 421, 0, .93); B(BROWN, 1258, 382, 1284, 421, 0, .93); B(BROWN, 1184, 416, 1284, 421, .2, .93); B(WHITE, 1222, 390, 1248, 408, 1.05, 1.09); B(GREEN, 1262, 390, 1276, 406, 1.05, 1.13); add(w, cyl, GOLD, X(1196), 1.25, Z(396), .05, .4, .05); add(w, con, GREEN, X(1196), 1.5, Z(396), .22, .24, .22); glow(X(1196), 1.4, Z(396), 1.8, 0xffc060, g);
  // Santa sitzt am Schreibtisch und winkt
  bk(1212, 338, 1262, 376, 2.3); { const s = new T.Group(); s.position.set(X(1236), .5, Z(360)); w.add(s); add(s, box, LEATHER, 0, .7, -.45, 1.3, 1.9, .25); add(s, box, LEATHER, 0, 0, 0, 1.3, .5, 1); add(s, sph, RED, 0, .7, 0, .58, .62, .48); add(s, cyl, DARK, 0, .6, 0, .59, .13, .5); add(s, box, GOLD, 0, .6, .48, .2, .18, .06); add(s, sph, SKIN, 0, 1.48, 0, .3); add(s, sph, BEARD, 0, 1.27, .16, .32, .31, .21); add(s, sph, SKIN, 0, 1.48, .3, .07); both(q => { add(s, sph, DARK, q * .12, 1.56, .26, .035); add(s, sph, BEARD, q * .1, 1.38, .3, .12, .05, .05); }); add(s, cyl, WHITE, 0, 1.68, 0, .32, .12, .32); add(s, con, RED, .06, 1.96, 0, .27, .55, .27, 0, 0, -.25); add(s, sph, WHITE, .19, 2.22, 0, .09); add(s, cyl, RED, -.5, .8, .2, .12, .6, .12, .9, 0, .3);
    const a = new T.Group(); a.position.set(X(1236) + .48, 1.5, Z(360) + .05); add(a, cyl, RED, 0, .3, 0, .12, .6, .12); add(a, cyl, WHITE, 0, .6, 0, .14, .1, .14); add(a, sph, WHITE, 0, .74, 0, .14); g.add(a); anim.push(t => { a.rotation.z = -.55 + Math.sin(t * 5) * .28 * (Math.sin(t * .7) > -.2 ? 1 : .1); }); }
  });
  lampe(960, 400, 4.4); lampe(1252, 440, 4.4); sign('STALL', 2.2, .65, '#b5443a', '#fff5e1', 863.5, 3.4, 415, PI / 2); sign('HALLE', 2.4, .65, '#1f7354', '#fff5e1', 1106, 3.85, 496.5, PI); sign('PACKRAUM', 2.8, .65, '#7a49b8', '#fff5e1', 1348.5, 3.4, 415, -PI / 2);

  /* ---- Laderampe: Schlitten und Kisten an der Rückwand, dahinter die Winternacht ---- */
  versetzt(-20, 12, () => {
  { const s = new T.Group(); s.position.set(X(965), 0, Z(1408)); s.rotation.y = PI / 2 - .5; w.add(s); add(s, box, RED, 0, .7, .1, 1.7, .55, 3); add(s, box, RED, 0, 1.05, 1.5, 1.7, .95, .3, -.25); add(s, box, RED, 0, .95, -1.5, 1.6, .5, .25, .5); add(s, box, GOLD, 0, 1, .1, 1.8, .08, 3.05); add(s, box, LEATHER, 0, .95, .7, 1.4, .3, .7); add(s, box, LEATHER, 0, .95, -.5, 1.4, .3, .6); both(q => { add(s, box, GOLD, q * .75, .12, 0, .1, .1, 3.8); add(s, cyl, GOLD, q * .75, .42, -2, .06, .7, .06, -.7); both(u => add(s, cyl, GOLD, q * .75, .3, u, .05, .4, .05)); }); rd(938, 1394, .95, 1.15); rd(972, 1412, .95, 1.15); rd(1000, 1427, .85, 1.15); }
  });
  crate(1310, 1420, 1350, 1460, 2.1); crate(1268, 1420, 1308, 1460); lampe(945, 1340, 5.2); lampe(1267, 1340, 5.2);
  sign('STALL', 2.2, .65, '#b5443a', '#fff5e1', 863.5, 3.5, 1347, PI / 2); sign('HALLE', 2.4, .65, '#1f7354', '#fff5e1', 1106, 4.68, 1265.5); sign('PACKRAUM', 2.8, .65, '#7a49b8', '#fff5e1', 1348.5, 3.5, 1347, -PI / 2);
  versetzt(0, -35, () => { add(g, box, SN, 0, -.05, Z(1530) + 14, 60, .16, 28); for (let i = 0; i < 9; i++) tree(-11 + i * 2.8, Z(1590) + (i * 5 % 4) * 2.2, 1.5 + (i * 3 % 4) * .35, flat); for (let i = 0; i < 8; i++) add(flat, low, SN, X(1028) + i * .72, .12, Z(1524) + (i % 3) * .2, .7, .3, .5, 0, i); for (const x of [1028, 1186]) for (let k = 0; k < 9; k++) add(flat, cyl, k % 2 ? RED : WHITE, X(x), .25 + k * .5, Z(1500), .2, .5, .2); });

  /* ---- Stall: links die Rentiere hinter dem Zaun, rechts ein langer Weg mit Heu ---- */
  bk(500, 520, 604, 1242, 1.45); for (const y of [.5, .95, 1.36]) B(y > 1.2 ? WHITE : WOOD, 597, 520, 603, 1242, y - .1, y + .1); for (let y = 524; y <= 1240; y += 71.4) B(BROWN, 595, y - 4, 605, y + 4, 0, 1.5); for (const y of [700, 881, 1062]) { B(WOOD, 500, y - 3, 597, y + 3, 0, 1.25); B(WHITE, 500, y - 4, 597, y + 4, 1.25, 1.4); }
  const ballen = (x0, y0, x1, y1, h) => { bk(x0, y0, x1, y1, h); const n = Math.max(1, Math.round((y1 - y0) / 42)), r = Math.round(h / .8); for (let i = 0; i < n; i++) for (let k = 0; k < r; k++) { const a = y0 + (y1 - y0) * i / n, b = y0 + (y1 - y0) * (i + 1) / n; B(HAY, x0 + k * 2, a + 1, x1 - k * 2, b - 1, k * h / r, (k + 1) * h / r - .03); for (const q of [.3, .7]) B(BROWN, x0 + (x1 - x0) * q - 1.5 + k, a + .6, x0 + (x1 - x0) * q + 1.5 + k, b - .6, k * h / r, (k + 1) * h / r); } };
  ballen(690, 826, 760, 936, 1.6); ballen(604, 590, 654, 644, .85); ballen(604, 1118, 654, 1172, .85);
  for (const [x, y, s] of [[530, 560, 1.5], [525, 760, 1.4], [530, 930, 1.6], [525, 1200, 1.4]]) add(w, low, HAY, X(x), .1, Z(y), s, .4, s * .9, 0, x);
  // Ein eigenes Leitrentier: Köbi mit Treichel, Blumenkranz und Lichterkette im Geweih, wie beim Alpaufzug
  [['Vreni', 610], ['Köbi', 790], ['Rösli', 972], ['Trudi', 1152]].forEach(([n, y]) => { deer(X(555), Z(y), n === 'Köbi'); sign(n, 1.3, .38, n === 'Köbi' ? '#f4b62a' : '#fff5e1', '#1d172b', 606.5, .75, y + 45, PI / 2); });
  function deer(x, z, star) { const dg = new T.Group(), b = new T.Group(); dg.position.set(x, 0, z); dg.rotation.y = -PI / 2; g.add(dg); b.position.copy(dg.position); b.rotation.copy(dg.rotation); w.add(b); const m = star ? M(0xa0683f) : FUR;
    add(b, sph, m, 0, 1.05, .1, .42, .42, .75); add(b, sph, WHITE, 0, .95, .72, .26, .24, .2); add(b, sph, WHITE, 0, 1.2, .85, .09); for (const s of [-1, 1]) for (const q of [-.4, .5]) { add(b, cyl, m, s * .22, .4, q, .075, .8, .075); add(b, cyl, DARK, s * .22, .06, q, .085, .12, .085); } add(b, cyl, m, 0, 1.4, -.6, .17, .7, .17, -.5);
    const hd = new T.Group(), hs = new T.Group(); add(hs, sph, m, 0, 0, 0, .22, .23, .26); add(hs, sph, WHITE, 0, -.08, -.28, .13, .12, .16); add(hs, sph, DARK, 0, -.05, -.44, .055, .045, .04); both(s => { add(hs, sph, DARK, s * .13, .07, -.19, .035); add(hs, sph, m, s * .26, .12, .06, .13, .06, .05, 0, 0, s * .4); add(hs, cyl, BROWN, s * .16, .4, .08, .03, .5, .03, 0, 0, -s * .35); add(hs, cyl, BROWN, s * .33, .62, .04, .025, .36, .025, -.3, 0, -s * .7); add(hs, cyl, BROWN, s * .2, .68, .1, .025, .3, .025, .3, 0, s * .25); });
    if (star) { add(hs, new T.TorusGeometry(.24, .06, 6, 16), PINE, 0, -.05, .16, 1, 1, 1, .3); for (let i = 0; i < 8; i++) add(hs, sph, [RED, WHITE, GOLD][i % 3], Math.cos(i * .785) * .26, -.05 + Math.sin(i * .785) * .26, .12, .06); add(b, box, GOLD, 0, .98, -.82, .3, .34, .24); add(b, cyl, BROWN, 0, 1.25, -.72, .24, .07, .24, -.5); }
    bakeWorld(hs, hd); hd.position.set(0, 1.85, -.82); dg.add(hd); if (star) for (let i = 0; i < 6; i++) glow((i % 2 ? .3 : -.3) * (.7 + i * .08), .3 + i * .09, .05, .28, [0xffd060, 0x7fd0ff, 0x9dff9d][i % 3], hd);
    const o = z * 1.7; anim.push(t => { const eat = Math.sin(t * .35 + o) > .55 ? 1 : 0; hd.userData.e = (hd.userData.e || 0) + (eat - (hd.userData.e || 0)) * .04; const e = hd.userData.e; hd.position.y = 1.85 - e * .75; hd.position.z = -.82 - e * .12; hd.rotation.set(-e * .7 + Math.sin(t * (e > .5 ? 7 : 1.3) + o) * .06, Math.sin(t * .5 + o) * .4 * (1 - e), 0); }); }
  for (const y of [610, 790, 972, 1152]) lampe(680, y, 4.8);

  /* ---- Packraum: rechts packen Wichtel hinter Glas, in der Mitte ein Regal, um das man herumläuft ---- */
  bk(1636, 520, 1712, 1242, 4.8, { wall: 1 }); B(VIO, 1636, 520, 1642, 1242, 0, .45); B(GOLD, 1635, 520, 1643, 1242, .45, .53); B(GOLD, 1635, 520, 1643, 1242, 3.1, 3.2); B(VIO, 1636, 520, 1642, 1242, 3.2, 4.8, flat); for (let y = 523; y < 1243; y += 119.3) B(GOLD, 1635, y - 2.5, 1643, y + 2.5, .45, 3.2);
  { const gl = new T.Mesh(new T.PlaneGeometry(722 * S, 2.6), new T.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: .13, depthWrite: false })); gl.rotation.y = -PI / 2; gl.position.set(X(1639), 1.8, Z(881)); g.add(gl); }
  B(TIN, 1645, 522, 1669, 1240, 0, .4); B(BELT, 1646, 522, 1668, 1240, .4, .5); B(GOLD, 1643.5, 522, 1646, 1240, .3, .54); for (let i = 0; i < 9; i++) gift(1706, 560 + i * 80, .5, [RED, GREEN, BLUE, GOLD, VIO][i % 5], WHITE);
  regal(1513, 826, 1579, 936, 2.1, 3); for (const [y, m] of [[596, oben], [1121, unten]]) paket(1576, y, 1636, y + 45, 1.06, ...m[1]);
  for (const y of [600, 760, 1002, 1162]) lampe(1545, y, 4.8);

  /* ---- Gänge: leer, nur Licht ---- */
  for (const [x, y] of [[730, 415], [730, 1347], [1482, 415], [1482, 1347], [810, 705], [810, 1057], [1402, 705], [1402, 1057]]) lampe(x, y, 3.4, 2.6);

  /* ---- Türen für die bösen Wichtel (Solo): vier in den Gangecken, zwei in der Halle, eine am Tor ---- */
  const doors = [[623, 415, PI / 2], [623, 1347, PI / 2], [1589, 415, -PI / 2], [1589, 1347, -PI / 2], [863, 965, PI / 2], [1349, 797, -PI / 2]].map(([px, py, ry]) => { const x = X(px), z = Z(py), d = new T.Group(); d.position.set(x - Math.sin(ry) * .12, 0, z - Math.cos(ry) * .12); d.rotation.y = ry; const f = new T.Group(); d.add(f); const st = new T.Group();
    add(st, box, DARK, 0, 1.1, -.05, 1.7, 2.2, .2); both(s => add(st, box, GOLD, s * .9, 1.15, .02, .16, 2.3, .22)); add(st, box, GOLD, 0, 2.3, .02, 1.96, .18, .22); add(st, sph, M(0xff3b3b, 0xaa1111), 0, 2.5, .05, .13); bakeWorld(st, f, true);
    const p = [-1, 1].map(s => add(d, box, VIO, s * .42, 1.08, .07, .84, 2.12, .06)), gl = glow(0, 1.3, .3, 2.6, 0xff4060, d); g.add(d); const o = { x: x + Math.sin(ry) * .7, z, ry, open: 0 };
    anim.push((t, dt) => { o.open = Math.max(0, o.open - dt); const k = Math.min(1, o.open * 2.2); p.forEach((m, i) => { m.position.x = (i ? 1 : -1) * (.42 + k * .4); m.scale.x = .84 * (1 - k * .85); }); gl.material.opacity = .2 + k * .75; }); return o; });
  doors.push({ x: X(1106), z: Z(1477), ry: PI, open: 0 });

  bakeWorld(w, g); bakeWorld(flat, g, true);

  /* ---- Geschenke auf den Bändern, als Instanzen ---- */
  const PAL = [0xd3202f, 0x2f6fd6, 0x1c8a5c, 0x7a49b8, 0xf0a02a].map(x => new T.Color(x)), RAW = new T.Color(0xc79a63);
  // Weg als Liste von Punkten, beim Kreis sind die Ecken abgerundet
  const weg = (pts, zu) => { const q = []; for (const [x, y, r] of pts) { if (!r) { q.push([x, y]); continue; } const [cx, cy, R, a0, a1] = r; for (let i = 0; i <= 5; i++) { const a = a0 + (a1 - a0) * i / 5; q.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); } } if (zu) q.push(q[0]); const p = q.map(a => [X(a[0]), Z(a[1])]), l = [0]; for (let i = 1; i < p.length; i++) l.push(l[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { len: l[l.length - 1], at(d) { let i = 1; while (i < l.length - 1 && l[i] < d) i++; const k = (d - l[i - 1]) / (l[i] - l[i - 1] || 1), a = p[i - 1], b = p[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], b[1] - a[1])]; } }; };
  const lines = [{ w: weg([[1106, 806], [1106, 668]]), n: 5, s: .5, roh: -1 }, { w: weg([[1106, 956], [1106, 1094]]), n: 5, s: .5, roh: -1 }, { w: weg([[1657, 1240], [1657, 522]]), n: 16, s: .46, roh: .5 }];
  const N = lines.reduce((a, l) => a + l.n, 0) + 2, bx = new T.InstancedMesh(box, new T.MeshLambertMaterial({ color: 0xffffff }), N), r1 = new T.InstancedMesh(box, WHITE, N), r2 = new T.InstancedMesh(box, WHITE, N); for (const m of [bx, r1, r2]) { m.frustumCulled = false; g.add(m); }
  const mt = new T.Matrix4(), qq = new T.Quaternion(), vv = new T.Vector3(), ss = new T.Vector3(), UP = new T.Vector3(0, 1, 0), set = (i, x, y, z, s, col, rib, ry = 0) => { qq.setFromAxisAngle(UP, ry); vv.set(x, y + s / 2, z); bx.setMatrixAt(i, mt.compose(vv, qq, ss.set(s, s, s))); bx.setColorAt(i, col); const k = rib ? 1 : 0; r1.setMatrixAt(i, mt.compose(vv, qq, ss.set(s * 1.03 * k, s * 1.03 * k, s * .22 * k))); r2.setMatrixAt(i, mt.compose(vv, qq, ss.set(s * .22 * k, s * 1.03 * k, s * 1.03 * k))); };
  // Arbeiter: kleine Wichtel hinter der Scheibe im Packraum
  const W = [570, 647, 724, 801, 881, 958, 1035, 1112, 1190].map((y, i) => [X(1690), 0, Z(y), -PI / 2, .95 + (i % 3) * .05]);
  const part = (geo, m, k = 1) => { const o = new T.InstancedMesh(geo, m, W.length * k); o.frustumCulled = false; g.add(o); return o; }, pBody = part(con, M(0x2f8f5f)), pHat = part(con, RED), pHead = part(sph, SKIN), pBeard = part(sph, WHITE), pHand = part(sph, WHITE, 2), pBrim = part(cyl, WHITE);
  const put = (m, i, wk, x, y, z, a, b, d) => { const cs = Math.cos(wk[3]), sn = Math.sin(wk[3]), k = wk[4]; qq.setFromAxisAngle(UP, wk[3]); m.setMatrixAt(i, mt.compose(vv.set(wk[0] + (x * cs + z * sn) * k, wk[1] + y * k, wk[2] + (-x * sn + z * cs) * k), qq, ss.set(a * k, b * k, d * k))); };

  /* ---- Zwei Greifarme unter dem Hallendach ---- */
  const arms = [[1106, 722, 980, 0], [1106, 1040, 1232, .5]].map(([ax, y, b, off], i) => { const ra = new T.Group(); add(ra, box, STEEL, X(1105), 6.95, Z(y), 14, .2, .3); bakeWorld(ra, g, true); const a = new T.Group(), top = new T.Group(); add(top, box, GOLD, 0, 6.7, 0, .8, .36, .7); bakeWorld(top, a, true); const rope = add(a, cyl, DARK, 0, 6, 0, .035, 1, .035), hand = new T.Group(); a.add(hand); const hs = new T.Group(); add(hs, cyl, TIN, 0, .32, 0, .22, .3, .22); add(hs, box, GOLD, 0, .16, 0, .5, .1, .5); bakeWorld(hs, hand, true);
    const cl = [0, 1, 2, 3].map(k => { const f = new T.Group(); f.rotation.y = k * PI / 2; hand.add(f); const j = new T.Group(); j.position.set(.22, .12, 0); f.add(j); add(j, box, STEEL, .1, -.16, 0, .07, .42, .12, 0, 0, .5); add(j, box, STEEL, .14, -.46, 0, .07, .34, .12, 0, 0, -.35); return j; }); g.add(a); return { ax: X(ax), bx: X(b), z: Z(y), off, a, rope, hand, cl, T: 13, i }; });
  const sm = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

  function tick(t, dt) {
    let i = 0; for (const l of lines) for (let k = 0; k < l.n; k++, i++) { const d = ((k / l.n * l.w.len + t * V) % l.w.len), p = d / l.w.len, [x, z, a] = l.w.at(d), rand = Math.min(1, Math.min(p, 1 - p) * l.w.len * 1.6), done = p > l.roh; set(i, x, BH, z, Math.max(.001, l.s * rand * (1 - .2 * ((k * 7) % 3) / 2)), done ? PAL[k % 5] : RAW, done, a); }
    for (const a of arms) { const p = (t / a.T + a.off) % 1, go = sm((p - .26) / .24) - sm((p - .76) / .24), x = a.ax + (a.bx - a.ax) * go; let lo = 5; if (p < .13) lo = 5 + (1.2 - 5) * sm(p / .1); else if (p < .26) lo = 1.2 + 3.8 * sm((p - .14) / .11); else if (p > .5 && p < .62) lo = 5 - 3.24 * sm((p - .5) / .1); else if (p >= .62 && p < .76) lo = 1.76 + 3.24 * sm((p - .64) / .11); const has = p > .12 && p < .63; a.a.position.set(x, 0, a.z); a.hand.position.y = lo; a.rope.position.y = (6.6 + lo + .4) / 2; a.rope.scale.y = 6.2 - lo; for (const j of a.cl) j.rotation.z = has ? -.12 : .4; set(i++, x, lo - .7, a.z, has ? .5 : .001, PAL[a.i], has); }
    for (const m of [bx, r1, r2]) m.instanceMatrix.needsUpdate = true; if (bx.instanceColor) bx.instanceColor.needsUpdate = true;
    W.forEach((k, n) => { const q = t * 5 + n * 1.9, y = Math.abs(Math.sin(q * .5)) * .05, u = Math.sin(q), v = Math.sin(q + 1.6); put(pBody, n, k, 0, .45 + y, 0, .36, .9, .34); put(pHead, n, k, 0, .98 + y, 0, .2, .2, .2); put(pBeard, n, k, 0, .86 + y, .13, .19, .2, .12); put(pBrim, n, k, 0, 1.11 + y, 0, .22, .08, .22); put(pHat, n, k, 0, 1.4 + y, 0, .2, .55, .2); put(pHand, n * 2, k, -.24, .86 + u * .1, .42 + v * .08, .08, .08, .08); put(pHand, n * 2 + 1, k, .24, .86 - u * .1, .42 - v * .08, .08, .08, .08); });
    for (const m of [pBody, pHat, pHead, pBeard, pHand, pBrim]) m.instanceMatrix.needsUpdate = true;
    for (const f of anim) f(t, dt);
  }
  tick(0, 0);

  // Vergrössern: Bild, Kollision und alle Orte
  g.scale.set(GR, GH, GR); for (const o of obs) { for (const k of ['x', 'z', 'hx', 'hz', 'r', 'belt', 'bx']) if (o[k]) o[k] *= GR; o.h *= GH; } for (const d of doors) { d.x *= GR; d.z *= GR; }
  const RM = ROOMS.map(r => [X(r[0]), Z(r[1]), X(r[2]), Z(r[3]), r[4]]), at = (x, z) => RM.find(r => x >= r[0] && x <= r[2] && z >= r[1] && z <= r[3]), P = (x, y, ...m) => [X(x) * GR, Z(y) * GR, ...m];
  return {
    name: 'Geschenkfabrik', lim: 26.6 * GR, edge: 29.6 * GR, rs: 3.6, weit: 1.15, g, obs, tick, doors, bossDoor: doors[6],
    start: P(1106, 1345, 0),
    spots: [P(1106, 1345, 0), P(1106, 445, PI), P(680, 560, PI), P(1546, 1202, 0), P(680, 1202, 0), P(1546, 560, PI)],
    teams: [[P(1106, 445, PI), P(1030, 445, PI), P(1182, 445, PI)], [P(1106, 1317, 0), P(1030, 1317, 0), P(1182, 1317, 0)]],
    drops: [[905, 705], [1307, 1057], [983, 881], [1229, 881], [680, 705], [680, 1057], [1484, 881], [1606, 881], [1307, 705], [905, 1057], [650, 881]].map(a => P(...a)),
    // Mögliche Endpunkte des Schlummernebels, alle in der Halle
    zones: [[975, 800], [1237, 962], [975, 962], [1237, 800]].map(a => P(...a)),
    exits: doors.map(d => [d.x, d.z]), seed: P(900, 600), seedB: P(1106, 1345),
    // Der General passt nur in die hohen Räume
    closed: (x, z, r) => z > Z(1489) * GR - r * .5 || (r > 1 && ((at(x / GR, z / GR) || [])[4] || 0) * GH < 5.2),
    roof: (x, y, z) => { const r = y > 2 && at(x / GR, z / GR); return !!r && y > r[4] * GH; },
    inside: (x, z) => z < Z(1497) * GR, snowZ: Z(1499) * GR,
    posts: [[874, 6.4, 534], [1338, 6.4, 534], [874, 6.4, 1228], [1338, 6.4, 1228], [1338, 3.7, 314], [874, 3.7, 486], [1338, 4.6, 1276], [874, 4.6, 1448], [514, 4.2, 534], [746, 4.2, 1228], [1466, 4.2, 534], [1622, 4.2, 1228]].map(([x, y, z]) => [X(x) * GR, y * GH, Z(z) * GR]),
    crane: (a, c, p, l) => { p.set(Math.sin(a) * 6.8 * GR, 6.5 * GH, Math.cos(a) * 8.4 * GR); l.set(c.x * .3, .9, c.z * .3); },
    light: { sun: [-10, 44, 14], sunI: .4, sky: 0xffeedd, gnd: 0xb09aa8, hemi: .78, warm: [0, 8.2, 3] }
  };
};
