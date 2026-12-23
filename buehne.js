/* Startbildschirm: Musikvideo mit allen Figuren und Trap-Version von Jingle Bells (James Lord Pierpont 1857, gemeinfrei).
   Der Beat wird beim Laden selber berechnet, es gibt keine Audiodatei. Muster, Akkorde und Kamera zusammen mit Gemini entworfen. */
window.Beat=(()=>{
const S16=60/140/4,BAR=S16*16,INTRO=4,LOOP=32,LAP=4,SR=32000; // LAP: der Anfang wird hinten nochmals angehängt, damit der Loop nahtlos ist
const N={C4:261.63,D4:293.66,Eb4:311.13,F4:349.23,G4:392,Ab4:415.3,B4:493.88,C5:523.25,D5:587.33,Eb5:622.25,F5:698.46,G5:783.99,Ab5:830.61};
const REF='Eb5 1 Eb5 1 Eb5 2 Eb5 1 Eb5 1 Eb5 2 Eb5 1 G5 1 C5 1.5 D5 .5 Eb5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 Eb5 1 Eb5 1 Eb5 .5 Eb5 .5 Eb5 1 D5 1 D5 1 Eb5 1 D5 2 G5 2 Eb5 1 Eb5 1 Eb5 2 Eb5 1 Eb5 1 Eb5 2 Eb5 1 G5 1 C5 1.5 D5 .5 Eb5 4 F5 1 F5 1 F5 1.5 F5 .5 F5 1 Eb5 1 Eb5 1 Eb5 .5 Eb5 .5 G5 1 G5 1 F5 1 D5 1 C5 4',
VERS='G4 1 Eb5 1 D5 1 C5 1 G4 3 G4 .5 G4 .5 G4 1 Eb5 1 D5 1 C5 1 Ab4 4 Ab4 1 F5 1 Eb5 1 D5 1 B4 4 G5 1 G5 1 F5 1 D5 1 Eb5 4 G4 1 Eb5 1 D5 1 C5 1 G4 4 G4 1 Eb5 1 D5 1 C5 1 Ab4 3 Ab4 1 Ab4 1 F5 1 Eb5 1 D5 1 G5 1 G5 1 G5 1 G5 1 Ab5 1 G5 1 F5 1 D5 1 C5 2 G5 2';
const song=s=>{const a=s.split(' '),o=[];let t=0;for(let i=0;i<a.length;i+=2){o.push([t,N[a[i]],+a[i+1]]);t+=+a[i+1]*4}return o},MEL=song(REF).concat(song(VERS).map(n=>[n[0]+256,n[1],n[2]]));
const CH={c:[65.41,['C4','Eb4','G4']],a:[51.91,['C4','Eb4','Ab4']],f:[43.65,['C4','F4','Ab4']],g:[49,['B4','D4','G4']]},PROG='cafcfcggcafcfcgc'+'cacffggccacffggc';
const A=[0,6,10,16,22,26],B=[0,3,10,14,16,22,26,29]; // Kick und 808 in Sechzehnteln, über zwei Takte
let buf=null,job=null,src=null,out=null,ctx=null,dst=null,t0=0,want=false;
async function make(){
  const bars=INTRO+LOOP+LAP,len=Math.ceil((bars*BAR+.4)*SR),L=new Float32Array(len),Rr=new Float32Array(len),W=new Float32Array(len),W2=Math.PI*2,sin=Math.sin,exp=Math.exp,rest=()=>new Promise(r=>setTimeout(r));
  const mk=(d,f)=>{const a=new Float32Array(Math.ceil(d*SR));for(let i=0;i<a.length;i++)a[i]=f(i/SR,i);return a},memo={},once=(k,f)=>memo[k]||(memo[k]=f());
  const put=(t,a,l,r=l,w=0)=>{const o=Math.round(t*SR),n=Math.min(a.length,len-o);for(let i=0;i<n;i++){const x=a[i];L[o+i]+=x*l;Rr[o+i]+=x*r;if(w)W[o+i]+=x*w}};
  const nz=()=>Math.random()*2-1;
  // Rauschen durch einen Bandpass (f = Mitte, q = Güte) oder Hochpass
  const band=(d,f,q,env)=>{let a=0,b=0;const k=2*sin(Math.PI*f/SR);return mk(d,t=>{const h=nz()-a-b/q;b+=k*h;a+=k*b;return b*env(t)})};
  const high=(d,f,env)=>{let l=0,l2=0;const k=1-exp(-W2*f/SR);return mk(d,t=>{const n=nz();l+=k*(n-l);const h=n-l;l2+=k*(h-l2);return(h-l2)*env(t)})};
  const kick=(()=>{let p=0;return mk(.17,t=>{p+=W2*(47+150*exp(-t*42))/SR;return sin(p)*exp(-t*17)*Math.min(1,(.17-t)*40)+(t<.004?nz()*.25:0)})})();
  const clap=band(.3,1450,1.1,t=>{const s=t<.011?t:t<.023?t-.011:t-.023;return(t<.023?exp(-s*190):exp(-s*24))*1.1}),clap2=band(.3,1320,1.2,t=>exp(-t*22));
  const hats=[0,1,2,3].map(()=>high(.05,6800,t=>exp(-t*85))),ohat=high(.3,6200,t=>exp(-t*11)),crash=high(1.8,4200,t=>exp(-t*2.6)),bellz=[0,1].map(()=>band(.09,6100,7,t=>exp(-t*38)));
  let hn=0;const hat=(t,v)=>put(t,hats[hn++%4],v*.24,v*.34),roll=(t,l,n,a,b)=>{for(let i=0;i<n;i++)hat(t+l*S16*i/n,a+(b-a)*i/(n-1))},schelle=(t,v)=>{put(t,bellz[0],v*.5,v*.2,v*.1);put(t+.022,bellz[1],v*.3,v*.12)};
  // Glocke: Frequenzmodulation mit Verhältnis 3.5, klingt metallisch
  const bell=(t,f,d,v)=>{const l=Math.min(1.5,.55+d*.28),a=once('b'+f+d,()=>mk(l,t=>{const p=W2*f*t,h=(p/2)%W2;return(sin(p+1.9*exp(-t/.075)*sin(p*3.5))+.24*sin(2*p)*exp(-t*5)+.26*(Math.abs(h/Math.PI-1)*2-1))*exp(-t*5.4/l)*Math.min(1,t*250)*Math.min(1,(l-t)*30)}));
    put(t,a,v,v,v*.55);put(t+S16*3,a,v*.3,v*.08,v*.1);put(t+S16*6,a,v*.04,v*.14,v*.05)};
  // Dunkle Fläche: verstimmte Sägezähne durch einen Tiefpass, je einer links und rechts
  const pad=(t,k,ks)=>{const d=BAR+.5,ch=once('p'+k,()=>[-1,1].map(s=>{let a=0,b=0,c=0;const ph=[0,0,0],fr=CH[k][1].map(n=>N[n]*Math.pow(2,s*9/1200)/SR);return mk(d,t=>{let x=0;for(let i=0;i<3;i++){ph[i]+=fr[i];const p=ph[i]%1,q=ph[i]/2%1;x+=p*2-1+.5*(Math.abs(q*4-2)-1)}const f=1-exp(-W2*(620+240*sin(t*1.9))/SR);a+=f*(x-a);b+=f*(a-b);c+=.03*(b-c);return(b-c)*Math.min(1,t*3)*Math.min(1,(d-t)*2)})}));
    const o=Math.round(t*SR),n=Math.min(ch[0].length,len-o);let g=1;const ki=ks.map(q=>Math.round(q*S16*SR));for(let i=0;i<n;i++){if(ki.includes(i))g=.35;g+=(1-g)*.00035;const l=ch[0][i]*.062*g,r=ch[1][i]*.062*g;L[o+i]+=l;Rr[o+i]+=r;W[o+i]+=(l+r)*.18}};
  // 808: Sinus mit Tonabfall, Verzerrung gibt Obertöne für kleine Lautsprecher
  const b8=(t,f,d,v,sl)=>put(t,once('8'+f+'/'+d.toFixed(3)+sl,()=>{let p=0;return mk(d,t=>{let q=f*(1+2.1*exp(-t*60));if(sl)for(const[at,r]of sl)if(t>at)q=f*(1+(r-1)*Math.min(1,(t-at)/.055));p+=W2*q/SR;const x=sin(p)*exp(-t*1.5);return(Math.tanh(x*2.6)*.8+.16*sin(2*p)*x+.1*sin(3*p))*Math.min(1,t*300)*Math.min(1,(d-t)*70)})}),v);
  // Intro: nur Glocken und Schellen, dann der Drop
  for(const n of MEL)if(n[0]<64)bell(n[0]*S16,n[1],n[2],.3);for(let b=0;b<INTRO;b++){pad(b*BAR,PROG[b],[]);for(let i=0;i<16;i+=4)schelle((b*16+i)*S16,.8)}
  {const t=3*BAR;for(let i=0;i<8;i++)put(t+(8+i)*S16,clap2,.04+.04*i,.04+.04*i,.05);let l=0,b=0;put(t,mk(BAR,t=>{const k=.02+.6*Math.pow(t/BAR,2),n=nz();l+=k*(n-l);b+=.02*(l-b);return(l-b)*Math.pow(t/BAR,2.2)*Math.min(1,(BAR-t)*50)}),.34)}
  put(INTRO*BAR,crash,.34,.3,.1);
  for(let q=INTRO;q<bars;q++){if(q%3===0)await rest();const b=(q-INTRO)%LOOP,T=q*BAR,k=PROG[b],odd=b%2,ref=b<16,wild=b%8>5||(ref&&b%4<2),pt=(wild?B:A).filter(p=>(p>15)===!!odd),ks=pt.map(p=>p%16).filter(p=>[0,6,10].includes(p));pad(T,k,ks);
    for(const n of MEL)if(n[0]>=b*16&&n[0]<b*16+16)bell(T+(n[0]-b*16)*S16,n[1],n[2],ref?.5:.44);
    pt.forEach((p,i)=>{const s=p%16,e=i+1<pt.length?pt[i+1]%16:16,sl=!wild&&p===26?[[S16*4,2]]:wild&&p===14?[[S16*.6,1.5]]:wild&&p===29?[[S16,2],[S16*2,1.5]]:0;b8(T+s*S16,CH[k][0],(e-s)*S16,.35,sl)});ks.forEach(s=>put(T+s*S16,kick,.62));
    put(T+8*S16,clap,.62,.58,.3);if(wild&&!odd)put(T+15*S16,clap2,.13,.13,.05);
    const skip=new Set([6].concat((odd?wild:ref)?[14]:[]));for(let i=0;i<16;i+=2)if(!skip.has(i))hat(T+i*S16,i%4?.6:.9);
    if(odd){roll(T+6*S16,1,2,.6,.8);hat(T+7*S16,.4);if(wild)roll(T+14*S16,2,6,.25,.95)}else{roll(T+6*S16,2,4,.9,.35);if(ref)roll(T+14*S16,2,6,.4,.85)}
    if(b%4===3)put(T+12*S16,ohat,.16,.24);if(ref)for(let i=0;i<16;i+=4)schelle(T+i*S16,.5);if(b===16||b===0&&q>INTRO)put(T,crash,.26,.24,.08)}
  await rest();
  // Hall: vier Kammfilter und zwei Allpässe je Seite
  for(const[X,D]of[[L,[1049,1163,1279,1399]],[Rr,[1097,1213,1321,1447]]]){const c=D.map(n=>({b:new Float32Array(n),i:0,l:0})),ap=[347,113].map(n=>({b:new Float32Array(n),i:0}));
    for(let i=0;i<len;i++){const x=W[i];let y=0;for(const o of c){const v=o.b[o.i];o.l+=.55*(v-o.l);o.b[o.i]=x+o.l*.82;if(++o.i===o.b.length)o.i=0;y+=v}y*.25;for(const o of ap){const v=o.b[o.i],z=v-.5*y;o.b[o.i]=y+.5*z;if(++o.i===o.b.length)o.i=0;y=z}X[i]+=y*.13}await rest()}
  for(const X of[L,Rr])for(let i=0;i<len;i++)X[i]=Math.tanh(X[i]*1.05);
  return[L,Rr]}
const render=()=>job||(job=make().then(b=>buf=b));
function begin(){if(!want||src||!buf||!ctx||ctx.state!=='running')return;if(Array.isArray(buf)){const b=ctx.createBuffer(2,buf[0].length,SR);buf.forEach((d,i)=>b.getChannelData(i).set(d));buf=b}
  src=ctx.createBufferSource();out=ctx.createGain();src.buffer=buf;src.loop=true;src.loopStart=(INTRO+LAP)*BAR;src.loopEnd=(INTRO+LAP+LOOP)*BAR;src.connect(out).connect(dst);t0=ctx.currentTime+.03;src.start(t0)}
return{BAR,INTRO,render,
  play(c,to){if(want&&src)return;ctx=c;dst=to;want=true;render().then(begin);begin()},
  stop(){want=false;if(!src)return;const s=src,g=out,t=ctx.currentTime;src=null;g.gain.setValueAtTime(1,t);g.gain.linearRampToValueAtTime(0,t+.7);s.stop(t+.75)},
  get on(){return!!src},
  // Takte seit dem Start, für Nicken und Kameraschnitte. Ohne Ton läuft einfach die Uhr
  pos(t){return src?Math.max(0,ctx.currentTime-t0-(ctx.outputLatency||ctx.baseLatency||0))/BAR:t/BAR}}})();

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
function put(o,x,z,s,ry,amp,y=0){o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=ry;g.add(o);cr.push({u:o.userData,amp,off:cr.length*.37});return o}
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
/* Vier Einstellungen zu vier Takten: Position, Blickpunkt, Blickwinkel */
const SH=[k=>[mix(-.9,-.2,k),mix(1,.85,k),mix(15.1,13.7,k),0,2.05,7.5,50],k=>[mix(-2.6,2.3,e01(k)),1.15,12.5,mix(-1.7,1.5,e01(k)),1.25,8.8,37],k=>[mix(1.7,1.1,k),.45,12.6,.6,mix(1.9,3,e01(k)),6.3,54],k=>{const a=mix(.62,.12,e01(k));return[Math.sin(a)*6.6,2.2,8.2+Math.cos(a)*6.6,0,1.55,7.7,43]}];
return{cast,g,
  nod(o,ph,amp=1){const u=o.userData?o.userData:o,n=Math.pow(.5+.5*Math.cos(ph*Math.PI*2),1.6);u.hat.rotation.x=(n*.34-.1)*amp;u.body.rotation.x=(n*.1-.03)*amp;u.body.scale.y=1-n*.035*amp},
  run(t,calm,sx,sy,intro){g.visible=true;const p=Beat.pos(t),ph=p*2;for(const c of cr){this.nod(c.u,ph-(c.amp<.7?.03:0),c.amp*(calm?.35:1));c.u.body.rotation.z=calm?0:Math.sin(ph*Math.PI+c.off*.4)*.045*c.amp}
    const cl=(p*2)%2,bl=Math.max(0,1-Math.abs(cl-1.06)*7);boss.kt.rotation.z=calm?0:Math.sin(ph*Math.PI)*.06;boss.m.rotation.z=calm?0:Math.sin(ph*Math.PI-.5)*.2;boss.bl.scale.setScalar(.01+(calm?0:bl*2.6));boss.bl.material.rotation=p*3;
    (cr.beams||[]).forEach((b,i)=>{const s=i?1:-1;b.rotation.z=calm?s*.35:s*(.32+.3*Math.sin(p*Math.PI*.5+i));b.rotation.x=.28;b.children[0].material.opacity=.2+(calm?.08:.3*Math.pow(1-(ph%1),2))});
    const w=innerWidth,h=innerHeight,b=Math.max(0,p-(Beat.on?Beat.INTRO:0)),i=intro||(Beat.on&&p<Beat.INTRO)?-1:Math.floor(b/4)%4,k=(b%4)/4;
    const s=calm?SH[0](.5):i<0?[0,mix(1.4,1,Math.min(1,p/4)),mix(15.2,14.6,e01(Math.min(1,p/4))),0,2.2,7.5,53]:SH[i](k);
    from.set(s[0],s[1]+(calm||i<0?0:.03*Math.pow(1-(ph%1),3)),s[2]);look.set(s[3],s[4],s[5]);cam.position.copy(from);cam.fov=w<h?Math.min(74,s[6]*1.45):s[6];cam.setViewOffset(w,h,-sx,-sy,w,h);cam.updateProjectionMatrix();cam.lookAt(look)},
  hide(){g.visible=false;if(cam.view&&cam.view.enabled){cam.clearViewOffset();cam.updateProjectionMatrix()}}}};
