// Ansagen im Spiel. Die Dateien liegen in stimme/, gesprochen vom freien Sprachmodell Kokoro.
// Es spricht immer nur eine Ansage: Eine Serie löst die vorige Serie ab, sonst wartet die wichtigste, bis die laufende fertig ist.
// Im Splitscreen teilen sich alle Rahmen eine Stimme (Objekt `teil`).
window.Stimme=(()=>{
  const RANG={kopf:1,start:3,nebel:4,s2:5,s3:5,s4:5,s5:5,s6:5,beendet:6,letzter:6,verloren:7,gewonnen:7,ohne:8,matchball:8,niederlage:9,sieg:9};
  const buf={};let ac=null,ziel=null,leiser=()=>{},st={jetzt:null,dann:null,zuletzt:{}},laedt=false;
  const serie=k=>/^s\d$/.test(k);
  function start(c,to,duck,teil){ac=c;ziel=to;leiser=duck;if(teil)st=teil;if(laedt)return;laedt=true;
    for(const k in RANG)fetch('stimme/'+k+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>c.decodeAudioData(b)).then(b=>{buf[k]=b}).catch(()=>{})}
  function spiel(k){const q=ac.createBufferSource(),g=ac.createGain(),j={k,q,g};q.buffer=buf[k];q.connect(g).connect(ziel);st.jetzt=j;leiser(buf[k].duration);
    q.onended=()=>{if(st.jetzt!==j)return;st.jetzt=null;const d=st.dann;st.dann=null;if(d&&performance.now()-d.t<2500)d.los()};q.start()}
  function sag(k){if(!ac||ac.state!=='running'||!buf[k])return;const t=performance.now(),j=st.jetzt;
    if(t-(st.zuletzt[k]||-1e9)<(k==='kopf'?9000:1200))return;
    if(j){if(serie(k)&&serie(j.k)){st.jetzt=null;j.g.gain.setTargetAtTime(0,ac.currentTime,.015);j.q.stop(ac.currentTime+.08)}
      else{if(k!=='kopf'&&(!st.dann||RANG[k]>=RANG[st.dann.k]))st.dann={k,t,los:()=>{st.zuletzt[k]=performance.now();spiel(k)}};return}}
    st.zuletzt[k]=t;spiel(k)}
  function still(){st.dann=null;const j=st.jetzt;st.jetzt=null;if(j)try{j.q.stop()}catch(e){}}
  return{start,sag,still,st:()=>st,bereit:()=>Object.keys(buf).length}
})();
