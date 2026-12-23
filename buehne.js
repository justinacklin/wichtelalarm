/* Musik und Startbildschirm. Es gibt nur ein Lied: Jingle Bells (James Lord Pierpont 1857, gemeinfrei).
   Im Spiel läuft es normal als Spieluhr ('spiel'), im Menü etwas schneller mit BAM BAM BAM ('menu', Noten in lieder.js).
   Beide werden beim Laden selber berechnet, es gibt keine Audiodateien. Es klingt immer nur eine Fassung: Vor dem Wechsel wird die andere ausgeblendet. */
window.Beat=(()=>{
const SR=32000,INTRO=4,W2=Math.PI*2,sin=Math.sin,exp=Math.exp;
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11},hz=n=>440*Math.pow(2,(SEMI[n[0]]+(+n.slice(1)+1)*12-69)/12);
// Refrain in Viertelnoten, darunter die Grundtöne der Begleitung pro Takt
const REF='E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 E5 1 D5 1 D5 1 E5 1 D5 2 G5 2 E5 1 E5 1 E5 2 E5 1 E5 1 E5 2 E5 1 G5 1 C5 1.5 D5 .5 E5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 E5 1 E5 1 E5 .5 E5 .5 G5 1 G5 1 F5 1 D5 1 C5 4'.split(' ');
const MEL=[];{let t=0;for(let i=0;i<REF.length;i+=2){MEL.push([t,hz(REF[i])]);t+=+REF[i+1]}}const ROOT='C3 C3 C3 C3 F3 C3 D3 G2 C3 C3 C3 C3 F3 C3 G2 C3'.split(' ').map(hz);
const CH={C:[65.41,0,4,7],F:[87.31,0,4,7],G:[49,0,4,7],Am:[55,0,3,7],Dm:[73.42,0,3,7],D:[73.42,0,4,7],E:[82.41,0,4,7]};
const nz=()=>Math.random()*2-1,rest=()=>new Promise(r=>setTimeout(r)),mk=(d,f)=>{const a=new Float32Array(Math.ceil(d*SR));for(let i=0;i<a.length;i++)a[i]=f(i/SR,i);return a};
const lied=()=>window.LIEDER[+(new URLSearchParams(location.search).get('lied')||window.MENU_LIED)]||window.LIEDER[0];
const chan=len=>{const L=new Float32Array(len),R=new Float32Array(len),W=new Float32Array(len);return{L,R,W,put(t,a,l,r=l,w=0){const o=Math.round(t*SR),n=Math.min(a.length,len-o);for(let i=0;i<n;i++){const x=a[i];L[o+i]+=x*l;R[o+i]+=x*r;if(w)W[o+i]+=x*w}}}};
/* Spieluhr: Dreieck plus Oktave, genau der Klang aus dem Spiel */
const memo={},once=(k,f)=>memo[k]||(memo[k]=f()),tri=p=>{p=p%1;return p<.25?p*4:p<.75?2-p*4:p*4-4};
const uhr=f=>once('u'+f,()=>mk(.5,t=>(.5*tri(f*t)*exp(-t*12.4)+.18*sin(W2*2*f*t)*exp(-t*20.8))*Math.min(1,t*900))),bassU=f=>once('v'+f,()=>mk(.42,t=>.6*tri(f*t)*exp(-t*15.5)*Math.min(1,t*600)*Math.min(1,(.42-t)*60)));
/* Das normale Lied */
async function normal(){const q=.27,len=Math.ceil(72*q*SR),c=chan(len);for(const n of MEL)c.put(n[0]*q,uhr(n[1]),.2);ROOT.forEach((f,b)=>{c.put(b*4*q,bassU(f),.2);c.put((b*4+2)*q,bassU(f*1.5>250?f*.75:f*1.5),.15)});await rest();return{d:[c.L,c.R],a:0,b:72*q,bar:4*q}}
/* Der Remix: vier Takte normal, dann die Schläge */
async function remix(S){const s16=60/S.bpm/4,BAR=s16*16,N=INTRO+17,c=chan(Math.ceil((N*BAR+.3)*SR)),put=c.put,at=(b,s)=>(b*16+s+(s%2?S.swing||0:0))*s16;
  const band=(d,f,q,env)=>{let a=0,b=0;const k=2*sin(Math.PI*f/SR);return mk(d,t=>{const h=nz()-a-b/q;b+=k*h;a+=k*b;return b*env(t)})},high=(d,f,env)=>{let l=0,l2=0;const k=1-exp(-W2*f/SR);return mk(d,t=>{const n=nz();l+=k*(n-l);const h=n-l;l2+=k*(h-l2);return(h-l2)*env(t)})};
  let ph=0;const kick=mk(.2,t=>{ph+=W2*(50+150*exp(-t*42))/SR;return sin(ph)*exp(-t*15)*Math.min(1,(.2-t)*40)+(t<.004?nz()*.3:0)}),clap=band(.26,1500,1.1,t=>t<.024?exp(-(t%.012)*190):exp(-t*24)),snare=(()=>{const n=band(.16,2300,.8,t=>exp(-t*30));return mk(.16,(t,i)=>n[i]*.9+.5*sin(W2*195*t)*exp(-t*38))})();
  const hats=[0,1,2,3].map(()=>high(.05,6800,t=>exp(-t*85))),schelle=band(.1,6300,7,t=>exp(-t*36)),crash=high(1.6,4300,t=>exp(-t*2.8));let hn=0;
  // BAM: tiefer Bumm, Orchesterakkord mit schnell schliessendem Filter und ein Knall
  const bam=k=>once('bam'+k,()=>{const[f,...iv]=CH[k],r=f<60?f*4:f*2,fr=[];for(const s of iv)for(const o of[1,2])for(const d of[-1,1])fr.push(r*o*Math.pow(2,s/12+d*7/1200)/SR);fr.push(r/2/SR);const p=fr.map(()=>Math.random());let q=0,a=0,b=0,hp=0;
    return mk(.46,t=>{q+=W2*f*(1+1.6*exp(-t*48))/SR;let x=0;for(let i=0;i<fr.length;i++){p[i]+=fr[i];x+=(p[i]%1)*2-1}const g=1-exp(-W2*(500+6500*exp(-t*17))/SR);a+=g*(x/6-a);b+=g*(a-b);hp+=.02*(b-hp);return(.68*Math.tanh(sin(q)*2)*exp(-t*6)+.8*(b-hp)*exp(-t*9)+.45*nz()*exp(-t*55))*Math.min(1,t*700)*Math.min(1,(.46-t)*25)})});
  const blech=(k,d)=>once('bl'+k+d,()=>{const[f,...iv]=CH[k],r=f<62?f*4:f*4>330?f*2:f*4,fr=[];for(const s of iv)for(const e of[-1,1])fr.push(r*Math.pow(2,s/12+e*6/1200)/SR);const p=fr.map(()=>Math.random());let a=0,b=0;const D=d*s16*.92;return mk(D,t=>{let x=0;for(let i=0;i<fr.length;i++){p[i]+=fr[i];x+=(p[i]%1)*2-1}const g=1-exp(-W2*(700+2600*Math.min(1,t*30)*exp(-t*5))/SR);a+=g*(x/5-a);b+=g*(a-b);return b*Math.min(1,t*45)*Math.min(1,(D-t)*30)})});
  const bass=(n,d)=>once('ba'+n+d,()=>{const f=hz(n),D=d*s16*.95;let p=0;return mk(D,t=>{p+=W2*f*(1+.8*exp(-t*70))/SR;return(Math.tanh(sin(p)*1.8)*.8+.18*sin(2*p)+.08*sin(3*p))*exp(-t*2.2)*Math.min(1,t*300)*Math.min(1,(D-t)*60)})});
  for(const k in memo)if(/^(bl|ba)/.test(k))delete memo[k];
  const mel=(b0,bars,v,oct)=>{for(const n of MEL){const s=n[0]*2;if(s<b0%8*16||s>=(b0%8+bars)*16)continue;const t=at(Math.floor(s/16)-b0%8,s%16);yield_(b0,t,n[1],v,oct)}},yield_=(b0,t,f,v,oct)=>{const T=t+off*BAR;put(T,uhr(f),v,v,v*.4);if(oct)put(T,uhr(f*2),v*.4,v*.55,v*.3)};let off=0;
  // Vier Takte ganz normal
  off=0;mel(0,4,.78);for(let b=0;b<4;b++){for(const h of[0,8])put(at(b,h),bassU(ROOT[b*2+h/8]),.5),put(at(b,h+4),bassU(ROOT[b*2+h/8]*.75*2>250?ROOT[b*2+h/8]*.75:ROOT[b*2+h/8]*1.5),.36);for(const s of[0,4,8,12])put(at(b,s),schelle,.3,.18,.05)}
  for(let i=8;i<16;i++)put(at(3,i),snare,.05+.045*(i-7)),i>11&&put(at(3,i+.5),snare,.05+.04*(i-7));
  for(let q=INTRO;q<N;q++){if(q%2)await rest();const b=(q-INTRO)%8,two=(q-INTRO)%16>7,F=S.takte[b].split('|'),li=i=>(F[i]||'').split(' ').filter(Boolean),ac=li(0).map(x=>[parseInt(x),x.replace(/^\d+/,'')]),ak=s=>ac.filter(a=>a[0]<=s).pop()[1];
    off=q;mel(b,1,.88,two);
    for(const x of li(1)){const[s,v]=x.split(':').map(Number);put(at(q,s),bam(ak(s)),.62*v/100,.62*v/100,.16)}
    for(const s of li(2))put(at(q,+s),kick,.62);for(const s of li(3))put(at(q,+s),clap,.5,.46,.2);
    for(const x of li(4)){const[s,v]=x.split(':').map(Number);put(at(q,s),hats[hn++%4],v/100*.24,v/100*.34)}
    for(const x of li(5)){const[s,d,n]=x.split(',');put(at(q,+s),bass(n,+d),.36)}
    for(const x of li(6)){const[s,d]=x.split(',').map(Number);const v=.2*(S.blech||1);put(at(q,s),blech(ak(s),d),v,v*.8,.06)}
    for(const s of li(7))put(at(q,+s),schelle,.26,.14,.04);
    for(const x of li(8)){const[s,n,k]=x.split(',');for(let i=0;i<+n;i++)k==='s'?put(at(q,+s+i/n),snare,.2+.12*i/n):put(at(q,+s+i/n),hats[hn++%4],.1+.1*i/n,.16+.1*i/n)}
    if(b===0)put(at(q,0),crash,.24,.2,.05)}
  await rest();
  // Kleiner Raum: vier Kammfilter und ein Allpass je Seite
  for(const[X,D]of[[c.L,[1049,1163,1279,1399]],[c.R,[1097,1213,1321,1447]]]){const cs=D.map(n=>({b:new Float32Array(n),i:0,l:0})),ap={b:new Float32Array(347),i:0};for(let i=0;i<X.length;i++){let y=0;for(const o of cs){const v=o.b[o.i];o.l+=.5*(v-o.l);o.b[o.i]=c.W[i]+o.l*.74;if(++o.i===o.b.length)o.i=0;y+=v}y*.25;const v=ap.b[ap.i],z=v-.5*y;ap.b[ap.i]=y+.5*z;if(++ap.i===347)ap.i=0;X[i]=Math.tanh((X[i]+z*.12)*1.05)*.8}await rest()}
  return{d:[c.L,c.R],a:(INTRO+1)*BAR,b:N*BAR,bar:BAR}}
const jobs={},bufs={},render=n=>jobs[n]||(jobs[n]=(n==='menu'?remix(lied()):normal()).then(b=>bufs[n]=b));
let ctx=null,dst=null,want='',cur=null,free=0;
function step(){const b=bufs[want];if(!want||!b||!ctx||ctx.state!=='running'||(cur&&cur.n===want))return;const now=ctx.currentTime;
  if(cur){cur.g.gain.setValueAtTime(1,now);cur.g.gain.linearRampToValueAtTime(0,now+.12);cur.s.stop(now+.14);cur=null;free=now+.2}if(now<free)return;
  if(!b.buf){b.buf=ctx.createBuffer(2,b.d[0].length,SR);b.d.forEach((d,i)=>b.buf.getChannelData(i).set(d));b.d=null}
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b.buf;s.loop=true;s.loopStart=b.a;s.loopEnd=b.b;s.connect(g).connect(dst);s.start(now+.03);cur={n:want,s,g,t0:now+.03,bar:b.bar}}
return{INTRO,render,remix,normal,
  // Wird in jedem Bild aufgerufen und sorgt dafür, dass genau ein Lied läuft
  play(n,c,to){ctx=c;dst=to;want=n;render(n);step()},
  get on(){return!!cur&&cur.n==='menu'},get now(){return cur&&cur.n},
  // Takte seit dem Start, für Nicken und Kameraschnitte. Ohne Ton läuft einfach die Uhr
  pos(t){return this.on?Math.max(0,ctx.currentTime-cur.t0-(ctx.outputLatency||ctx.baseLatency||0))/cur.bar:t*lied().bpm/240}}})();

window.Buehne=K=>{const{T,add,M,box,sph,low,con,cyl,SN,RED,WOOD,DARK,GOLD,CHEESE,glow,bakeWorld,build,sc,cam,COL,TYPES}=K;
const g=new T.Group();sc.add(g);const LENS=M(0x15101f,0x0a0814),GL=M(0xffffff,0x8899bb),ring=new T.TorusGeometry(1,.3,6,12),cr=[];let boss=null,key='';
/* Sonnenbrillen in vier Formen */
function shades(p,y,z,s,form,c){const o=new T.Group();o.position.set(0,y,z);o.scale.setScalar(s);p.add(o);const F=c;
  for(const q of[-1,1]){if(form===1){add(o,cyl,F,q*.115,0,0,.105,.03,.105,Math.PI/2);add(o,cyl,LENS,q*.115,0,.012,.085,.03,.085,Math.PI/2)}
    else if(form===2){add(o,box,F,q*.115,.005,0,.215,.15,.035,0,0,q*.16);add(o,box,LENS,q*.115,.005,.012,.17,.105,.035,0,0,q*.16)}
    else{add(o,box,F,q*.115,.01,0,.2,.14,.035);add(o,box,LENS,q*.115,-.005,.012,.17,.115,.035)}
    add(o,box,GL,q*.115+.035,.02,.032,.025,.075,.006,0,0,-.5);add(o,box,F,q*.225,.03,-.1,.022,.03,.22)}
  add(o,box,F,0,.035,0,.09,.03,.035);if(form===3)add(o,box,F,0,.075,0,.44,.035,.045);return o}
/* Ruhende Teile zusammenfassen, damit das Handy nicht 500 Einzelteile zeichnen muss */
function pack(o){const u=o.userData,b=u.body,h=u.hat;for(const c of b.children.slice())if(!c.visible)b.remove(c);b.remove(h);const nb=new T.Group();o.remove(b);bakeWorld(b,nb,true);const hp=h.position.clone(),nh=new T.Group();h.position.set(0,0,0);bakeWorld(h,nh,true);nh.position.copy(hp);nb.add(nh);o.add(nb);u.body=nb;u.hat=nh}
const HEAD=[[.055,.225,.95,0],[-.075,.4,1.12,3],[-.07,.405,1.15,2],[-.1,.37,1.05,1],[.045,.21,.85,1],[0,.255,.95,0]],HC=[GOLD,RED,GOLD,M(0xe08fb0),GOLD,SN];
function put(o,x,z,s,ry,amp,y=0){o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=ry;g.add(o);cr.push({u:o.userData,amp,off:cr.length*.37,x,z,ry,s,y:y+(o.userData.hat.position.y+.1)*s});return o}
function gift(x,z,s,c,r){const o=new T.Group();add(o,box,M(c),0,s/2,0,s,s,s);add(o,box,r,0,s/2,0,s*1.02,s*1.02,s*.2);add(o,box,r,0,s/2,0,s*.2,s*1.02,s*1.02);const n=new T.Group();bakeWorld(o,n,true);n.position.set(x,0,z);g.add(n)}
function cast(skin){const k=skin.join();if(k===key)return;key=k;while(g.children.length)g.remove(g.children[0]);cr.length=0;
  // Vorne steht immer die eigene Figur
  const rest=[0,1,2,3,4,5].filter(i=>i!==skin[0]),P=[[0,9.5,0],[-1.25,8.9,.12],[1.25,8.9,-.12],[-2.45,8.2,.25],[2.45,8.2,-.25],[-.62,7.75,.05]];
  [skin[0],...rest].forEach((f,i)=>{const o=build('rival',COL[i%4],[f,i?(skin[1]+i)%4:skin[1]]),h=HEAD[f];o.userData.gun2.visible=false;shades(o.userData.hat,h[0],h[1],h[2],h[3],HC[f]);if(f===4&&o.userData.peek)shades(o.userData.peek,.035,.11,.5,0,RED);pack(o);const p=P[i];put(o,p[0],p[1],1,p[2],1,i===5?.85:0)});
  gift(-.62,7.7,.85,0x267cb5,GOLD);gift(.72,7.6,.7,0x1c6a4c,SN);
  [['flink',.72,7.6,.05,1,.7],['wichtel',-3.65,7.5,.35,3,0],['gold',3.7,7.6,-.35,1,0]].forEach(([t,x,z,ry,fm,y])=>{const o=build(t);shades(o.userData.hat,-.05,.5,1.5,fm,t==='gold'?RED:GOLD);pack(o);put(o,x,z,TYPES[t].scale||1,ry,1.1,y)});
  {const o=build('schnee');shades(o.userData.hat,.13,.47,2.1,2,RED);pack(o);put(o,-2.15,6.5,1,.18,.6)}
  {const o=build('boss'),u=o.userData;shades(u.hat,.2,.72,2.7,3,GOLD);pack(o);put(o,1.75,5.9,1,-.12,.35);
    // Goldkette mit Fondue-Caquelon
    const kt=new T.Group();kt.position.set(0,3.2,.58);u.body.add(kt);for(const s of[-1,1])for(let i=0;i<6;i++)add(kt,ring,GOLD,s*(.72-i*.125),-.02-i*.135,.02+i*.028,.085,.085,.085,0,i%2?1.1:.2,s*.6);
    const m=new T.Group();m.position.set(0,-1.02,.24);kt.add(m);add(m,cyl,GOLD,0,0,0,.34,.3,.34);add(m,cyl,CHEESE,0,.15,0,.29,.05,.29);add(m,cyl,GOLD,.45,.04,0,.05,.4,.05,0,0,Math.PI/2);add(m,sph,CHEESE,-.18,.02,.27,.07,.15,.05);
    boss={kt,m,bl:glow(.1,-.95,.75,.01,0xffe9a0,kt)}}
  for(const q of[-1,1]){const h=new T.Group();h.position.set(q*5.6,.1,4.6);g.add(h);add(h,coneG,beam(q),0,5.5,0,2,11,2,Math.PI);cr.beams=cr.beams||[];cr.beams.push(h)}}
const coneG=new T.ConeGeometry(1,1,28,1,true),fade=(()=>{const c=document.createElement('canvas');c.width=4;c.height=128;const k=c.getContext('2d'),l=k.createLinearGradient(0,0,0,128);l.addColorStop(0,'#fff');l.addColorStop(.45,'#777');l.addColorStop(1,'#000');k.fillStyle=l;k.fillRect(0,0,4,128);return new T.CanvasTexture(c)})();const bm={};function beam(q){return bm[q]||(bm[q]=new T.MeshBasicMaterial({map:fade,color:q<0?0xf4b62a:0x59b7ff,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}))}
const e01=x=>x<0?0:x>1?1:x*x*(3-2*x),mix=(a,b,k)=>a+(b-a)*k,from=new T.Vector3,look=new T.Vector3;
/* Kamera: Position, Blickpunkt, Blickwinkel. k läuft in jeder Einstellung von 0 bis 1 */
// Nahaufnahme von Figur n (Reihenfolge wie in cast, 0 ist die eigene, 9 der Schneemann, 10 der General). d Abstand, a Winkel, h Höhe
const nah=(n,d,a,h,f=34)=>k=>{const c=cr[n],s=c.s,w=c.ry+mix(a,a*.45,k),r=d*s*mix(1.12,.92,e01(k));return[c.x+Math.sin(w)*r,c.y+h*s,c.z+Math.cos(w)*r,c.x,c.y,c.z,f]};
const kette=k=>[mix(2.3,1.5,k),mix(1.7,2.1,k),mix(9.3,8.6,k),1.75,mix(2,2.35,k),6.4,42],reihe=k=>[mix(-3.1,2.9,k),1.5,mix(10.9,11.2,k),mix(-2.2,2.2,k),1.4,8.6,46];
const tief=k=>[mix(1.7,1.1,k),.45,12.6,.6,mix(1.9,3,e01(k)),6.3,54],bogen=k=>{const a=mix(.8,-.5,e01(k));return[Math.sin(a)*6.2,2,8.2+Math.cos(a)*6.2,0,1.6,7.7,43]},kran=k=>[mix(-2.4,-.4,k),mix(5.2,1.6,e01(k)),mix(14.2,13.4,k),0,1.7,7.6,46],auf=k=>[0,mix(1.6,1,e01(k)),mix(11.6,15,e01(k)),0,mix(1.6,2.1,k),7.5,50];
// Schnittplan: [Takte, Einstellung]. VOR läuft über die vier ruhigen Takte am Anfang, CLIP danach in der Schleife, immer genau auf den Schlag
const VOR=[[1,nah(0,1.7,.5,.05)],[1,kette],[.5,nah(1,1.8,.45,-.1)],[.5,nah(2,1.8,-.45,-.1)],[1,auf]];
const CLIP=[[.5,nah(0,1.5,.3,.12)],[.5,nah(10,2.6,-.5,-.3)],[1,tief],[1,reihe],[.5,nah(4,1.8,-.4,0)],[.5,nah(3,1.8,.4,0)],[1,bogen],[1,kette],[.5,nah(2,1.7,.5,-.1)],[.5,nah(1,1.7,-.5,-.1)],[1,kran]];
const schnitt=(l,b)=>{b%=l.reduce((a,q)=>a+q[0],0);for(const[n,f]of l){if(b<n)return f(b/n);b-=n}return l[0][1](0)},weit=k=>[mix(-.9,-.2,k),mix(1,.85,k),mix(15.1,13.7,k),0,2.05,7.5,50];
return{cast,g,
  nod(o,ph,amp=1){const u=o.userData?o.userData:o,n=Math.pow(.5+.5*Math.cos(ph*Math.PI*2),1.6);u.hat.rotation.x=(n*.34-.1)*amp;u.body.rotation.x=(n*.1-.03)*amp;u.body.scale.y=1-n*.035*amp},
  run(t,calm,sx,sy,intro){g.visible=true;const p=Beat.pos(t),ph=p*2;for(const c of cr){this.nod(c.u,ph-(c.amp<.7?.03:0),c.amp*(calm?.35:1));c.u.body.rotation.z=calm?0:Math.sin(ph*Math.PI+c.off*.4)*.045*c.amp}
    const cl=(p*2)%2,bl=Math.max(0,1-Math.abs(cl-1.06)*7);boss.kt.rotation.z=calm?0:Math.sin(ph*Math.PI)*.06;boss.m.rotation.z=calm?0:Math.sin(ph*Math.PI-.5)*.2;boss.bl.scale.setScalar(.01+(calm?0:bl*2.6));boss.bl.material.rotation=p*3;
    (cr.beams||[]).forEach((b,i)=>{const s=i?1:-1;b.rotation.z=calm?s*.35:s*(.32+.3*Math.sin(p*Math.PI*.5+i));b.rotation.x=.28;b.children[0].material.opacity=.2+(calm?.08:.3*Math.pow(1-(ph%1),2))});
    const w=innerWidth,h=innerHeight,ruhig=calm||intro;
    const s=calm?weit(.5):intro?[0,mix(1.4,1,Math.min(1,p/4)),mix(15.2,14.6,e01(Math.min(1,p/4))),0,2.2,7.5,53]:p<Beat.INTRO?schnitt(VOR,p):schnitt(CLIP,p-Beat.INTRO);
    from.set(s[0],s[1]+(ruhig?0:.03*Math.pow(1-(ph%1),3)),s[2]);look.set(s[3],s[4],s[5]);cam.position.copy(from);cam.fov=w<h?Math.min(74,s[6]*1.45):s[6];cam.setViewOffset(w,h,-sx,-sy,w,h);cam.updateProjectionMatrix();cam.lookAt(look)},
  hide(){g.visible=false;if(cam.view&&cam.view.enabled){cam.clearViewOffset();cam.updateProjectionMatrix()}}}};
