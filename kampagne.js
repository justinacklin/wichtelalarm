/* Kampagne "Die Jagd nach dem goldenen Stern" für 1 bis 4 Leute. Die Regeln folgen "Quest for the Golden Trophy" aus Rec Room,
   Karten (kampagne-karten.js), Figuren und Gegenstände sind eigene:
   - Ein Treffer, und man ist eingeschneit. Wer noch steht, holt andere mit einem High Five zurück. Liegen alle, ist es vorbei.
   - Eine Waffe pro Hand und eine auf dem Rücken. Linke Maustaste ist die rechte Hand, rechte Maustaste die linke Hand.
   - Schilde halten Schwerter und Kugeln ab. Pfeile werfen Gegner um, auch Freunde nehmen durch Pfeile Schaden.
   - Dosen, Gegner und der König geben dem Team Gold, daraus wird am Schluss der Rang und der Inhalt der Truhe.
   Aufbau: Der Host (oder man selber, wenn man allein spielt: `chef()`) rechnet Gegner, Tore und Gold und schickt 15 Mal pro Sekunde einen Stand (`qs`).
   Alles Einmalige läuft als Ereignis über `ruf` (t: 'q', k: Art) und kommt bei allen in `hoer` an, auch beim Absender.
   Ob eine Figur getroffen wird, entscheidet jedes Gerät für sich selber (`getroffen`). Ob ein Gegner getroffen ist, entscheidet der Angreifer.
   K enthält die Werkzeuge aus index.html. */
window.Kampagne = K => {
const { T, sc, cam, add, M, box, sph, low, con, cyl, SN, RED, PINE, WOOD, DARK, GOLD, glow, bakeWorld, G, P, CFG, R4, S, tone, noise, now, puff, pop, say, feed, send, route, walk, navs, sees, solid, segHit, push, build, tief, streu, look, fwd, eye, $, ico, inp, keys, rnd, clamp, V, Stimme } = K;
const PI = Math.PI, GREY = M(0x6d6478), COOKIE = M(0xb8703a), ICING = M(0xfff5e1), SILVER = M(0xc9d2e4), HOT = M(0xff8a2a, 0xc04400), NIGHT = M(0x2b2433), wink = a => Math.atan2(Math.sin(a), Math.cos(a)), tmp = V(), tmp2 = V(), tmp3 = V();

/* ---------- Spielwerte ---------- */
const C = CFG.kampagne = {
  // Schwierigkeit: schutz = so viele Treffer hält man zusätzlich aus, freund = Pfeile treffen auch Freunde, neu = ganz von vorne, wenn alle liegen
  stufen: [{ name: 'Gemütlich', schutz: 1, freund: false, neu: false, tempo: .85, mehr: 0 }, { name: 'Original', schutz: 0, freund: true, neu: true, tempo: 1, mehr: 0 }, { name: 'Wild', schutz: 0, freund: true, neu: true, tempo: 1.2, mehr: .25 }],
  proSpieler: .4,                                     // so viel mehr Gegner pro zusätzliche Person
  schwert: { takt: .5, weit: 2.5, dmg: 2 }, bogen: { zug: .6, dmg: 2, v0: 20, v1: 50 }, armbrust: { laden: 1.5, dmg: 3, v: 62 }, schild: { winkel: 1.25, stoss: .7 },
  klatsch: 2.4, sicher: 2,                            // Reichweite für das High Five, danach so lange unverwundbar
  gold: { tot: 2000, freund: 500, dose: 50, dose2: 100 }, rang: [.88, .72, .5],
  typen: {
    s: { hp: 2, speed: 4.1, gold: 500, spheres: [[.62, .56, 1], [1.5, .44, 2]], um: 1.7 }, e: { hp: 5, speed: 4.7, gold: 1200, spheres: [[.62, .56, 1], [1.5, .44, 2]] },
    f: { hp: 1, speed: 2.8, gold: 700, spheres: [[.8, .6, 1], [1.5, .44, 1]], um: 2.4, pace: 3, ball: 8.5 }, F: { hp: 3, speed: 3, gold: 1500, spheres: [[.8, .6, 1], [1.5, .44, 1]], um: 1.6, pace: 3.4, ball: 8.5 },
    b: { hp: 2, speed: 3, gold: 900, spheres: [[.62, .56, 1], [1.5, .44, 2]], um: 1.7, pace: 3.6 }, m: { hp: 9, speed: 1.4, gold: 1400, spheres: [[.7, .82, 1], [1.75, .6, 1], [2.5, .42, 2]], pace: 2.8, ball: 12 },
    r: { hp: 7, speed: 1.7, gold: 2500, spheres: [[1, .85, 1], [2.2, .5, 1]], ruecken: 1 }, R: { hp: 9, speed: 2.1, gold: 3500, spheres: [[1, .85, 1], [2.2, .5, 1]], ruecken: 1 },
    K: { hp: 32, hpP: 20, speed: 2.4, gold: 15000, spheres: [[1.2, 1.05, 1], [2.9, .8, 1]], ruecken: 1, pace: 3.4, ball: 9.5 }
  }
};
const ART = 'sefFbmrRK', NAME = { schwert: 'Zuckerstangen-Schwert', schild: 'Lebkuchen-Schild', bogen: 'Mistelbogen', armbrust: 'Nussknacker-Armbrust' }, DING = ['', 'schwert', 'schild', 'bogen', 'armbrust'];
const SCHMUCK = ['', 'Rentiernase', 'Schellenkranz', 'Engelsflügel', 'Goldene Krone'], ROEM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];

/* ---------- Gegenstände: nach vorne ist +z ---------- */
const bogenG = new T.TorusGeometry(.55, .032, 6, 18, 2.3).rotateZ(-1.15).rotateY(-PI / 2), armG = new T.TorusGeometry(.36, .035, 6, 14, 2.1).rotateZ(-1.05).rotateY(-PI / 2).rotateZ(PI / 2);
function modell(art) { const g = new T.Group(), s = new T.Group();
  if (art === 'schwert') { for (let i = 0; i < 7; i++) add(s, box, i % 2 ? SN : RED, 0, .2 + i * .125, 0, .1 - i * .004, .126, .045); add(s, con, SN, 0, 1.15, 0, .055, .16, .03); add(s, box, GOLD, 0, .11, 0, .34, .06, .1); add(s, cyl, PINE, 0, -.02, 0, .04, .22, .04); add(s, sph, GOLD, 0, -.15, 0, .055); }
  else if (art === 'schild') { add(s, cyl, COOKIE, 0, 0, 0, .52, .1, .52, PI / 2); add(s, new T.TorusGeometry(.46, .035, 6, 26), ICING, 0, 0, .05); for (let i = 0; i < 8; i++) add(s, sph, [RED, PINE, GOLD][i % 3], Math.cos(i * .785) * .34, Math.sin(i * .785) * .34, .06, .045); both(q => add(s, sph, RED, q * .075, .05, .06, .11, .11, .05)); add(s, con, RED, 0, -.1, .06, .16, .2, .05, PI);
    // Rückseite, die man selber sieht: Zuckerrand, Holzkreuz und Riemen
    const ro = new T.TorusGeometry(.45, .05, 6, 26); add(s, ro, ICING, 0, 0, -.05); add(s, cyl, M(0x8f5227), 0, 0, -.045, .41, .03, .41, PI / 2); for (let i = 0; i < 12; i++) add(s, sph, i % 2 ? RED : SN, Math.cos(i * .5236) * .45, Math.sin(i * .5236) * .45, -.1, .035); add(s, box, WOOD, 0, 0, -.075, .8, .09, .04); add(s, box, WOOD, 0, 0, -.075, .09, .8, .04); add(s, box, RED, 0, 0, -.13, .3, .1, .05); both(q => add(s, sph, GOLD, q * .15, 0, -.13, .045)); }
  else if (art === 'bogen') { add(s, bogenG, WOOD, 0, 0, -.35); add(s, box, PINE, 0, 0, .2, .07, .2, .07); for (const y of [-.32, .32]) { add(s, sph, PINE, .03, y, .1, .05, .09, .05); add(s, sph, SN, .06, y * .9, .1, .03); } }
  else { add(s, box, WOOD, 0, 0, .05, .1, .12, .8); add(s, armG, GOLD, 0, .05, .12); add(s, box, RED, 0, .02, .47, .16, .16, .1); add(s, box, SN, 0, -.02, .53, .12, .05, .02); add(s, box, DARK, 0, -.13, -.18, .07, .2, .09, .3); add(s, box, GOLD, 0, .08, -.2, .06, .05, .16); }
  bakeWorld(s, g, true);
  if (art === 'bogen') { const f = new T.Group(), p = new T.Group(); g.userData.sehne = both2(q => { const h = new T.Group(); h.position.set(0, q * .5, -.13); g.add(h); const m = add(h, box, SN, 0, 0, 0, .012, .5, .012); return { h, m, q }; }); pfeilTeil(p); bakeWorld(p, f, true); g.add(f); g.userData.pfeil = f; zug(g, 0); }
  if (art === 'armbrust') { const f = new T.Group(), p = new T.Group(); pfeilTeil(p, .5); bakeWorld(p, f, true); f.position.set(0, .09, .25); g.add(f); g.userData.bolzen = f; }
  return g; }
function both(f) { f(-1); f(1); } function both2(f) { return [f(-1), f(1)]; }
function pfeilTeil(p, k = 1) { add(p, cyl, WOOD, 0, 0, 0, .017, .8 * k, .017, PI / 2); add(p, con, RED, 0, 0, .44 * k, .045, .12, .045, PI / 2); both(q => add(p, box, SN, q * .025, 0, -.36 * k, .04, .008, .12)); }
function zug(g, z) { const u = g.userData, b = -.13 - z * .42; for (const { h, m, q } of u.sehne) { const dz = b + .13, l = Math.hypot(.5, dz); m.scale.y = l; m.position.set(0, -q * .25, dz / 2); m.rotation.x = Math.atan2(dz, -q * .5); } u.pfeil.position.z = b + .4; }

/* ---------- Schmuck aus der Truhe, getragen an der eigenen Figur ---------- */
function schmuck(b, u, k, fig) { const w = fig > 0 && fig < 4;
  if (k === 1) { add(u.hat, sph, M(0xff3030, 0xaa1010), 0, w ? -.14 : -.04, w ? .5 : .27, .085); glow(0, w ? -.14 : -.04, w ? .56 : .34, .7, 0xff3030, u.hat); }
  else if (k === 2) for (let i = 0; i < 9; i++) add(b, sph, GOLD, Math.cos(i * .7) * .4, w ? .98 : 1.3, Math.sin(i * .7) * .36, .065);
  else if (k === 3) both(q => { for (let i = 0; i < 3; i++) add(b, sph, SN, q * (.3 + i * .13), 1.25 - i * .13, -.36, .24 - i * .03, .13, .05, 0, 0, q * (.7 - i * .35)); });
  else if (k === 4) { const y = w ? .14 : .26, r = w ? .37 : .29; add(u.hat, cyl, GOLD, 0, y, 0, r, .13, r); for (let i = 0; i < 7; i++) add(u.hat, con, GOLD, Math.cos(i * .9) * r * .92, y + .15, Math.sin(i * .9) * r * .92, .07, .2, .07); add(u.hat, sph, RED, 0, y, r, .05); } }
let besitz = []; try { besitz = JSON.parse(localStorage.getItem('wichtelalarm-schmuck') || '[]').filter(i => i > 0 && i < 5); } catch (e) {}

/* ---------- Gegner bauen ---------- */
function figur(a) { const typ = a === 'm' ? 'schnee' : a === 'f' || a === 'F' || a === 'b' ? 'flink' : 'wichtel', o = build(typ), u = o.userData, b = u.body; u.gun.visible = false; const st = new T.Group();
  const elite = a === 'e' || a === 'F' || a === 'R'; if (elite) b.traverse(x => { if (x.isMesh && x.material === M(0xd3202f)) x.material = NIGHT; if (x.isMesh && x.material === M(0x2f9b5c)) x.material = NIGHT; if (x.isMesh && x.material === M(0x6b4a9a)) x.material = M(0x8f1d14); if (x.isMesh && x.material === M(0xe07b39)) x.material = M(0x8f1d14); });
  if (a === 's' || a === 'e') { const w = u.waffe = modell('schwert'); w.position.set(-.45, .95, .5); w.rotation.x = .5; w.scale.setScalar(elite ? 1.1 : .9); b.add(w); if (elite) add(b, box, GOLD, 0, 1.33, .02, .95, .07, .95); }
  else if (a === 'f' || a === 'F') { // Propeller auf dem Rücken und eine Glutkanone
    add(st, cyl, GREY, 0, 1, -.5, .2, .6, .2); add(st, cyl, DARK, 0, 1.75, -.5, .03, 1.1, .03); add(st, cyl, DARK, -.42, .95, .5, .15, .6, .15, PI / 2); add(st, cyl, elite ? RED : GOLD, -.42, .95, .8, .18, .1, .18, PI / 2); add(st, sph, HOT, -.42, .95, .82, .12); bakeWorld(st, b, true); const p = u.prop = new T.Group(); p.position.set(0, 2.3, -.5); add(p, box, elite ? RED : SN, 0, 0, 0, 1.7, .03, .16); add(p, box, elite ? RED : SN, 0, 0, 0, .16, .03, 1.7); b.add(p); }
  else if (a === 'b') { add(st, cyl, WOOD, 0, .9, -.55, .38, .6, .38); for (let i = 0; i < 4; i++) add(st, sph, [RED, GOLD, PINE, RED][i], Math.cos(i * 1.6) * .18, 1.28, -.55 + Math.sin(i * 1.6) * .18, .18); bakeWorld(st, b, true); u.waffe = new T.Group(); add(u.waffe, sph, RED, 0, 0, 0, .24); add(u.waffe, cyl, GOLD, 0, .25, 0, .06, .08, .06); u.waffe.position.set(-.42, 1.2, .5); b.add(u.waffe); }
  else if (a === 'r' || a === 'R' || a === 'K') { // Glühweinfass als Rüstung, die Zielscheibe sitzt hinten
    const k = a === 'K'; add(st, cyl, elite ? NIGHT : k ? RED : WOOD, 0, .75, 0, .78, 1.15, .72); for (const y of [.3, 1.2]) add(st, cyl, elite ? RED : k ? GOLD : SILVER, 0, y, 0, .82, .1, .76); add(st, cyl, SN, 0, .78, -.72, .42, .08, .42, PI / 2); add(st, cyl, RED, 0, .78, -.75, .29, .08, .29, PI / 2); add(st, cyl, GOLD, 0, .78, -.78, .13, .08, .13, PI / 2);
    if (k) { u.hat.visible = false; add(st, cyl, GOLD, 0, 1.42, 0, .44, .24, .44); for (let i = 0; i < 8; i++) add(st, con, GOLD, Math.cos(i * .785) * .4, 1.68, Math.sin(i * .785) * .4, .09, .32, .09); add(st, sph, RED, 0, 1.44, .43, .09); add(st, cyl, SN, 0, 1.28, 0, .5, .12, .5); const h = K.SKIN, w = K.BEARD; add(st, sph, h, 0, 1.02, .6, .42, .3, .2); add(st, con, w, 0, .5, .74, .42, .8, .16, PI); add(st, sph, w, 0, .84, .74, .44, .17, .14); add(st, sph, h, 0, 1, .84, .11); both(q => { add(st, sph, SN, q * .17, 1.12, .76, .1, .11, .06); add(st, sph, DARK, q * .16, 1.11, .81, .05); add(st, box, w, q * .18, 1.26, .78, .24, .07, .08, 0, 0, q * .35); add(st, sph, w, q * .16, .88, .84, .19, .08, .08, 0, 0, -q * .25); }); }
    else { add(st, cyl, elite ? RED : SILVER, 0, 1.5, 0, .45, .3, .45); add(st, box, DARK, 0, 1.5, .42, .5, .06, .1); u.hat.position.y = 1.62; }
    bakeWorld(st, b, true); const w = u.waffe = new T.Group(), q = new T.Group(); add(q, cyl, WOOD, 0, .3, 0, .05, 2, .05); if (k) both(s => add(q, cyl, SILVER, s * .3, 1.1, 0, .32, .08, .32, PI / 2)); else { add(q, con, SILVER, 0, 1.45, 0, .1, .4, .1); add(q, box, elite ? RED : GOLD, .16, 1.1, 0, .34, .4, .05); } bakeWorld(q, w, true); w.position.set(-.75, .9, .35); b.add(w);
    if (k) { const s = u.stern = new T.Group(); for (let i = 0; i < 5; i++) add(s, con, GOLD, Math.sin(i * 1.2566) * .2, Math.cos(i * 1.2566) * .2, 0, .13, .4, .08, 0, 0, -i * 1.2566); s.position.set(.75, 1.5, .2); b.add(s); glow(0, 0, 0, 1.4, 0xffc040, s); } }
  return o; }
const GR = { r: 1.25, R: 1.3, K: 1.85, e: 1.08 };

/* ---------- Zustand ---------- */
const Q = { akt: 0, t: 0, gold: 0, stufe: 1, hand: ['', '', ''], unten: false, schutz: 0 };
let karte = null, karten = null, shots = [], bomben = [], hs = [{}, {}], nr = 0, tote = new Set(), kugel = null, stern = null, bildT = 0, blase = 0, vor = [0, 0], festS = [0, 0], enden = 0, clones = [];
// Nur beim Host
let H = null;
const chef = () => K.isHost || !K.inRoom, allein = () => !K.inRoom, ST = () => C.stufen[Q.stufe], ids = () => G.ids || [0], schildAuf = () => !Q.unten && ((Q.hand[1] === 'schild' && hs[1].an) || (Q.hand[0] === 'schild' && hs[0].an));
const ruf = m => { m.t = 'q'; m.f = G.id; m.n = Q.akt; send(m); hoer(m); }, r2 = v => Math.round(v * 100) / 100, num = (v, a = -99, b = 99) => clamp(+v || 0, a, b);
const leute = () => { const a = []; if (!G.spec) a.push({ id: G.id, p: P.p, vx: P.vx || 0, vz: P.vz || 0, unten: Q.unten, ding: Q.hand.some(Boolean) }); for (const q of R4) if (q.on && q.id !== G.id) a.push({ id: q.id, p: q.p, vx: q.v.x, vz: q.v.z, unten: !!q.unten, ding: !!(q.e && (q.e[0] || q.e[1])) }); return a; };

/* ---------- Anzeige ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
.kamp #therm,.kamp #ammo,.kamp #combo{display:none!important}
#sl3{display:none}.kamp #slots #sl3{display:block}.kamp #slots span{overflow:visible}.kamp #slots small{position:absolute;left:0;right:0;bottom:-3px;transform:translateY(100%);text-align:center;font:700 13px/1.2 var(--text);-webkit-text-stroke:3px var(--iron);paint-order:stroke fill;white-space:nowrap}.kamp #slots{margin-bottom:18px;gap:13px}.kamp #slots span{width:80px;padding-inline:18px}.kamp.tch #slots{display:flex;margin:0;position:fixed;right:calc(20px + env(safe-area-inset-right));top:96px;transform:scale(.72);transform-origin:right top}
#qp{position:absolute;left:50%;top:61%;transform:translateX(-50%);background:var(--cream);color:var(--iron);border:3px solid var(--iron);border-radius:10px;padding:6px 14px 7px 8px;font:700 18px/1.2 var(--text);display:flex;gap:9px;align-items:center;white-space:nowrap}#qp[hidden]{display:none}#qp kbd{background:var(--cheese);border:2px solid var(--iron);border-radius:7px;padding:2px 9px;font:700 17px/1.2 var(--text)}
#qz{position:absolute;left:0;right:0;bottom:22px;text-align:center;font:700 18px/1.3 var(--text);-webkit-text-stroke:5px var(--iron);paint-order:stroke fill;padding:0 240px}
#qk{position:absolute;left:16px;top:130px;background:var(--red);border:3px solid var(--iron);border-radius:9px;padding:4px 10px;font:700 15px/1.2 var(--text)}
#qf{position:fixed;inset:0;background:#1d172b;opacity:0;pointer-events:none;z-index:1}#qs{position:absolute;inset:0;opacity:0;transition:opacity .3s;background:radial-gradient(circle at 50% 45%,rgba(223,240,255,.05) 20%,rgba(223,240,255,.85) 100%)}
.rang{font:400 92px/1 var(--head);color:var(--cheese);-webkit-text-stroke:10px var(--iron);paint-order:stroke fill;padding:4px 20px}.beute{display:flex;align-items:center;gap:12px;font-weight:700}.beute svg{width:56px;height:56px}
@media(max-height:480px){.rang{font-size:38px;padding:0 20px;-webkit-text-stroke-width:7px}#qk{top:92px;font-size:13px}#qz{font-size:14px;padding:0 170px;bottom:12px}#qp{font-size:15px}.beute svg{width:40px;height:40px}}
@media(max-width:900px){.kamp:not(.tch) #qz{bottom:108px;padding:0 16px}}@media(max-width:900px) and (max-height:480px){.kamp:not(.tch) #qz{bottom:86px}.kamp:not(.tch) #qp{top:50%}}
</style>`);
$('hud').insertAdjacentHTML('beforeend', '<div id="qs"></div><div id="qz"></div><div id="qk" hidden>Kakao-Schutz</div><div id="qp" hidden><kbd></kbd><span></span></div>'); $('hud').insertAdjacentHTML('afterend', '<div id="qf"></div>'); $('slots').insertAdjacentHTML('beforeend', '<span id="sl3"></span>');
const text = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
function slots() { const n = K.pad ? ['ZL', 'ZR', 'Wechsel'] : K.touch ? ['Links', 'Rechts', 'Rücken'] : ['Maus rechts', 'Maus links', 'Rücken']; [1, 0, 2].forEach((h, i) => { const e = $('sl' + (i + 1)), d = Q.hand[h]; e.className = h < 2 && d ? 'on' : ''; e.innerHTML = (d ? ico(d) : '') + '<small></small>'; e.lastChild.textContent = n[i]; }); $('tSwap').innerHTML = ico(Q.hand[2] || 'reload'); $('tLoad').innerHTML = ico(Q.hand[1] || 'hand'); }
function hud() { $('score').hidden = false; $('combo').hidden = true; K.flaps($('score'), Math.max(0, Math.round(Q.gold))); text('wave', Q.akt ? 'Akt ' + ROEM[Q.akt] : 'Start'); $('qk').hidden = Q.schutz < 1; text('qk', 'Kakao-Schutz' + (Q.schutz > 1 ? ' x' + Q.schutz : '')); board(); }
function board() { const b = $('board'); b.textContent = ''; if (allein()) return; for (const id of ids()) { const d = document.createElement('div'), n = document.createElement('span'), v = document.createElement('span'), u = id === G.id ? Q.unten : R4[id].unten; n.textContent = id === G.id ? 'Du' : K.names[id] || '?'; v.textContent = u ? 'eingeschneit' : ''; d.style.color = K.hex(id); if (u) n.className = 'x'; d.append(n, v); b.append(d); } }
let restF = 0, restB = false;
function zielText() { if (Q.ende) return ''; if (Q.unten) return allein() ? '' : 'Eingeschneit! Jemand muss dich abklatschen.'; const l = leute().filter(p => p.unten && p.id !== G.id); if (l.length) return 'Klatsch ' + l.map(p => K.names[p.id]).join(' und ') + ' ab!';
  if (stern) return 'Hol dir den goldenen Stern!'; if (!karte) return ''; if (karte.ziel && karte.ziel.an) { const p = leute().filter(q => !q.unten), da = p.filter(q => drauf(q.p)).length; return p.length > 1 ? 'Alle auf die Plattform: ' + da + ' von ' + p.length : 'Stell dich auf die Plattform vor der Tür'; }
  if (!Q.akt) return Q.hand.some(Boolean) ? 'Alle brauchen eine Waffe' : 'Nimm dir Waffen von der Wand'; const h = karte.hebel.filter(e => !e.an).length; if (restB && h) return 'Zieht die Hebel: noch ' + h; if (restB) return ''; return 'Weiter durch das offene Tor'; }
const drauf = p => { const r = karte.ziel.r; return p.x > r[0] && p.x < r[2] && p.z > r[1] && p.z < r[3]; };
const taste = () => K.pad ? 'Linker Knopf' : K.touch ? 'Hand' : K.nimm();

/* ---------- Akt laden ---------- */
function leeren() { for (const s of shots) sc.remove(s.o); for (const b of bomben) { sc.remove(b.o); sc.remove(b.r); } shots = []; bomben = []; K.clearAll(); if (kugel) sc.remove(kugel.o); if (stern) sc.remove(stern.o); kugel = stern = null; for (const c of clones) sc.remove(c.o); clones = []; tote.clear(); }
function laden(n) { leeren(); $('boss').hidden = true; const alt = karte; karten = karten || window.KampagneKarten({ T, sc, add, M, box, sph, low, con, cyl, SN, RED, PINE, WOOD, DARK, LIT: K.LIT, GOLD, glow, bakeWorld, modell }); karte = karten.bau(n); sc.add(karte.g); K.setMap(0, karte); K.fog(karte.nebel || 0xe9a7b8); if (alt) alt.weg(); Q.akt = n; Q.t = 0; Q.unten = false; Q.ende = false; restF = 0; restB = false;
  Q.schutz = Math.max(Q.schutz, ST().schutz); const i = Math.max(0, ids().indexOf(G.id)), s = karte.spots[ids().length > 1 ? i % 4 : 0], x = ids().length > 1 ? s[0] : karte.start[0]; P.p.set(x, 0, s[1]); P.yaw = P.pitch = 0; P.vy = 0; P.safe = 1.5; sicher.copy(P.p); K.fresh(); hs = [{ cd: 0 }, { cd: 0 }]; for (const q of R4) { q.unten = false; if (q.on) { const k = karte.spots[Math.max(0, ids().indexOf(q.id)) % 4]; q.p.set(k[0], 0, k[1]); q.t.copy(q.p); } }
  if (karte.def.kugel) { const o = new T.Group(), s = new T.Group(); add(s, sph, SN, 0, 0, 0, 1.2); for (let i = 0; i < 7; i++) add(s, sph, i % 2 ? RED : PINE, Math.cos(i * 2.4) * 1.05, Math.sin(i * 1.3) * .8, Math.sin(i * 2.4) * .85, .3); bakeWorld(s, o); sc.add(o); kugel = { o, x: karte.def.kugel[0], z: karte.def.kugel[1], vx: 0, vz: 0, tx: karte.def.kugel[0], tz: karte.def.kugel[1] }; }
  if (chef()) hostAkt(n); G.time = 0; slots(); hud(); blase = 1; say(n ? 'Akt ' + ROEM[n] + ': ' + karte.name : karte.name, karte.def.tipp); if (n === 1) setTimeout(() => Stimme.sag('start'), 1200); }

/* ---------- Start und Ende ---------- */
function anfang(stufe) { P.warm = 100; Object.assign(Q, { stufe, gold: 0, schutz: 0, hand: ['', '', ''], ende: false, unten: false }); H = null; document.body.classList.add('kamp'); Object.assign(G, { mode: 'quest', state: 'play', up: {}, wave: 1, combo: 1, comboT: 0, storm: 0, cool: 0, loading: 0, slow: 0, queue: [], over: 0, phase: 'quest', soS: 0 }); K.bn.hide(); $('boss').hidden = true; K.mark(); K.show(''); }
function solo(stufe) { G.id = 0; G.ids = [0]; G.spec = G.fell = false; anfang(stufe); $('pauseP').hidden = true; laden(0); K.lock(); }
function netzStart(m) { const o = K.okOpt(m.o); G.ids = (m.ids || []).filter(i => K.names[i] !== undefined); G.fell = !!G.spec; anfang(o.d); $('pauseP').hidden = false; for (const q of R4) { K.dress(q); q.on = G.ids.includes(q.id) && q.id !== G.id; q.o.visible = q.on; q.unten = false; q.e = null; q.tag.style.opacity = 0; q.tag.style.color = K.hex(q.id); q.warm = q.max = 100; q.seen = 0; } if (!m.mid) laden(0); K.lock(); }
function ende(m) { Q.ende = true; Q.gold = m.g; hud(); const g = clamp(m.g / Math.max(1, m.m), 0, 1), r = C.rang.findIndex(x => g >= x), rang = r < 0 ? 3 : r, best = 4 - rang; S.win(); if (!K.pad || K.sofa < 1) Stimme.sag('sieg');
  let neu = 0; if (!G.spec) { for (let i = best; i > 0 && !neu; i--) if (!besitz.includes(i)) neu = i; if (neu) { besitz.push(neu); try { localStorage.setItem('wichtelalarm-schmuck', JSON.stringify(besitz)); } catch (e) {} } }
  setTimeout(() => { if (G.mode !== 'quest') return; G.state = 'end'; $('endT').textContent = 'Der goldene Stern ist gerettet'; const s = $('stats'); s.innerHTML = '<div class="rang"></div><div class="flap"></div><div class="beute">' + ico('truhe') + '<span></span></div>'; s.children[0].textContent = 'SABC'[rang]; K.flaps(s.children[1], Math.round(m.g)); s.querySelector('.beute span').textContent = G.spec ? 'Jede Person bekommt eine Truhe' : neu ? 'In deiner Truhe: ' + SCHMUCK[neu] + '. Anziehen unter Meine Figur.' : 'Du hast schon allen Schmuck für diesen Rang';
    $('again').textContent = 'Nochmal'; if (allein()) { $('again').hidden = false; $('toLob').hidden = true; $('endP').textContent = 'Stufe ' + ST().name; } else K.endInfo(); K.show('end'); }, 3200); }
function weg() { if (G.mode !== 'quest' && !karte) return; leeren(); H = null; if (karte) { const k = karte; karte = null; K.setMap(0); k.weg(); } document.body.classList.remove('kamp'); K.fog(0xe9a7b8); Q.unten = false; for (const q of R4) { q.unten = false; q.e = null; q.o.userData.body.rotation.x = 0; q.tag.lastChild.style.display = ''; if (q.zeug) { for (const m of [...q.zeug.m, q.zeug.h]) if (m && m.parent) m.parent.remove(m); q.zeug = null; } } hand.visible = klatschH.visible = false; $('qs').style.opacity = 0; $('qf').style.opacity = 0; $('qp').hidden = true; text('qz', ''); K.slots(); }

/* ---------- Host: Ablauf ---------- */
const viele = w => { const n = Math.max(1, ids().length), k = 1 + (n - 1) * C.proSpieler + ST().mehr, a = [...w], z = Math.round(a.length * k); if (w === 'K') return a; for (let i = 0; a.length < z; i++) a.push(w[i % w.length] === 'R' ? 'r' : w[i % w.length]); return a; };
function hostAkt(n) { const d = karte.def, neu = !H || n === 0; if (neu) { H = { max: 0, cp: 0 }; Q.gold = 0; } if (H.akt !== n) { H.cp = Q.gold; for (const k of d.kampf) for (const w of k.wellen.concat(k.hilfe || [])) for (const a of viele(w)) H.max += C.typen[a].gold; for (const x of karte.dosen) H.max += x.gross ? C.gold.dose2 : C.gold.dose; }
  Object.assign(H, { akt: n, raum: d.kampf.map(() => ({ s: 0, w: 0 })), warte: [], t0: n ? 2.5 : 0, aus: 0, geh: 0, sT: 0, hilfe: 0 }); }
function weiter(n) { ruf({ k: 'akt', a: n, g: Q.gold, d: Q.stufe }); }
function hostTick(dt) { if (!H || Q.ende || H.halt) return; const p = leute(), leb = p.filter(q => !q.unten); if (!p.length) return;
  if (!leb.length) { H.aus += dt; if (H.aus > .9) { H.halt = true; ruf({ k: 'aus' }); const a = Q.akt, h = H; setTimeout(() => { if (G.mode !== 'quest' || H !== h || G.state === 'end') return; H.halt = false; if (vonVorne() && a) { H = null; Q.gold = 0; weiter(0); } else { Q.gold = H.cp = Math.max(0, H.cp - (a ? C.gold.tot * 2 : 0)); weiter(a); } }, 3600); } return; } H.aus = 0;
  if (H.t0 > 0 && (H.t0 -= dt) <= 0) ruf({ k: 'tor', i: 0 });
  const D = karte.def; if (!Q.akt) { const an = p.every(q => q.ding); if (an !== karte.ziel.an) ruf({ k: 'ziel', a: an ? 1 : 0 }); }
  // Räume: betreten, Wellen, Tor
  D.kampf.forEach((k, i) => { const r = H.raum[i], lebt = () => G.foes.filter(f => f.raum === i).length + H.warte.filter(w => w.raum === i).length;
    if (!r.s) { if (leb.some(q => q.p.x > k.r[0] && q.p.x < k.r[2] && q.p.z > k.r[1] && q.p.z < k.r[3])) { r.s = 1; r.w = 0; welle(i, k.wellen[0]); ruf({ k: 'kampf', i, a: 1 }); } return; }
    if (r.s !== 1) return; const n = lebt();
    if (k.koenig) return;
    if (k.hebel) { const an = karte.hebel.filter(e => e.an).length; while (r.w < an) { r.w++; welle(i, k.wellen[r.w]); if (r.w === k.hebel) welle(i, k.wellen[r.w + 1] || 's'); } if (an >= k.hebel && !lebt()) fertig(i, k); return; }
    if (n <= (r.w < k.wellen.length - 1 ? 1 : 0)) { r.pause = (r.pause || 0) + dt; if (r.pause > 1) { r.pause = 0; r.w++; if (r.w < k.wellen.length) welle(i, k.wellen[r.w]); else if (!n) fertig(i, k); else r.w--; } } });
  // Nachschub, einer nach dem anderen
  for (const w of H.warte) w.t -= dt; for (const w of H.warte.filter(w => w.t <= 0)) { if (G.foes.length > 20) { w.t = .5; continue; } auf(w); } H.warte = H.warte.filter(w => w.t > 0);
  gegner(dt, leb); if (kugel) rollen(dt, p);
  // Alle auf der Plattform
  if (karte.ziel && karte.ziel.an && leb.every(q => drauf(q.p))) { H.geh += dt; if (H.geh > 1.1) { H.geh = 0; weiter(Q.akt + 1); return; } } else H.geh = 0;
  if (stern && leb.some(q => Math.hypot(q.p.x - stern.x, q.p.z - stern.z) < 1.5)) { ruf({ k: 'ende', g: Q.gold, m: H.max }); return; }
  H.sT -= dt; if (H.sT <= 0 && K.inRoom) { H.sT = .066; send({ t: 'qs', n: Q.akt, z: r2(Q.t), g: Math.round(Q.gold), l: rest(), c: H.raum.some(r => r.s === 1) ? 1 : 0, b: kugel ? [r2(kugel.x), r2(kugel.z)] : 0, a: G.foes.map(f => [f.id, ART.indexOf(f.a), r2(f.p.x), r2(f.p.y), r2(f.p.z), r2(f.yaw), f.zst, r2(f.hp / f.max)]) }, true); }
  restF = rest(); restB = H.raum.some(r => r.s === 1); }
const rest = () => H ? G.foes.length + H.warte.length : restF;
function fertig(i, k) { H.raum[i].s = 2; if (k.tor !== undefined) ruf({ k: 'tor', i: k.tor, g: 1 }); else ruf({ k: 'kampf', i, a: 0 }); if (k.tor !== undefined && k.tor === Math.max(...karte.def.kampf.map(q => q.tor || 0))) ruf({ k: 'ziel', a: 1 }); }
function welle(i, w) { const k = karte.def.kampf[i]; viele(w).forEach((a, j) => H.warte.push({ a, raum: i, t: .3 + j * .45, k })); }
function auf(w) { const l = leute().filter(q => !q.unten); let best = null, bs = -1e9; for (const p of w.k.auf) { const d = Math.min(...l.map(q => Math.hypot(q.p.x - p[0], q.p.z - p[1])), 60), nah = G.foes.some(f => f.auf > 0 && Math.hypot(f.p.x - p[0], f.p.z - p[1]) < 1.5), s = (d < 5 ? -50 : 0) - (nah ? 40 : 0) - Math.abs(d - 14) * .4 + rnd(0, 9); if (s > bs) { bs = s; best = p; } }
  const p = w.a === 'K' ? karte.def.thron : best, f = neu(++nr, w.a, p[0] + rnd(-.4, .4), p[1] + rnd(-.4, .4)); f.raum = w.raum; f.auf = w.a === 'K' ? 2 : .9; f.t = rnd(.8, 1.6); }
function neu(id, a, x, z) { const c = C.typen[a], o = figur(a), n = Math.max(1, ids().length), hp = c.hp + (c.hpP || 0) * (n - 1), f = { id, a, type: a === 'K' ? 'boss' : a === 'm' ? 'schnee' : 'wichtel', c, o, hp, max: hp, p: V().set(x, 0, z), z: V().set(x, 0, z), yaw: 0, zy: 0, sc: GR[a] || 1, ani: Math.random() * 6, zst: 1, wind: 0, hurt: 0, um: 0, dir: Math.random() < .5 ? -1 : 1, vy: 0, seit: performance.now() };
  o.scale.setScalar(f.sc); o.position.copy(f.p); o.visible = false; sc.add(o); const k = f.kiste = new T.Group(), s = new T.Group(), q = a === 'K' ? 2.6 : 1.25, m = [RED, PINE, M(0x2f6fd6), M(0x7a49b8)][id % 4]; add(s, box, m, 0, .5, 0, 1); add(s, box, GOLD, 0, .5, 0, 1.03, 1.02, .2); add(s, box, GOLD, 0, .5, 0, .2, 1.02, 1.03); bakeWorld(s, k); k.scale.setScalar(q); k.position.copy(f.p); sc.add(k); G.foes.push(f); if (a === 'K') { $('boss').hidden = false; $('bossN').textContent = 'König Wichtel der Erste'; S.event(); say('Der Wichtelkönig!', 'Er hat den goldenen Stern. Triff ihn am Rücken!'); } return f; }

/* Zustand eines Gegners als Zahl (zst): 1 steckt im Geschenk, 2 holt aus, 4 liegt oder ist benommen, 8 rast, 16 dreht sich */
function gegner(dt, leb) { let holt = 0; for (const f of G.foes) if (f.wind > 0) holt++; const pl = 2; let plaene = pl, tok = 1 + leb.length; const tempo = ST().tempo;
  for (const f of G.foes) { const c = f.c; if (f.auf > 0) { f.auf -= dt; f.zst = 1; continue; } if (f.tot) continue; f.hurt -= dt; f.zst = 0;
    const flug = f.a === 'f' || f.a === 'F', schwer = c.ruecken;
    f.zt = (f.zt || 0) - dt; if (!f.ziel || f.zt <= 0 || !leb.some(q => q.id === f.ziel)) { f.zt = f.a === 'K' ? 4 : 1.4; let b = null, bd = 1e9; for (const q of leb) { const d = q.p.distanceTo(f.p) * rnd(.85, 1.15); if (d < bd) { bd = d; b = q; } } f.zi = b; f.ziel = b && b.id; }
    const zi = leb.find(q => q.id === f.ziel) || leb[0], tx = zi.p.x, tz = zi.p.z, dx = tx - f.p.x, dz = tz - f.p.z, d = Math.hypot(dx, dz) || .1, soll = Math.atan2(dx, dz);
    // Umgeworfen
    if (f.um > 0) { f.um -= dt; f.zst = 4; f.wind = 0; f.rast = 0; f.dreh = 0; if (flug) { f.p.y = Math.max(0, f.p.y - 9 * dt); if (f.p.y < .3 && inSee(f.p.x, f.p.z)) { ko(f, f.von || 0); continue; } } continue; }
    const drehen = (z, r) => { const q = wink(z - f.yaw); f.yaw += clamp(q, -r * dt, r * dt); };
    if (f.rast > 0) { // Ritter rast geradeaus, bis er irgendwo anstösst
      f.rast -= dt; f.zst = 8; const v = (f.a === 'K' ? 9.5 : 11.5) * tempo, ox = f.p.x + Math.sin(f.yaw) * v * dt, oz = f.p.z + Math.cos(f.yaw) * v * dt; f.p.x = ox; f.p.z = oz; push(f.p, .8, 0); if (Math.hypot(f.p.x - ox, f.p.z - oz) > .04 || seeVor(f, 1)) f.rast = 0; if (f.rast <= 0) { f.um = f.a === 'K' ? 1.7 : 2; ruf({ k: 'rums', x: r2(f.p.x), z: r2(f.p.z) }); } continue; }
    if (f.dreh > 0) { f.dreh -= dt; f.zst = 16; f.yaw += 13 * dt; if (d > .8) laufen(f, dx / d, dz / d, 4 * tempo, dt); if (f.dreh <= 0) f.um = 2.2; continue; }
    if (f.wind > 0) { f.zst = 2; f.wind -= dt * tempo; drehen(soll, f.a === 'K' ? 1.1 : f.a === 'r' ? (f.wind > .35 ? 4 : 0) : 5); if (f.wind <= 0) angriff(f, zi, d); continue; }
    f.t -= dt * tempo; let gx = 0, gz = 0, v = c.speed * tempo;
    if (flug) { const w = f.a === 'F' ? 9.5 : 8, s = d > w + 1.5 ? 1 : d < w - 2 ? -1 : 0; gx = dx / d * s - dz / d * .6 * f.dir; gz = dz / d * s + dx / d * .6 * f.dir; if (Math.random() < dt * .25) f.dir *= -1; const h = Math.min(2.5 + Math.sin(Q.t * 1.6 + f.id) * .35, karte.hoehe(f.p.x, f.p.z) - 2.4); f.p.y += (h - f.p.y) * Math.min(1, dt * 2); }
    else { // Weg suchen, höchstens zwei pro Bild
      const fern = f.a === 'b' ? 9 : f.a === 'm' ? 12 : 0, sicht = fern && d < fern + 3 && sees(tmp.set(f.p.x, 1.3, f.p.z), tmp2.set(tx, zi.p.y + 1.3, tz)); f.plan = (f.plan || 0) - dt;
      if (sicht && d > 4) { if (d < fern - 3) { gx = -dx / d; gz = -dz / d; v *= .6; } } else { if (f.plan <= 0 && plaene > 0) { plaene--; f.plan = rnd(.45, .8); f.weg = route(navs()[f.a === 'K' ? 1 : 0], f.p.x, f.p.z, tx, tz, false); f.wp = 0; }
        const w = f.weg && f.weg[f.wp]; if (w) { const ax = w.x - f.p.x, az = w.z - f.p.z, q = Math.hypot(ax, az); if (q < .4) f.wp++; else { gx = ax / q; gz = az / q; } } else if (d > 1.4 && !seeVor(f, .8, dx / d, dz / d)) { gx = dx / d; gz = dz / d; } } }
    // Abstand zueinander
    for (const o of G.foes) if (o !== f && !(o.auf > 0)) { const ax = f.p.x - o.p.x, az = f.p.z - o.p.z, q = ax * ax + az * az, m = schwer || o.c.ruecken ? 5 : 1.9; if (q < m && q > .0001) { gx += ax / q * .7; gz += az / q * .7; } }
    const nahG = f.a === 'K' ? 2.6 : 1.5; if (d < nahG && !flug) gx = gz = 0; const l = Math.max(1, Math.hypot(gx, gz)); laufen(f, gx / l, gz / l, v, dt); f.lauf = Math.hypot(gx, gz) > .1;
    const vorne = d < 9 || flug || !f.lauf; drehen(vorne ? soll : Math.atan2(gx, gz), f.a === 'K' ? 1.25 : schwer ? 2.2 : 7);
    // Angriff mit Vorwarnung
    const hoch = Math.abs(zi.p.y - f.p.y), sieht = () => sees(tmp.set(f.p.x, f.p.y + 1.2, f.p.z), tmp2.set(tx, zi.p.y + 1.3, tz)); if (f.t > 0) continue;
    if (f.a === 's' || f.a === 'e') { if (d < 2 && hoch < 1.3) { f.wind = f.a === 'e' ? .45 : .6; } }
    else if (f.a === 'r') { if (d < 11 && d > 2 && hoch < 1.5 && sieht()) f.wind = 1.15; else if (d <= 2 && hoch < 1.5) { f.wind = .7; f.nah = true; } }
    else if (f.a === 'R') { if (d < 6 && hoch < 1.5) f.wind = .9; }
    else if (f.a === 'K') { if (d < 3.7 && hoch < 1.6) { f.wind = .85; f.was = 'axt'; } else if (sieht()) { f.was = f.hp < f.max * .5 && d > 5 && Math.random() < .4 && hoch < 1.5 ? 'rasen' : 'kugeln'; f.wind = f.was === 'rasen' ? 1.1 : .9; } else f.t = .4; }
    else if (holt < tok + 1 && d < 19 && sieht()) { f.wind = f.a === 'm' ? .85 : .7; holt++; } else f.t = .35; } }
function laufen(f, x, z, v, dt) { const ox = f.p.x, oz = f.p.z; f.p.x += x * v * dt; f.p.z += z * v * dt; const flug = f.a === 'f' || f.a === 'F'; if (!flug && inSee(f.p.x, f.p.z)) { if (!inSee(ox, f.p.z)) f.p.x = ox; else if (!inSee(f.p.x, oz)) f.p.z = oz; else { f.p.x = ox; f.p.z = oz; } } push(f.p, f.a === 'K' ? 1 : f.c.ruecken ? .8 : .5, flug ? 2.2 : 0); }
const inSee = (x, z) => !!karte && karte.see.some(r => x > r[0] && x < r[2] && z > r[1] && z < r[3]), seeVor = (f, w, x = Math.sin(f.yaw), z = Math.cos(f.yaw)) => inSee(f.p.x + x * w, f.p.z + z * w);
function angriff(f, zi, d) { const a = f.a, c = f.c, wurf = (n, w, gr, sp) => { const y = f.p.y + (a === 'K' ? 2.2 : a === 'm' ? 1.8 : 1) * 1, von = V().set(f.p.x + Math.sin(f.yaw) * f.sc, y, f.p.z + Math.cos(f.yaw) * f.sc), t = Math.hypot(zi.p.x - von.x, zi.p.z - von.z) / sp, zx = zi.p.x + zi.vx * t * .35, zz = zi.p.z + zi.vz * t * .35, b = []; for (let i = 0; i < n; i++) { const v = V().set(zx - von.x, zi.p.y + 1.1 - y, zz - von.z).normalize(), q = (i - (n - 1) / 2) * w, x = v.x * Math.cos(q) + v.z * Math.sin(q); v.z = -v.x * Math.sin(q) + v.z * Math.cos(q); v.x = x; v.multiplyScalar(sp); b.push([++nr, r2(von.x), r2(von.y), r2(von.z), r2(v.x), r2(v.y), r2(v.z)]); } ruf({ k: 'wurf', b, r: gr }); };
  if (a === 's' || a === 'e') { ruf({ k: 'hau', i: f.id, x: r2(f.p.x), z: r2(f.p.z), y: r2(f.yaw), r: 2.3, w: 1.1 }); f.t = rnd(.7, 1.2); }
  else if (a === 'f') { wurf(1, 0, .27, c.ball * ST().tempo); f.t = c.pace * rnd(.8, 1.3); } else if (a === 'F') { wurf(5, .24, .25, c.ball * ST().tempo); f.t = c.pace * rnd(.8, 1.3); }
  else if (a === 'm') { wurf(1, 0, .38, c.ball); f.t = c.pace * rnd(.8, 1.2); }
  else if (a === 'b') { ruf({ k: 'bombe', x: r2(f.p.x), y: 1.4, z: r2(f.p.z), a: r2(zi.p.x + zi.vx * .5), b: r2(zi.p.z + zi.vz * .5) }); f.t = c.pace * rnd(.8, 1.3); }
  else if (a === 'r') { if (f.nah) { f.nah = false; ruf({ k: 'hau', i: f.id, x: r2(f.p.x), z: r2(f.p.z), y: r2(f.yaw), r: 2.7, w: 1.1 }); } else f.rast = 1.25; f.t = rnd(1, 1.8); } else if (a === 'R') { f.dreh = 2.6; f.t = 1.2; }
  else { if (f.was === 'axt') { ruf({ k: 'hau', i: f.id, x: r2(f.p.x), z: r2(f.p.z), y: r2(f.yaw), r: 4.2, w: 1.25 }); f.um = 1.1; } else if (f.was === 'rasen') f.rast = 1.3; else wurf(3, .3, .5, c.ball * ST().tempo); f.t = c.pace * rnd(.6, 1) * (f.hp < f.max * .5 ? .7 : 1); } }
function treffer(f, m) { if (f.tot || f.auf > 0) return; f.hp -= num(m.d, 0, 99); f.von = m.f; f.hurt = .2; if (m.p && f.c.um && f.hp > 0) f.um = f.c.um; if (f.a === 'K') { f.ziel = m.f; f.zt = 3; const h = karte.def.kampf[0].hilfe, q = f.hp / f.max; if (H.hilfe < h.length && q < [.75, .5, .25][H.hilfe]) { welle(0, h[H.hilfe++]); ruf({ k: 'hilfe' }); } } else if (m.f !== undefined && Math.random() < .5) { f.ziel = m.f; f.zt = 2; } if (f.hp <= 0) ko(f, m.f, m.h); }
function ko(f, by, h) { if (f.tot) return; f.tot = true; const g = Math.round(f.c.gold * (h ? 1.2 : 1)); gold(g); ruf({ k: 'ko', i: f.id, b: by, g, h: h ? 1 : 0 }); if (f.a === 'K') { H.warte = []; for (const o of G.foes.slice()) if (!o.tot) ko(o, by); H.raum[0].s = 2; ruf({ k: 'stern', x: r2(f.p.x), z: r2(f.p.z) }); } }
function gold(g) { Q.gold = Math.max(0, Q.gold + g); }
function rollen(dt, p) { const k = kugel; for (const q of p) { const dx = k.x - q.p.x, dz = k.z - q.p.z, d = Math.hypot(dx, dz) || .1, v = Math.hypot(q.vx, q.vz); if (d < 1.95 && !q.unten && q.p.y < 1.6 && (dx * q.vx + dz * q.vz) / d > .5) { k.vx = dx / d * Math.max(Math.hypot(k.vx, k.vz), v * 1.45); k.vz = dz / d * Math.max(Math.hypot(k.vx, k.vz), v * 1.45); k.f = q.id; } }
  const l = Math.hypot(k.vx, k.vz); if (l > 13) { k.vx *= 13 / l; k.vz *= 13 / l; } const b = Math.exp(-.45 * dt); k.vx *= b; k.vz *= b; const x = k.x + k.vx * dt, z = k.z + k.vz * dt, o = { x, z }; push(o, 1.2, 0); if (Math.abs(o.x - x) > .001) k.vx *= -.55; if (Math.abs(o.z - z) > .001) k.vz *= -.55; k.x = o.x; k.z = o.z;
  if (l > 2.4) for (const f of G.foes) if (!f.tot && !(f.auf > 0) && f.p.y < 1.6 && Math.hypot(f.p.x - k.x, f.p.z - k.z) < 1.2 + .55 * f.sc) treffer(f, { d: 99, f: k.f || 0 }); }

/* ---------- Ereignisse ---------- */
const foe = i => G.foes.find(f => f.id === i);
function hoer(m) { if (m.k !== 'akt' && m.k !== 'stand' && (m.n !== Q.akt || !karte)) return; const von = m.f, q = R4[von];
  switch (m.k) {
    case 'akt': if (von !== undefined && !chefId(von)) return; Q.stufe = num(m.d, 0, 2); laden(num(m.a, 0, 9)); Q.gold = num(m.g, 0, 1e7); hud(); break;
    case 'stand': if (Q.akt === m.a && karte) return; laden(num(m.a, 0, 9)); (m.o || []).forEach(i => tor(i)); karte.ziel && (karte.ziel.an = !!m.z); for (const i of m.d || []) if (karte.dosen[i]) { karte.dosen[i].da = false; karte.dosen[i].o.visible = false; } break;
    case 'tor': tor(m.i); if (m.g) { S.win(); say('Geschafft!', 'Der Weg ist frei'); restB = false; } else noise(.5, .3, 500); break;
    case 'ziel': if (karte.ziel) { karte.ziel.an = !!m.a; if (m.a) [523, 784].forEach((f, i) => tone(f, now() + i * .12, .3, .16)); } break;
    case 'kampf': restB = !!m.a; if (m.a) { tone(196, now(), .5, .2, 'sawtooth', 147); noise(.4, .3, 300); } break;
    case 'hilfe': say('Der König ruft Verstärkung!', ''); tone(233, now(), .6, .25, 'sawtooth', 175); break;
    case 'wurf': S.foe(); for (const b of (m.b || []).slice(0, 7)) schuss({ i: b[0], x: b[1], y: b[2], z: b[3], a: b[4], b: b[5], c: b[6], art: 'glut', r: num(m.r, .1, .8), von: -1 }); break;
    case 'pfeil': if (von !== G.id) { schuss({ ...m, von, r: .07 }); noise(.08, .12, 1800); if (q) q.seen = 1; } break;
    case 'weg': { const s = shots.find(s => s.i === m.i); if (s) { s.weg = true; puff(s.p, 12, 3, .07); } break; }
    case 'zur': { const s = shots.find(s => s.i === m.i); if (s) { s.v.set(num(m.a), num(m.b), num(m.c)); s.von = von; s.eigen = von === G.id; s.d = s.r > .4 ? 6 : 3; s.l = 3; } tone(1250, now(), .12, .2, 'square', 1900); break; }
    case 'hieb': if (von !== G.id && q) { q.hieb = [1, m.h ? 1 : 0]; noise(.14, .1, 1100, .7); } break;
    case 'hit': if (chef()) { const f = foe(m.i); if (f) treffer(f, m); } break;
    case 'abw': if (chef()) { const f = foe(m.i); if (f && !f.tot) { f.um = f.a === 'K' ? 2.2 : f.a === 'e' ? 1 : 1.6; f.rast = f.dreh = f.wind = 0; } } break;
    case 'hau': { const f = foe(m.i); if (f) f.hieb = 1; noise(.18, .25, m.r > 3 ? 400 : 1000, .7); if (Q.unten || G.spec) break; const dx = P.p.x - m.x, dz = P.p.z - m.z, d = Math.hypot(dx, dz); if (d < m.r && P.p.y < 1.4 && Math.abs(wink(Math.atan2(dx, dz) - m.y)) < m.w) getroffen({ x: m.x, z: m.z, i: m.i }); break; }
    case 'bombe': bombe(m); break; case 'rums': noise(.4, .7, 180, .6); puff(tmp.set(m.x, .3, m.z).clone(), 16, 3, .1); if (Math.hypot(m.x - P.p.x, m.z - P.p.z) < 8) P.shake = .3; break;
    case 'ko': tote.add(m.i); { const f = foe(m.i); if (f) { f.tot = true; weich(f, m); } } break;
    case 'dose': { const d = karte.dosen[m.i]; if (!d || !d.da) break; d.da = false; d.o.visible = false; const g = d.gross ? C.gold.dose2 : C.gold.dose; puff(tmp.set(d.x, d.h * .6, d.z).clone(), 12, 3, .08); noise(.18, .5, 2600, .8); tone(1400, now(), .1, .12, 'square', 900); if (von === G.id) pop(tmp.set(d.x, d.h, d.z), .4, '+' + g, '#ffd34d'); if (chef()) gold(g); break; }
    case 'kakao': { const k = karte.kakao[m.i]; if (!k || !k.da) break; k.da = false; k.o.visible = false; if (von === G.id) { Q.schutz++; S.pick(); say('Heisse Schoggi', 'Der nächste Treffer macht dir nichts'); hud(); } break; }
    case 'hebel': { const e = karte.hebel[m.i]; if (!e || e.an) break; e.an = true; e.l.material.color.set(0x7dffb0); noise(.3, .5, 500); tone(330, now(), .3, .2, 'square', 660); const n = karte.hebel.filter(x => !x.an).length; say('Hebel gezogen', n ? 'Noch ' + n : 'Räumt den Bahnhof leer!'); break; }
    case 'kick': if (chef() && kugel) { kugel.vx += num(m.a, -9, 9); kugel.vz += num(m.b, -9, 9); kugel.f = von; } noise(.12, .5, 500); break;
    case 'unten': if (von !== G.id && q) { q.unten = true; feed(m.b >= 0 && m.b !== von ? (K.names[m.b] || 'Jemand') + ' trifft ' + K.names[von] : K.names[von] + ' ist eingeschneit'); S.ko(); puff(q.p.clone(), 24, 4, .12); } if (chef()) { gold(-C.gold.tot); if (m.b >= 0) gold(-C.gold.freund); } board(); break;
    case 'five': if (m.a === G.id && Q.unten) { Q.unten = false; P.safe = C.sicher; klatsch(); Q.schutz = ST().schutz; say('High Five!', K.names[von] + ' holt dich zurück'); ruf({ k: 'auf' }); hud(); } else if (von === G.id) klatsch(); break;
    case 'auf': if (von !== G.id && q) { q.unten = false; feed(K.names[von] + ' ist wieder da'); puff(q.p.clone().setY(1.2), 20, 4, .1); klatschTon(); } board(); break;
    case 'aus': S.lose(); if (K.sofa < 1) Stimme.sag('niederlage'); blase = 0; Q.zu = 3; say(allein() ? 'Du bist eingeschneit' : 'Alle sind eingeschneit', !Q.akt || vonVorne() ? 'Es geht zurück in die Waffenkammer' : 'Der Akt beginnt von vorne'); break;
    case 'stern': { const o = new T.Group(); for (let i = 0; i < 5; i++) add(o, con, GOLD, Math.sin(i * 1.2566) * .35, Math.cos(i * 1.2566) * .35, 0, .22, .7, .14, 0, 0, -i * 1.2566); glow(0, 0, 0, 4, 0xffc040, o); let x = num(m.x), z = num(m.z); o.position.set(x, 1.4, z); sc.add(o); stern = { o, x, z }; $('boss').hidden = true; S.event(); say('Der König ist besiegt!', 'Schnapp dir den goldenen Stern'); break; }
    case 'ende': if (!Q.ende) { if (stern) stern.o.visible = false; ende({ g: num(m.g, 0, 1e7), m: num(m.m, 1, 1e7) }); say('Weihnachten ist gerettet', ''); } } }
// Allein kann einen niemand abklatschen, darum beginnt auf Original dann nur der Akt neu
const vonVorne = () => ST().neu && !(allein() && Q.stufe === 1);
const chefId = i => i === G.id ? chef() : K.inRoom && !K.isHost && (i === 0 || i > 9);
function tor(i) { for (const t of karte.tore) if (t.i === i && !t.auf) { t.auf = true; t.o.h = -1; t.l.material.color.set(0x7dffb0); } }
function weich(f, m) { const at = tmp.set(f.p.x, f.p.y + .9, f.p.z).clone(); puff(at, f.a === 'K' ? 80 : 24, f.a === 'K' ? 8 : 4.5, .13); S.ko(); if (m.b === G.id) { G.kills++; pop(at, 1, (m.h ? 'Mützentreffer ' : '') + '+' + num(m.g, 0, 1e5) + ' Gold', '#ffd34d'); } const h = f.o.userData.hat; f.o.updateMatrixWorld(true); if (h.visible && f.o.visible) { sc.attach(h); G.debris.push({ o: h, v: V().set(rnd(-2, 2), rnd(4, 7), rnd(-2, 2)), r: rnd(-6, 6), l: 2 }); } const p = new T.Group(); add(p, low, SN, 0, 0, 0, .7 * f.sc, .42 * f.sc, .7 * f.sc); p.position.set(f.p.x, 0, f.p.z); if (!inSee(f.p.x, f.p.z)) { sc.add(p); G.debris.push({ o: p, l: 4, pile: 1 }); } sc.remove(f.o); if (f.kiste) sc.remove(f.kiste); G.foes = G.foes.filter(x => x !== f); if (f.a === 'K') $('boss').hidden = true; }
/* Stand vom Host */
function stand(m) { if (chef() || m.n !== Q.akt || !karte) return; const z = num(m.z, 0, 1e6); if (Math.abs(z - Q.t) > .4) Q.t = z; else Q.t += (z - Q.t) * .1; if (Q.gold !== m.g) { Q.gold = num(m.g, 0, 1e7); hud(); } restF = num(m.l, 0, 99); restB = !!m.c; if (kugel && Array.isArray(m.b)) { kugel.tx = num(m.b[0]); kugel.tz = num(m.b[1]); }
  const da = new Set(); for (const a of m.a || []) { const id = a[0]; if (tote.has(id)) continue; da.add(id); let f = foe(id); if (!f) f = neu(id, ART[a[1]] || 's', num(a[2]), num(a[4])); f.z.set(num(a[2]), num(a[3], 0, 9), num(a[4])); f.zy = num(a[5], -1e4, 1e4); f.zst = a[6] | 0; f.hp = f.max * num(a[7], 0, 1); } for (const f of G.foes.slice()) if (!da.has(f.id) && performance.now() - f.seit > 800) { sc.remove(f.o); if (f.kiste) sc.remove(f.kiste); G.foes = G.foes.filter(x => x !== f); } }
// Fernseher, der mitten drin dazukommt
function gast() { if (karte) ruf({ k: 'stand', a: Q.akt, o: karte.tore.filter(t => t.auf).map(t => t.i), z: karte.ziel && karte.ziel.an ? 1 : 0, d: karte.dosen.filter(d => !d.da).map(d => d.i) }); }

/* ---------- Geschosse und Bomben ---------- */
const pfeilO = (() => { const g = new T.Group(), s = new T.Group(); pfeilTeil(s); bakeWorld(s, g, true); return g; })();
function schuss(m) { const art = m.art === 'glut' ? 'glut' : 'pfeil', o = art === 'glut' ? new T.Group() : pfeilO.clone(), r = num(m.r, .02, .9); if (art === 'glut') { add(o, low, HOT, 0, 0, 0, r); glow(0, 0, 0, r * 6, 0xff8030, o); } const s = { i: m.i, art, o, p: V().set(num(m.x), num(m.y), num(m.z)), v: V().set(num(m.a), num(m.b), num(m.c)), r, von: m.von, eigen: !!m.eigen, d: m.d || 0, l: 4, g: art === 'glut' ? 0 : 7 }; o.position.copy(s.p); sc.add(o); shots.push(s); return s; }
function geschosse(dt) { for (const s of shots) { if (s.weg) continue; s.l -= dt; const n = Math.max(1, Math.ceil(s.v.length() * dt / .32)), h = dt / n; for (let i = 0; i < n && !s.weg; i++) { tmp3.copy(s.p); s.v.y -= s.g * h; s.p.addScaledVector(s.v, h);
      if (s.eigen) { for (const f of G.foes) { if (f.zst & 1 || f.tot) continue; for (let j = f.c.spheres.length - 1; j >= 0 && !s.weg; j--) { const b = f.c.spheres[j]; if (segHit(tmp3, s.p, tmp.set(f.p.x, f.p.y + b[0] * f.sc, f.p.z), b[1] * f.sc + s.r)) { s.weg = true; schlag(f, s.d * b[2], s.p, b[2] > 1, true, s.v.x, s.v.z); } } if (s.weg) break; }
        if (!s.weg) for (const d of karte.dosen) if (d.da && segHit(tmp3, s.p, tmp.set(d.x, d.h * .5, d.z), d.r + .1)) { s.weg = true; ruf({ k: 'dose', i: d.i }); break; }
        if (!s.weg && s.art === 'pfeil') for (const o of shots) if (o.von === -1 && !o.weg && o.p.distanceToSquared(s.p) < (o.r + .15) ** 2) { s.weg = true; ruf({ k: 'weg', i: o.i }); S.hit(); break; }
        if (!s.weg && kugel && segHit(tmp3, s.p, tmp.set(kugel.x, 1.2, kugel.z), 1.2)) { s.weg = true; ruf({ k: 'kick', a: r2(s.v.x * .05), b: r2(s.v.z * .05) }); } }
      if (!s.weg && s.von !== G.id && !G.spec && !Q.unten && (s.von < 0 || ST().freund)) { if (segHit(tmp3, s.p, tmp.set(P.p.x, P.p.y + tief(.95, P.du), P.p.z), .38 + s.r) || segHit(tmp3, s.p, tmp.set(P.p.x, P.p.y + tief(1.5, P.du), P.p.z), .24 + s.r)) { s.weg = true; puff(s.p, 8, 3, .06); getroffen({ x: s.p.x - s.v.x, z: s.p.z - s.v.z, von: s.von }); } }
      if (!s.weg) for (const q of R4) if (q.on && q.id !== s.von && !q.unten && segHit(tmp3, s.p, tmp.set(q.p.x, q.p.y + 1, q.p.z), .4 + s.r) && (s.von < 0 || ST().freund)) { s.weg = true; break; }
      if (!s.weg && solid(s.p.x, s.p.y, s.p.z, .02)) { s.weg = true; puff(tmp3.clone(), 5, 2, .05); } } if (s.l < 0) s.weg = true; s.o.position.copy(s.p); if (s.art === 'pfeil') s.o.lookAt(tmp.copy(s.p).add(s.v)); else s.o.rotation.x += dt * 5; }
  for (const s of shots) if (s.weg) sc.remove(s.o); shots = shots.filter(s => !s.weg); }
const ringG = new T.RingGeometry(.86, 1, 36).rotateX(-PI / 2), scheibe = new T.CircleGeometry(1, 32).rotateX(-PI / 2), BR = 2.5;
function bombe(m) { const o = new T.Group(); add(o, sph, RED, 0, 0, 0, .28); add(o, cyl, GOLD, 0, .28, 0, .08, .1, .08); glow(0, 0, 0, 1.2, 0xff5030, o); sc.add(o); const r = new T.Group(), a = new T.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: .9, depthWrite: false }), b = new T.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: .28, depthWrite: false }); r.add(new T.Mesh(ringG, a), new T.Mesh(scheibe, b)); r.position.set(num(m.a), .1, num(m.b)); r.scale.set(BR, 1, BR); sc.add(r); bomben.push({ o, r, t: 0, von: V().set(num(m.x), num(m.y), num(m.z)), z: V().set(num(m.a), .28, num(m.b)) }); noise(.12, .2, 700); }
function bombenTick(dt) { for (const b of bomben) { b.t += dt; const k = Math.min(1, b.t / 1); b.o.position.lerpVectors(b.von, b.z, k); b.o.position.y += Math.sin(k * PI) * 3; b.o.scale.setScalar(k < 1 ? 1 : 1 + .2 * Math.sin(b.t * 40)); b.r.children[1].scale.setScalar(Math.min(1, b.t / 1.6)); if (b.t > 1.6) { b.weg = true; sc.remove(b.o); sc.remove(b.r); puff(b.z.clone(), 40, 7, .13); noise(.5, .9, 220, .5); const d = Math.hypot(P.p.x - b.z.x, P.p.z - b.z.z); if (d < 9) P.shake = .4; if (d < BR && P.p.y < 1.8) getroffen({ x: b.z.x, z: b.z.z, hart: true }); } } bomben = bomben.filter(b => !b.weg); }

/* ---------- Ich: getroffen werden, schlagen, schiessen, nehmen ---------- */
function getroffen(m) { if (Q.unten || Q.ende || P.safe > 0 || G.state === 'end' || G.spec) return false; const w = Math.abs(wink(Math.atan2(m.x - P.p.x, m.z - P.p.z) - P.yaw - PI));
  if (!m.hart && schildAuf() && w < C.schild.winkel) { noise(.12, .7, 1400, 1.2); tone(300, now(), .12, .25, 'square', 180); P.shake = .15; Q.block = .25; if (m.i) ruf({ k: 'abw', i: m.i }); return true; }
  P.shake = .4; G.frost = 1; const d = document.createElement('i'); $('dirs').append(d); d.style.transform = `rotate(${PI - (Math.atan2(m.x - P.p.x, m.z - P.p.z) - P.yaw)}rad) translateY(-120px)`; d.animate([{ opacity: .9 }, { opacity: 0 }], 900).onfinish = () => d.remove();
  if (Q.schutz > 0 && !m.see) { Q.schutz--; P.safe = 1.2; S.hurt(); say('Glück gehabt', 'Dein Kakao-Schutz ist weg'); hud(); return true; }
  Q.unten = true; S.lose(); hs[0].zug = hs[1].zug = 0; if (!allein()) say('Eingeschneit!', 'Halte die Hand hoch, bis dich jemand abklatscht'); ruf({ k: 'unten', b: m.von >= 0 ? m.von : -1 }); hud(); return true; }
/* Treffer an einem Gegner. Ritter und König haben Rüstung, nur von hinten zählt es */
function schlag(f, d, at, kopf, pfeil, vx, vz) { const l = Math.hypot(vx, vz) || 1, hinten = (vx * Math.sin(f.yaw) + vz * Math.cos(f.yaw)) / l > .25; puff(at, 8, 3, .07); $('cross').classList.add('hit'); clearTimeout(G.ht); G.ht = setTimeout(() => $('cross').classList.remove('hit'), 90);
  if (f.c.ruecken && !hinten) { tone(1900, now(), .08, .14, 'square', 1200); if (!(blech-- > 0)) { blech = 3; pop(f.p, 2.4 * f.sc, 'Nur der Rücken zählt', '#fff'); } return; }
  if (f.c.ruecken) { kopf = false; pop(at, .3, 'Volltreffer', '#f4b62a'); } kopf ? S.head() : S.hit(); f.hurt = .2; ruf({ k: 'hit', i: f.id, d, h: kopf ? 1 : 0, p: pfeil ? 1 : 0 }); } let blech = 0;
function schwert(h) { const s = hs[h]; s.cd = C.schwert.takt; s.hieb = 1; s.trifft = .1; s.fang = .3; noise(.16, .3, 1100, .7); ruf({ k: 'hieb', h }); }
function schwertTrifft() { look(); let n = 0; for (const f of G.foes.slice()) { if (f.zst & 1 || f.tot) continue; const dx = f.p.x - P.p.x, dz = f.p.z - P.p.z, d = Math.hypot(dx, dz) - .4 * f.sc, y = f.p.y + f.sc - P.p.y - 1; if (d < C.schwert.weit && Math.abs(y) < 1.9 && (dx * -Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / Math.max(.1, Math.hypot(dx, dz)) > .45 && sees(eye, tmp.set(f.p.x, f.p.y + 1.1 * f.sc, f.p.z).clone())) { schlag(f, C.schwert.dmg, tmp2.set(f.p.x, f.p.y + 1.1 * f.sc, f.p.z).clone(), false, false, dx, dz); n++; } }
  for (const d of karte.dosen) if (d.da) { const dx = d.x - P.p.x, dz = d.z - P.p.z, q = Math.hypot(dx, dz); if (q < 2.3 && P.p.y < 1.5 && (dx * -Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / (q || 1) > .4) { ruf({ k: 'dose', i: d.i }); n++; } } if (kugel && Math.hypot(kugel.x - P.p.x, kugel.z - P.p.z) < 3) ruf({ k: 'kick', a: r2(-Math.sin(P.yaw) * 7), b: r2(-Math.cos(P.yaw) * 7) }); if (n) P.shake = .1; }
function abschuss(v, d) { look(); const dir = fwd.clone(), st = streu(); if (st) { const a = Math.random() * PI * 2, q = Math.tan(st) * Math.sqrt(Math.random()); dir.x += Math.cos(P.yaw) * q * Math.cos(a); dir.z -= Math.sin(P.yaw) * q * Math.cos(a); dir.y += q * Math.sin(a); dir.normalize(); } const p = eye.clone().addScaledVector(dir, .5), m = { k: 'pfeil', i: G.id * 1e5 + (++nr % 9e4) + 1e6, x: r2(p.x), y: r2(p.y - .04), z: r2(p.z), a: r2(dir.x * v), b: r2(dir.y * v + 1), c: r2(dir.z * v), art: 'pfeil' }; schuss({ ...m, von: G.id, eigen: true, r: .07, d }); ruf(m); P.kick = .012; }
function haende(dt) { const an = [inp.fire, !!(keys.Mouse2 || inp.links)], neu = [G.tap > 0 || (an[0] && !vor[0]), an[1] && !vor[1]]; vor = an.slice(); G.tap = Math.max(0, (G.tap || 0) - dt);
  // Handy: rechte Hand zielt und schlägt von selber
  if (K.touch && K.auto && !an[0]) { const d = Q.hand[0]; if (d === 'schwert' && nahDran()) an[0] = neu[0] = true; else if ((d === 'bogen' || d === 'armbrust') && K.aimed()) { neu[0] = true; an[0] = !(hs[0].zug >= 1); } }
  const spannt = [0, 1].findIndex(h => hs[h].zug > 0); for (const h of [0, 1]) { const s = hs[h], d = Q.hand[h]; s.cd = Math.max(0, (s.cd || 0) - dt); s.hieb = Math.max(0, (s.hieb || 0) - dt / .34); s.fang = Math.max(0, (s.fang || 0) - dt); if (s.trifft > 0 && (s.trifft -= dt) <= 0) schwertTrifft(); s.an = false; if (Q.unten || G.eq > 0 || (spannt >= 0 && spannt !== h)) { if (Q.unten) s.zug = 0; continue; }
    if (d === 'schild') { if (neu[h] && s.cd <= 0) { s.cd = C.schild.stoss; s.stoss = 1; stossen(); } s.an = an[h]; s.stoss = Math.max(0, (s.stoss || 0) - dt * 4); }
    else if (d === 'schwert') { if (neu[h] && s.cd <= .05) schwert(h); }
    else if (d === 'bogen') { if ((neu[h] || s.zug > 0) && an[h] && s.cd <= 0) { if (!s.zug) noise(.25, .1, 900, 2); s.zug = Math.min(1, (s.zug || 0) + dt / C.bogen.zug); } else if (s.zug > 0) { const z = s.zug; s.zug = 0; s.cd = .16; if (z > .25) { abschuss(C.bogen.v0 + (C.bogen.v1 - C.bogen.v0) * z, z > .85 ? C.bogen.dmg : 1); noise(.1, .4, 1500); tone(260, now(), .12, .2, 'triangle', 120); } } }
    else if (d === 'armbrust' && neu[h] && s.cd <= 0) { s.cd = C.armbrust.laden; abschuss(C.armbrust.v, C.armbrust.dmg); noise(.12, .6, 900); tone(170, now(), .14, .3, 'square', 80); G.tap = 0; } }
  // Schwert schlägt Kugeln zurück
  if (hs[0].fang > 0 || hs[1].fang > 0) { look(); for (const s of shots) if (s.von === -1 && !s.weg) { tmp.copy(s.p).sub(eye); const d = tmp.length(); if (d < 2.6 && (d < 1 || tmp.normalize().dot(fwd) > .5)) { s.von = G.id; ruf({ k: 'zur', i: s.i, a: r2(fwd.x * 26), b: r2(fwd.y * 26), c: r2(fwd.z * 26) }); pop(s.p, .3, 'Zurück!', '#bfe0ff'); } } } }
const nahDran = () => G.foes.some(f => { const dx = f.p.x - P.p.x, dz = f.p.z - P.p.z, d = Math.hypot(dx, dz); return d < 2.6 && !(f.zst & 1) && Math.abs(f.p.y - P.p.y) < 1.8 && (dx * -Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / (d || 1) > .5; });
function stossen() { for (const f of G.foes) { const dx = f.p.x - P.p.x, dz = f.p.z - P.p.z, d = Math.hypot(dx, dz); if (d < 1.9 + .3 * f.sc && !(f.zst & 1) && f.p.y < 1.6 && (dx * -Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / (d || 1) > .5) { ruf({ k: 'abw', i: f.id }); noise(.14, .6, 700); } } }
// Was gerade in Reichweite ist: High Five geht vor, dann Hebel, dann Waffen
function nah() { if (Q.unten || Q.ende || G.spec || !karte) return null; let b = null, bd = 1e9; for (const q of R4) if (q.on && q.unten) { const d = q.p.distanceTo(P.p); if (d < C.klatsch && d < bd) { bd = d; b = { art: 'five', q, t: K.names[q.id] + ' abklatschen' }; } } if (b) return b;
  for (const e of karte.hebel) if (!e.an && Math.hypot(e.x - P.p.x, e.z - P.p.z) < 2) return { art: 'hebel', e, t: 'Hebel ziehen' };
  for (const s of karte.stand) { const dx = s.x - P.p.x, dz = s.z - P.p.z, d = Math.hypot(dx, dz), w = d < .8 ? 1 : (dx * -Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / d, k = d - w * 1.2; if (d < 2.1 && w > .2 && k < bd) { bd = k; b = { art: 'ding', s, t: NAME[s.art] + ' nehmen' }; } } return b; }
function nutzen() { if (G.state !== 'play' || G.open) return false; const n = nah(); if (!n) return false; if (n.art === 'five') { ruf({ k: 'five', a: n.q.id }); return true; } if (n.art === 'hebel') { ruf({ k: 'hebel', i: n.e.i }); return true; }
  const d = n.s.art, h = Q.hand; let i = d === 'schild' ? [1, 0, 2].find(i => !h[i]) : [0, 1, 2].find(i => !h[i]); if (d === 'schild' && i === 0 && !h[2] && h[1] !== 'schild') i = 2; if (i === undefined) i = d === 'schild' ? 1 : 0; h[i] = d; hs[Math.min(i, 1)].zug = 0; G.eq = .25; S.pick(); slots(); return true; }
// Rücken und Hand tauschen: n 0 für rechts, 1 für links
function tausch(n) { if (Q.unten || G.state !== 'play') return; const i = n === 1 ? 1 : 0, h = Q.hand; if (!h[2] && !h[i]) return; [h[i], h[2]] = [h[2], h[i]]; hs[i].zug = 0; hs[i].cd = 0; G.eq = .26; noise(.06, .16, 1200); slots(); }
let klT = 0; function klatschTon() { noise(.07, .9, 1900, .6); noise(.12, .5, 900, .6); } function klatsch() { klT = 1; klatschTon(); [784, 1047].forEach((f, i) => tone(f, now() + .08 + i * .08, .2, .15)); }

/* ---------- Ablauf pro Bild ---------- */
let sicher = V();
function step(dt) { if (!karte) return; Q.t += dt; haende(dt);
  if (!Q.unten && !G.spec && !Q.ende) { if (kugel) { const dx = P.p.x - kugel.x, dz = P.p.z - kugel.z, d = Math.hypot(dx, dz) || .1; if (d < 1.65 && P.p.y < 2.2) { P.p.x = kugel.x + dx / d * 1.65; P.p.z = kugel.z + dz / d * 1.65; push(P.p, .45, P.p.y); } }
    // Niemand steht in einem Gegner drin
    for (const f of G.foes) if (!(f.zst & 1) && !f.tot && Math.abs(f.p.y - P.p.y) < 1.6) { const dx = P.p.x - f.p.x, dz = P.p.z - f.p.z, d = Math.hypot(dx, dz) || .1, m = (f.c.ruecken ? .75 : .5) * f.sc + .4; if (d < m) { P.p.x = f.p.x + dx / d * m; P.p.z = f.p.z + dz / d * m; push(P.p, .45, P.p.y); } }
    const see = P.p.y < .15 && !P.air && inSee(P.p.x, P.p.z); if (see) { noise(.5, .6, 600); P.safe = 0; Q.schutz = 0; getroffen({ x: P.p.x, z: P.p.z + .1, hart: true, see: true }); P.p.copy(sicher); P.vx = P.vz = 0; } else if (!P.air && !inSee(P.p.x, P.p.z)) { const r = .7; if (![[r, 0], [-r, 0], [0, r], [0, -r]].some(a => inSee(P.p.x + a[0], P.p.z + a[1]))) sicher.copy(P.p); }
    for (const g of karte.gefahr) { const p = ((Q.t + g.off) % g.T + g.T) % g.T; if (p < g.an && p > .06 && P.p.x > g.x0 - .15 && P.p.x < g.x1 + .15 && P.p.z > g.z0 - .15 && P.p.z < g.z1 + .15 && P.p.y < 2) { getroffen({ x: P.p.x, z: P.p.z + .1, hart: true }); break; } }
    for (const f of G.foes) if (f.zst & 24) { const d = Math.hypot(f.p.x - P.p.x, f.p.z - P.p.z); if (d < (f.zst & 16 ? 2 : .95 * f.sc + .25) && P.p.y < 1.5) getroffen({ x: f.p.x, z: f.p.z, i: f.id }); }
    for (const k of karte.kakao) if (k.da && Q.schutz < 1 + ST().schutz && Math.hypot(k.x - P.p.x, k.z - P.p.z) < 1.1) ruf({ k: 'kakao', i: k.i }); }
  geschosse(dt); bombenTick(dt); }
// Läuft auch, wenn das eigene Menü offen ist
function tick(dt) { if (!karte) return; if (chef()) hostTick(dt); bildT += dt; figuren(dt); for (const g of karte.gefahr) g.bild(Q.t); if (kugel) { const k = kugel; if (!chef()) { const a = 1 - Math.exp(-14 * dt), x = k.x, z = k.z; k.x += (k.tx - k.x) * a; k.z += (k.tz - k.z) * a; k.vx = (k.x - x) / Math.max(dt, .001); k.vz = (k.z - z) / Math.max(dt, .001); } const v = Math.hypot(k.vx, k.vz); k.o.position.set(k.x, 1.2, k.z); if (v > .05) k.o.rotateOnWorldAxis(tmp.set(k.vz / v, 0, -k.vx / v), v * dt / 1.2); }
  if (stern) { stern.o.rotation.y += dt * 2; stern.o.position.y = 1.4 + Math.sin(bildT * 2.5) * .15; }
  if (Math.floor(bildT * 5) !== Math.floor((bildT - dt) * 5)) { text('qz', zielText()); text('left', Q.akt && restF ? restF + ' Gegner' : karte.name.replace(/^(Der|Die|Das) /, '')); const n = nah(); $('qp').hidden = !n; if (n) { text2(n.t); } if (chef()) hud(); } }
function text2(t) { const p = $('qp'); if (p.dataset.t !== t) { p.dataset.t = t; p.firstChild.textContent = taste(); p.lastChild.textContent = t; } }
function figuren(dt) { const host = chef(); for (const f of G.foes) { const u = f.o.userData, b = u.body, z = f.zst; if (!host) { const k = 1 - Math.exp(-13 * dt), ox = f.p.x, oz = f.p.z; f.p.lerp(f.z, k); f.yaw += wink(f.zy - f.yaw) * k; f.lauf = Math.hypot(f.p.x - ox, f.p.z - oz) > dt * .4; f.hurt -= dt; }
    if (z & 1) { f.o.visible = false; if (f.kiste) { f.kiste.rotation.set(Math.sin(bildT * 34) * .09, f.id, Math.cos(bildT * 29) * .09); f.kiste.position.y = Math.abs(Math.sin(bildT * 12)) * .15; } continue; }
    if (f.kiste) { sc.remove(f.kiste); f.kiste = null; f.o.visible = true; puff(tmp.set(f.p.x, .7, f.p.z).clone(), 16, 4, .1); noise(.15, .35, 1000); }
    f.o.position.copy(f.p); f.o.rotation.y = f.yaw; const um = z & 4, w = z & 2 ? 1 : 0; f.ani += dt * (z & 8 ? 26 : f.lauf ? 11 : 3); b.position.y = um ? .15 : Math.abs(Math.sin(f.ani)) * (f.lauf ? .12 : .03); b.rotation.z = um ? 0 : Math.sin(f.ani) * .07; const lx = um ? (f.c.ruecken ? .3 : -1.35) : z & 8 ? .35 : f.hurt > 0 ? -.3 : 0; b.rotation.x += (lx - b.rotation.x) * Math.min(1, dt * 12); b.scale.y += ((w ? .88 : 1) - b.scale.y) * Math.min(1, dt * 14); if (um && f.c.ruecken) b.rotation.z = Math.sin(bildT * 9) * .12;
    f.hieb = Math.max(0, (f.hieb || 0) - dt / .3); if (u.waffe) { if (f.a === 'b') u.waffe.position.y = w ? 1.9 : 1.2; else u.waffe.rotation.x = z & 24 ? 1.5 : w ? -.7 + Math.sin(bildT * 40) * .06 : f.hieb > 0 ? 1.9 * Math.sin(f.hieb * PI) + .4 : .5; } if (u.prop) u.prop.rotation.y += dt * (um ? 3 : 30); if (u.feet) { u.feet[0].position.z = .08 + Math.sin(f.ani) * .2; u.feet[1].position.z = .08 - Math.sin(f.ani) * .2; } if (u.stern) u.stern.rotation.y = bildT * 2; f.wind = host ? f.wind : w; if (f.a === 'K') $('boss').querySelector('i').style.width = clamp(f.hp / f.max * 100, 0, 100) + '%'; }
  mitspieler(dt); }

/* ---------- Mitspieler: Waffen in den Händen, eingeschneit am Boden, Spiegelbild ---------- */
function zeug(q) { const u = q.o.userData; if (!q.zeug || q.zeug.o !== q.o) q.zeug = { o: q.o, a: ['', '', ''], m: [null, null, null], h: null }; const Z = q.zeug, e = q.e || [0, 0, 0, 0]; for (const i of [0, 1, 2]) { const d = DING[e[i]] || ''; if (Z.a[i] !== d) { if (Z.m[i]) u.body.remove(Z.m[i]); Z.a[i] = d; Z.m[i] = d ? modell(d) : null; if (d) { u.body.add(Z.m[i]); Z.m[i].scale.setScalar(.85); } } } return Z; }
function mitspieler(dt) { for (const q of R4) { if (!q.on) continue; const u = q.o.userData, Z = zeug(q), e = q.e || [0, 0, 0, 0]; u.gun.visible = u.gun2.visible = u.cane.visible = false; q.hieb = q.hieb || [0, 0]; q.hieb[0] = Math.max(0, q.hieb[0] - dt / .34); Z.m.forEach((m, i) => { if (!m) return; if (i === 2) { m.position.set(0, 1.05, -.42); m.rotation.set(0, Z.a[2] === 'schild' ? PI : 0, .7); if (Z.a[2] !== 'schild' && Z.a[2] !== 'schwert') m.rotation.set(1.2, 0, .5); return; } const s = i ? .38 : -.38, an = e[3] & (i ? 2 : 1), h = q.hieb[0] > 0 && q.hieb[1] === i ? Math.sin((1 - q.hieb[0]) * PI) : 0; m.position.set(s, 1.05, .5); m.rotation.set(Z.a[i] === 'schwert' ? .45 + h * 1.4 : -(q.pitch || 0), 0, 0); if (Z.a[i] === 'schild') { m.position.set(an ? s * .3 : s * 1.2, an ? 1.15 : .85, an ? .62 : .35); m.rotation.y = an ? 0 : s > 0 ? .9 : -.9; } if (Z.a[i] === 'bogen') zug(m, an ? 1 : 0); });
    if (!Z.h) { const g = Z.h = new T.Group(), s = new T.Group(); hand3(s); bakeWorld(s, g, true); glow(0, .1, 0, 1.6, 0xffd060, g); q.o.add(g); } Z.h.visible = !!q.unten; if (q.unten) { u.body.rotation.x = -1.35; u.body.position.y = .3; Z.h.position.set(.55, .95 + Math.sin(bildT * 5) * .12, 0); Z.h.rotation.z = Math.sin(bildT * 6) * .3; } else u.body.rotation.x = 0; text3(q); }
  if (karte.glas) spiegel(dt); }
function text3(q) { const t = K.names[q.id] + (q.unten ? ' (abklatschen!)' : ''); if (q.tag.firstChild.textContent !== t) q.tag.firstChild.textContent = t; q.tag.lastChild.style.display = 'none'; }
function hand3(s) { add(s, sph, PINE, 0, .1, 0, .13, .17, .07); add(s, sph, PINE, .13, .05, 0, .05, .09, .05, 0, 0, -.6); add(s, cyl, SN, 0, -.08, 0, .11, .08, .09); }
function spiegel() { const g = karte.glas, l = []; if (!G.spec) l.push({ id: G.id, p: P.p, yaw: P.yaw + PI, e: ding() }); for (const q of R4) if (q.on) l.push({ id: q.id, p: q.p, yaw: q.yaw + PI, e: q.e }); l.forEach((m, i) => { const s = m.id === G.id ? K.skin : K.skins[m.id] || [5, 0]; let c = clones[i]; if (!c || c.s !== s.join() + m.id) { if (c) sc.remove(c.o); c = clones[i] = { s: s.join() + m.id, o: build('rival', allein() ? 0xd3202f : K.pcol(m.id), s) }; sc.add(c.o); } c.e = m.e; const Z = zeug(c), u = c.o.userData; u.gun.visible = u.gun2.visible = false; Z.m.forEach((x, j) => { if (x) { x.position.set(j === 2 ? 0 : j ? -.38 : .38, 1.05, j === 2 ? -.42 : .5); x.rotation.x = Z.a[j] === 'schwert' && j < 2 ? .45 : 0; } }); c.o.position.set(2 * g.x - m.p.x, m.p.y, m.p.z); c.o.rotation.y = -m.yaw; c.o.visible = m.p.x < g.x + 5.6 && m.p.z > g.z0 - 4 && m.p.z < g.z1 + 4; }); }

/* ---------- Eigene Hände im Bild ---------- */
const hand = new T.Group(), klatschH = new T.Group(); cam.add(hand, klatschH); hand.visible = klatschH.visible = false; { const s = new T.Group(); hand3(s); bakeWorld(s, klatschH, true); }
const teile = [0, 1].map(h => { const g = new T.Group(); hand.add(g); const m = {}; for (const d of DING.slice(1)) { const o = m[d] = modell(d), f = new T.Group(); add(o, sph, PINE, 0, d === 'schwert' ? -.03 : 0, d === 'schild' ? -.17 : d === 'bogen' ? .2 : d === 'armbrust' ? -.2 : 0, .07); g.add(o); o.visible = false; } return { g, m, x: 0 }; });
function bild(dt, t) { hand.visible = !Q.unten && !G.spec && !!karte; klT = Math.max(0, klT - dt / .55); klatschH.visible = (Q.unten || klT > 0) && !G.spec; const nar = clamp(cam.aspect, .6, 1.1);
  if (klatschH.visible) { const k = klT > 0 ? Math.sin(klT * PI) : 0; klatschH.position.set(-.16 * nar, Q.unten ? -.2 + Math.sin(t * 3) * .02 : -.45 + k * .42, Q.unten ? -.6 : -.55 - k * .15); klatschH.rotation.set(-.2, PI, Q.unten ? Math.sin(t * 4) * .15 : .1); }
  const mv = P.air ? 0 : Math.min(1, Math.hypot(P.vx || 0, P.vz || 0) / 5); teile.forEach((q, h) => { const s = hs[h] || {}, d = Q.hand[h], seit = h ? -1 : 1, spannt = hs.some(x => x.zug > 0), and = spannt && !(s.zug > 0); for (const k in q.m) q.m[k].visible = k === d && !(and && d !== 'schild'); const m = q.m[d]; if (!m) return; let x = .34 * nar, y = -.32, z = -.62, rx = 0, ry = PI, rz = 0, sc = .62;
    if (d === 'schwert') { const c = s.hieb > 0 ? Math.sin(Math.min(1, (1 - s.hieb) * 1.2) * PI) : 0; x -= c * .42; y += c * .1; z -= c * .22; rx = -.35 - c * 1.35; ry = 0; rz = (-.25 + c * .9) * seit; sc = .7; }
    else if (d === 'schild') { const a = q.x += ((s.an ? 1 : 0) - q.x) * Math.min(1, dt * 18); x = .5 * nar * (1 - a * .72); y = -.56 + a * .23; z = -.76 - (s.stoss || 0) * .25; ry = PI - (1 - a) * .75 * seit; sc = .42 + a * .08; }
    else if (d === 'bogen') { const a = s.zug || 0; x = .3 * nar * (1 - a * .45); y = -.2 + a * .05; z = -.72; rz = -.35 * (1 - a * .6) * seit; zug(m, a); m.userData.pfeil.visible = !(s.cd > 0); }
    else { x = .26 * nar; y = -.24 - (s.cd > 0 ? Math.sin(s.cd / C.armbrust.laden * PI) * .12 : 0); z = -.58; rx = s.cd > 0 ? .25 * Math.sin(s.cd / C.armbrust.laden * PI) : 0; m.userData.bolzen.visible = !(s.cd > .3); }
    q.g.position.set(x * seit + Math.cos(P.bob) * .008 * mv, y - Math.abs(Math.sin(P.bob)) * .012 * mv - (P.dip || 0) * .5 - G.eq * 1.2, z); q.g.rotation.set(rx, ry, rz); q.g.scale.setScalar(sc); });
  if (Q.zu > 0) { Q.zu -= dt; blase = clamp(1.5 - Q.zu, 0, 1); } else blase = Math.max(0, blase - dt * .8); $('qf').style.opacity = blase; $('qs').style.opacity = Q.unten ? 1 : 0; }

const ding = () => [DING.indexOf(Q.hand[0]), DING.indexOf(Q.hand[1]), DING.indexOf(Q.hand[2]), (hs[0].an || hs[0].zug > 0 ? 1 : 0) | (hs[1].an || hs[1].zug > 0 ? 2 : 0)];
/* Radar: offene Tore, Hebel, Plattform, Kakao, Freunde am Boden */
function radar(dot) { if (!karte) return; if (karte.ziel && karte.ziel.an) dot(karte.ziel.x, karte.ziel.z, 11 + 2 * Math.sin(bildT * 6), '#8fe0ac'); for (const e of karte.hebel) if (!e.an) dot(e.x, e.z, 9, '#f4b62a'); for (const k of karte.kakao) if (k.da) dot(k.x, k.z, 6, '#ffb3b3'); if (stern) dot(stern.x, stern.z, 13, '#ffd34d'); if (kugel) dot(kugel.x, kugel.z, 9, '#fff5e1'); }
return { Q, C, SCHMUCK, besitz: () => besitz, schmuck, solo, netzStart, step, tick, bild, hoer, stand, gast, weg, slots, hud, board, radar, nutzen, tausch, ding, ziele: () => G.foes.filter(f => !(f.zst & 1) && !f.tot), fest: () => Q.unten || Q.ende || blase > .6, tempo: () => schildAuf() ? .6 : hs[0].zug > 0 || hs[1].zug > 0 ? .7 : 1, ohneKreuz: () => ![0, 1].some(h => Q.hand[h] === 'bogen' || Q.hand[h] === 'armbrust'), tiefer: () => Q.unten ? 1.05 : 0, karte: () => karte, H: () => H, ruf, laden: n => weiter(n), treffer, shots: () => shots, stern: () => stern, kugel: () => kugel, getroffen, fertigRaum: () => { for (const f of G.foes.slice()) treffer(f, { d: 999, f: G.id }); } };
};
