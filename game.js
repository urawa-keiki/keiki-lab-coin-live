'use strict';
/* 動画「3枚のコインを入れたら、工場でライブが始まった」の映像を、そのまま遊ぶ。番号 f は動画のコマ（1秒30コマ） */
const $=q=>document.querySelector(q),{min,max,abs,floor,ceil,sin,cos,PI,random,hypot,round}=Math,TAU=PI*2;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+random()*(b-a);
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,JA=(new URLSearchParams(location.search).get('lang')||navigator.language||'ja').startsWith('ja');
const L=JA?{}:{'準備中':'Loading','スタート':'START','もう一回':'PLAY AGAIN','元の動画を見る':'Watch the original video','輪が重なったら タップ！':'Tap when the rings meet!','はやい！':'TOO EARLY!','おそい！':'TOO LATE!','ぴったり！':'PERFECT!','いいね！':'GOOD!','下へ はじいて入れる！':'Flick it down!','指でなぞって 光を運べ！':'Drag to guide the light!','いそげ！':'HURRY!','ラスト！':'LAST ONE!','ドラムを たたけ！':'PLAY THE DRUMS!','点':'','読みこめませんでした。もう一度':'Could not load. Retry','最高の演奏！':'What a show!','いい演奏！':'Nice playing!','もう少し！':'Almost there!','プレス':'Press','光':'Light','ドラム':'Drums'};
const t=s=>L[s]??s;
if(!JA){document.documentElement.lang='en';document.title='Coin Factory LIVE: Blue (trial) | KEIKI LAB';$('#ti h1').textContent='COIN FACTORY LIVE';$('#ti p').innerHTML='Bring the blue coin to the stage.<br>Better with sound on.';$('#yt').textContent=t('元の動画を見る');$('#ag').textContent=t('もう一回')}
/* ---------- 映像：コマを必要な分だけ先に開く ---------- */
const BL={},BM=new Map(),PD=new Set();let last=null,lastF=-1;
async function pack(n,ix,cb){const r=await fetch('assets/'+n+'.bin');if(!r.ok)throw Error(r.status);let u;if(r.body&&r.body.getReader){const rd=r.body.getReader(),b=new Uint8Array(ix.size);let o=0;for(;;){const{done,value}=await rd.read();if(done)break;if(o+value.length>b.length)throw Error('size');b.set(value,o);o+=value.length;cb&&cb(value.length)}if(o!==ix.size)throw Error('short');u=b}else{u=new Uint8Array(await r.arrayBuffer());cb&&cb(u.length)}
 for(const[f,o,l]of ix.f)BL[f]=new Blob([u.subarray(o,o+l)],{type:'image/webp'})}
const KEEP=new Set();
function need(f){if(!BL[f]||BM.has(f)||PD.has(f)||PD.size>7)return;PD.add(f);createImageBitmap(BL[f]).then(b=>{PD.delete(f);BM.set(f,b);if(BM.size>50)for(const k of BM.keys()){if(k===lastF||KEEP.has(k)||abs(k-curF)<9)continue;BM.get(k).close();BM.delete(k);if(BM.size<=40)break}}).catch(()=>PD.delete(f))}
let curF=0,dirF=1;
/* 光の場面だけは、あいだのコマも使う。ゆっくり動かすほど細かく */
function fine(f,sp){const st=sp>24?1:sp>11?.5:.25,q=round(f/st)*st;curF=q;need(q);for(let i=1;i<9;i++)need(q+i*st*dirF);need(q-st*dirF);let b=null,e=.8;for(const k of BM.keys()){const d=abs(k-f);if(d<e){e=d;b=k}}if(b!==null){last=BM.get(b);lastF=b}}
function show(f){f=round(f);curF=f;need(f);for(let i=1;i<11;i++)need(f+i*dirF);if(dirF>0)need(f-1);let g=f;if(!BM.has(f))for(let i=1;i<4;i++)if(BM.has(f-i*dirF)){g=f-i*dirF;break}
 if(BM.has(g)){last=BM.get(g);lastF=g}}
/* ---------- 音 ---------- */
const AC=window.AudioContext||window.webkitAudioContext;let ac=null,out=null,snd=true;const SB={};
function audio(){if(ac)return;ac=new AC({latencyHint:'interactive'});out=ac.createGain();out.gain.value=.8;const k=ac.createDynamicsCompressor();k.threshold.value=-5;k.knee.value=0;k.ratio.value=20;k.attack.value=.002;k.release.value=.1;out.connect(k);k.connect(ac.destination)}
const RAW={},SN=['cold.mp3','miss.mp3','press.mp3','slot.mp3','scan.mp3','open.mp3','rise.mp3','k.wav','k2.wav','s.wav','s2.wav','h.wav','o.wav','c.wav'];
const dec=n=>new Promise((y,x)=>{const p=ac.decodeAudioData(RAW[n],y,x);p&&p.catch&&p.catch(x)}).then(b=>SB[n.split('.')[0]]=b);
function sp(n,at=0,g=1,r=1){if(!ac||!SB[n])return null;if(n.length<3)g*=.58;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SB[n];s.playbackRate.value=r;q.gain.value=g;s.connect(q);q.connect(out);s.start(at);return s}
function beep(f,at,d=.09,g=.16,ty='triangle'){if(!ac)return;at=at||ac.currentTime;const o=ac.createOscillator(),q=ac.createGain();o.type=ty;o.frequency.value=f;q.gain.setValueAtTime(g,at);q.gain.exponentialRampToValueAtTime(.001,at+d);o.connect(q);q.connect(out);o.start(at);o.stop(at+d+.02)}
let hum=null;function humOn(){if(!ac||hum)return;const o=ac.createOscillator(),o2=ac.createOscillator(),q=ac.createGain(),f=ac.createBiquadFilter();o.type='sawtooth';o2.type='sine';f.type='lowpass';f.frequency.value=700;q.gain.value=0;o.connect(f);o2.connect(f);f.connect(q);q.connect(out);o.start();o2.start();hum={o,o2,q,f}}
function humSet(p,v){if(!hum)return;const n=ac.currentTime,h=165*2**(p*1);hum.o.frequency.setTargetAtTime(h,n,.03);hum.o2.frequency.setTargetAtTime(h*2,n,.03);hum.f.frequency.setTargetAtTime(500+2600*p,n,.05);hum.q.gain.setTargetAtTime(v*.07,n,.05)}
function humOff(){if(!hum)return;const h=hum;hum=null;h.q.gain.setTargetAtTime(0,ac.currentTime,.04);h.o.stop(ac.currentTime+.3);h.o2.stop(ac.currentTime+.3)}
const T=()=>ac?ac.currentTime:performance.now()/1000,LAT=()=>ac?cl(ac.outputLatency||ac.baseLatency||0,0,.18):0;
/* 太鼓の進行。覚えた楽器から順に、自動で加わる */
const B=.45,BAR=1.8;const M={on:false,t0:0,next:0,k:0,s:0,h:0,phase:0,stage:false,auto:null};
function seq(){if(!M.on)return;const n=T();while(M.next<n+.14){const i=round((M.next-M.t0)/(B/4)),j=((i%16)+16)%16,at=max(n,M.next);
  if(M.stage){const bar=floor((M.next-M.s0+.01)/BAR);if(bar<=END){const a=(k,g,own)=>{if(!own)sp(k,at,g)};const c=CH[bar]||{};
     if([0,4,7,8,11,12].includes(j))a(j===7||j===11?'k2':'k',[7,11].includes(j)?.5:.9,c['k'+j]);if(j===4||j===12)a('s2',.85,c['s'+j]);if(j%2===0){if(!c['h'+j])a(j%4===2?'o':'h',.55)}else if([5,11,15].includes(j))a('h',.2)}}
  else{if(M.k&&j%4===0)sp('k',at,.85);if(M.s&&j%8===M.phase)sp('s',at,.7);if(M.h&&j%2===0&&M.next>=M.h)sp(j%4?'o':'h',at,.6)}
  M.next+=B/4}}
/* ---------- 画面 ---------- */
const cv=$('#cv'),c=cv.getContext('2d',{alpha:false});let VW=1,VH=1,D=1,X0=0,Y0=0,SW=1,SH=1;
function fit(){VW=innerWidth;VH=innerHeight;D=min(devicePixelRatio||1,2);cv.width=round(VW*D);cv.height=round(VH*D);const s=min(VW/576,VH/1024),tall=VH/VW>16/9;const z=tall?min(VH/1024,VW/576*1.1):s;SW=576*z;SH=1024*z;X0=(VW-SW)/2;Y0=tall?(VH-SH)*.42:(VH-SH)/2;pads()}
addEventListener('resize',fit);
const fx=x=>X0+x*SW,fy=y=>Y0+y*SH;
const P=[],TX=[];let shake=0,flash=0,fcol='#fff',zoom=0,heat=0;
const boom=(x,y,n,col,v=260)=>{if(CALM)n=ceil(n/4);for(let i=0;i<n;i++){const a=rnd(0,TAU),q=rnd(.25,1)*v;P.push({x,y,vx:cos(a)*q,vy:sin(a)*q-60,l:rnd(.3,.8),m:.8,r:rnd(2,5),col:Array.isArray(col)?col[i%col.length]:col})}if(P.length>260)P.splice(0,P.length-260)};
const say=(s,col='#fff',y=.3,sz=44,l=.9)=>{TX.length=0;TX.push({s:t(s),col,y,sz,l,m:l});$('#say').textContent=t(s)};
let hint=null;const guide=(s)=>{hint=s?{s:t(s),a:now}:null;if(s)$('#say').textContent=t(s)};
function txt(s,x,y,z,col,al='center',w=900){c.font=`${w} ${z}px "Hiragino Maru Gothic ProN","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif`;c.textAlign=al;c.textBaseline='middle';const m=c.measureText(s).width;if(m>VW-24){z*=(VW-24)/m;c.font=c.font.replace(/[\d.]+px/,z+'px')}c.lineJoin='round';c.lineWidth=z*.22;c.strokeStyle='#04122ee0';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)}
const ring=(x,y,r,col,w,a=1)=>{c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,max(0,r),0,TAU);c.stroke();c.globalAlpha=1};
/* ---------- 遊び ---------- */
let now=0,S='title',sT=0,score=0,part={press:0,light:0,drum:0},f=0,tries=0,ptr={d:false,x:0,y:0,sx:0,sy:0};
let clip=null;/* 流すだけの場面 */
function play(a,b,then,rate=1){clip={a,b,then,t:now,rate};S='clip';dirF=1;f=a}
const add=n=>{score+=n;$('#pt').textContent=score.toLocaleString()};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
function start(){score=0;add(0);part={press:0,light:0,drum:0};tries=0;heat=0;M.on=false;M.stage=false;M.k=M.s=M.h=0;$('#ti').classList.remove('on');$('#re').classList.remove('on');$('#top').classList.add('on');guide(null);sp('cold',0,.9);play(0,70,pressIn)}
/* 1. プレス */
function pressIn(){S='press';sT=T()+.25;f=71;dirF=1;guide('輪が重なったら タップ！');for(let i=0;i<3;i++)beep(660,sT+i*B,.1,.18);beep(990,sT+3*B,.16,.2)}
const PT=()=>sT+3*B;
function pressHit(e){const d=T()-LAT()-PT(),w=min(.24,.14+tries*.035);if(d<-.95)return;if(abs(d)<=w){const p=abs(d)<=.06;const s=p?1000:600;part.press=max(200,s-tries*150);add(part.press);guide(null);say(p?'ぴったり！':'いいね！',p?'#ffe14d':'#7fe3ff',.24);sp('press',0,1);buzz(40);play(82,99,slotIn);clip.ev={84:()=>{shake=CALM?0:16;flash=.7;fcol='#fff';boom(fx(.5),fy(.66),46,['#ffd83d','#fff','#59c8ff'],380)}}}else miss(d<0)}
function miss(early){tries++;guide(null);say(early?'はやい！':'おそい！','#ff8f7a',.24);sp('miss',0,.9);buzz([20,40,20]);play(27,69,pressIn);clip.ev={30:()=>{shake=CALM?0:9}}}
/* 2. 投入口 */
function slotIn(){S='slot';sT=now;f=191;guide('下へ はじいて入れる！')}
function slotGo(v){guide(null);const p=v>900;add(p?500:300);part.press+=p?500:300;say(p?'ぴったり！':'いいね！',p?'#ffe14d':'#7fe3ff',.2);sp('slot',0,1);buzz(20);play(198,213,()=>{sp('scan',0,.8);play(240,272,()=>trace(0))});clip.ev={202:()=>{boom(fx(.18),fy(.55),30,['#39c6ff','#fff'],260)}}}
/* 3. 光をなぞる。[はじめ,おわり,[その向きのおわり,x,y]…] */
const RT=[{a:273,b:293,d:[[279,-1,0],[291,0,1],[293,1,0]],h:307.5,e:326,s:'指でなぞって 光を運べ！',par:3.2,pad:322},{a:328,b:347,d:[[336,-1,0],[345,0,1],[347,1,0]],h:361.5,e:380,s:'いそげ！',par:2.4,pad:376},{a:382,b:402,d:[[395,-1,0],[400,0,1],[402,1,0]],h:415.5,e:440,s:'ラスト！',par:2.4,pad:436}];
let tr=null;function trace(i){const r=RT[i];tr={i,r,p:r.a,q:r.a,idle:0,t:now,lift:0};S='trace';f=r.a;guide(r.s);humOn()}
const dirAt=()=>{const{r,p}=tr;return r.d.find(d=>p<d[0]-.3)||r.d[r.d.length-1]};
function traceMove(dx,dy){if(!tr)return;const D=tr.r.d,i=max(0,D.findIndex(d=>tr.q<d[0]-.05)),d=D[i]||D[D.length-1],n=D[i+1],o=D[i-1],g=max(320,min(VW,460))/390*11;let k=dx*d[1]+dy*d[2];
 if(n&&tr.q>d[0]-3)k=max(k,dx*n[1]+dy*n[2]);if(o&&tr.q<o[0]+2)k=max(k,dx*o[1]+dy*o[2]);
 const w=hypot(dx,dy);if(k>w*.25){k=k*.6+w*.4;tr.q=min(tr.r.b,tr.p+9,tr.q+k/g);tr.idle=0}else if(k<-w*.8)tr.q=max(tr.r.a,tr.q+k/g*.5)}
function traceStep(dt){const r=tr.r;tr.idle+=dt;if(!ptr.d&&tr.idle>.7)tr.q=max(r.a,tr.q-dt*6);const gp=tr.q-tr.p,v=cl(gp>0?min(gp,max(gp*(1-Math.exp(-dt*16)),dt*9)):gp*(1-Math.exp(-dt*16)),-dt*18,dt*46);tr.p+=v;tr.sp=lerp(tr.sp||0,abs(v)/dt,.25);dirF=v<0?-1:1;f=tr.p;const m=v/dt/22;humSet((tr.p-r.a)/(r.b-r.a),cl(abs(m)*.9+.15));
 if(m>.15&&!CALM&&random()<.8){const d=dirAt();P.push({x:fx(.5),y:fy(.5),vx:-d[1]*130+rnd(-70,70),vy:-d[2]*130+rnd(-70,70),l:rnd(.25,.5),m:.5,r:rnd(1.5,4),col:random()<.5?'#8ff0ff':'#fff'})}
 if(tr.p>=r.b-.12)arrive()}
function arrive(){const{r,i}=tr,s=now-tr.t,pts=round(lerp(700,250,cl((s-r.par)/4)));humOff();guide(null);part.light+=pts;add(pts);say(s<=r.par?'ぴったり！':'いいね！',s<=r.par?'#ffe14d':'#7fe3ff',.2);sp('open',0,.8);buzz(30);flash=.45;fcol='#2bc4ff';boom(fx(.5),fy(.5),34,['#39e0ff','#fff'],330);tr=null;
 /* 動画の一打目が、曲の拍に重なるように流す */
 const n=T(),need=(r.h-r.b)/30;let hit;if(!M.on){hit=n+need;M.on=true;M.t0=hit;M.next=hit;M.k=1;M.s=M.h=0;M.phase=4;M.stage=false}else hit=M.t0+ceil((n+.3-M.t0)/B)*B;
 S='beat';bt={r,i,n,hit}}
let bt=null;function beatStep(){const{r,i,n,hit}=bt,x=T()-LAT();if(x<hit)f=lerp(r.b,r.h,cl((x-n)/(hit-n)));else{f=r.h+(x-hit)*30;
  if(!bt.k){bt.k=1;shake=CALM?0:7;boom(fx(.5),fy(.5),16,['#fff','#39e0ff'],220);if(i===1){M.s=1;M.phase=((round((hit-M.t0)/(B/4))%8)+8)%8}if(i===2)M.h=T()}
  const nb=floor((x-hit)/B);if(nb!==bt.nb){bt.nb=nb;shake=max(shake,CALM?0:4)}}
 dirF=1;if(f>=r.e){if(i<2)trace(i+1);else stageIn(hit+3*B)}}
/* 4. ドラム。CH は小節ごとの、手でたたく音 */
const END=5,CH=[null,{k0:1,s4:1,k8:1,s12:1},{k0:1,s4:1,k8:1,s12:1},{k0:1,h2:1,s4:1,k8:1,h10:1,s12:1},{k0:1,h2:1,s4:1,h6:1,k8:1,s12:1,h14:1},{}];
let NT=[],PD3=[],combo=0,stT=0,hits=0;
function stageIn(s0){M.stage=true;M.s0=s0;/* 小節の頭をここに合わせる */M.t0=s0;const n=T();M.next=s0+ceil((max(M.next,n)-s0)/(B/4)-1e-6)*(B/4);NT=[];CH.forEach((b,i)=>{for(const k in b||{})NT.push({p:'ksh'.indexOf(k[0]),t:s0+i*BAR+ +k.slice(1)*B/4,j:0})});NT.push({p:0,t:s0+END*BAR,j:0,fin:1});NT.sort((a,b)=>a.t-b.t);combo=0;hits=0;S='stage';sp('rise',0,.7);guide('ドラムを たたけ！')}
function pads(){const r=min(VW*.145,VH*.075),y=min(VH-r-22,Y0+SH-r*.55);PD3=[[.19,y],[.5,y],[.81,y]].map(([x,y],i)=>({x:VW/2+(x-.5)*min(VW,480),y,r,n:['s','k','h'][i],p:[1,0,2][i],a:0}))}
const hot=['#ffffff','#ffd83d','#ff9c2e'];
function drum(i){const pd=PD3.find(q=>q.p===i),x=T()-LAT();pd.a=1;let b=null;for(const n of NT)if(!n.j&&n.p===i&&abs(n.t-x)<.13&&(!b||abs(n.t-x)<abs(b.t-x)))b=n;
 const big=b&&b.fin;sp(['k','s2',big?'c':'o'][i],0,b?1:.45);if(big){sp('c',0,.9);sp('s2',0,.8)}
 if(!b)return;const p=abs(b.t-x)<.055;b.j=p?2:1;combo++;hits+=p?1:.6;const s=(p?100:60)*(1+min(9,floor(combo/4))*.1)|0;add(s);part.drum+=s;heat=min(1,heat+.05);boom(pd.x,pd.y,p?16:8,p?['#ffd83d','#fff']:['#6fdcff','#fff'],p?300:200);shake=max(shake,CALM?0:p?6:3);buzz(12);TX.length=0;TX.push({s:p?t('ぴったり！'):t('いいね！'),col:p?'#ffe14d':'#7fe3ff',y:.185,sz:30,l:.4,m:.4});if(big){flash=.8;fcol='#fff';shake=CALM?0:18;for(let q=0;q<5;q++)boom(rnd(.1,.9)*VW,rnd(.1,.5)*VH,34,['#ffd83d','#39c6ff','#c46bff','#ff5d8f'],420)}}
function stageStep(){const x=T()-LAT(),u=x-M.s0;f=u<0?max(440,456+u*30):456+((u%BAR)*30);if(u>=0&&round(f)>509)f=509;dirF=1;if(u>=0&&f>498)for(let i=0;i<6;i++)need(456+i);if(u>1.5&&hint)guide(null);
 for(const n of NT)if(!n.j&&x>n.t+.13){n.j=-1;combo=0;heat*=.6}
 const b=floor(u/B);if(u>=0&&b!==stT){stT=b;zoom=max(zoom,.4+heat*.6)}
 if(u>END*BAR+1.3)finish()}
function finish(){M.on=false;S='end';const mx=NT.length,ac1=hits/mx,sc=score,st=(sc>2600?1:0)+(sc>4200?1:0)+(sc>5400?1:0);$('#top').classList.remove('on');$('#rk').textContent=t(st>2?'最高の演奏！':st>0?'いい演奏！':'もう少し！');$('#sc').textContent=sc.toLocaleString()+t('点');$('#dt').textContent=`${t('プレス')} ${part.press}　${t('光')} ${part.light}　${t('ドラム')} ${round(ac1*100)}%`;const is=[...document.querySelectorAll('#st i')];is.forEach(e=>e.classList.remove('y'));$('#re').classList.add('on');is.forEach((e,i)=>{if(i<st)setTimeout(()=>{e.classList.add('y');beep([660,880,1320][i],0,.3,.2)},250+i*260)});endT=now}
let endT=0;
/* ---------- 操作 ---------- */
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){ }if(ac&&ac.state!=='running')ac.resume();
 if(S==='press')return pressHit();if(S==='stage'){let b=null;for(const q of PD3){const d=hypot(e.clientX-q.x,e.clientY-q.y);if(!b||d<b.d)b={d,q}}if(e.clientY>PD3[0].y-PD3[0].r*2.6)drum(b.q.p);return}
 if(ptr.d)return;ptr={d:true,id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()}});
cv.addEventListener('pointermove',e=>{if(!ptr.d||e.pointerId!==ptr.id)return;const dx=e.clientX-ptr.x,dy=e.clientY-ptr.y;ptr.x=e.clientX;ptr.y=e.clientY;if(S==='trace')traceMove(dx,dy);if(S==='slot'){const d=e.clientY-ptr.sy;if(d>46){const v=d/max(8,performance.now()-ptr.t)*1000;ptr.d=false;slotGo(v)}}});
const up=e=>{if(e.pointerId===ptr.id)ptr.d=false};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if(e.repeat&&S!=='trace')return;const k=e.key;if(S==='press'&&(k===' '||k==='Enter')){e.preventDefault();pressHit()}else if(S==='slot'&&k==='ArrowDown')slotGo(1000);else if(S==='trace'){const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[k];if(m)traceMove(m[0]*34,m[1]*34)}else if(S==='stage'){const i={f:1,ArrowLeft:1,' ':0,ArrowDown:0,j:2,ArrowRight:2}[k];if(i!==undefined)drum(i)}});
$('#mute').onclick=()=>{snd=!snd;if(out)out.gain.value=snd?.8:0;$('#mute').textContent=snd?'♪':'✕';$('#mute').setAttribute('aria-pressed',snd)};
document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else ac.resume()}});
/* ---------- 毎コマ ---------- */
function clipStep(){const g=clip,x=g.a+(now-g.t)*30*g.rate;f=min(x,g.b);if(g.ev)for(const k in g.ev)if(x>=+k){const h=g.ev[k];delete g.ev[k];h()}if(x>=g.b+1&&clip===g&&S==='clip'){clip=null;g.then()}}
function draw(){c.setTransform(D,0,0,D,0,0);c.fillStyle='#060a14';c.fillRect(0,0,VW,VH);const q=shake>.3?shake:0,ox=q?rnd(-q,q)*.6:0,oy=q?rnd(-q,q)*.6:0,z=1+(S==='stage'||S==='end'?.012*zoom*(CALM?0:1):0)+(q?q*.0016:0);
 c.save();c.translate(X0+SW/2+ox,Y0+SH/2+oy);c.scale(z,z);if(last)c.drawImage(last,-SW/2,-SH/2,SW,SH);c.restore();
 if(Y0>2){let g=c.createLinearGradient(0,Y0-1,0,Y0+40);g.addColorStop(0,'#060a14');g.addColorStop(1,'#060a1400');c.fillStyle=g;c.fillRect(0,Y0-1,VW,41);const b=Y0+SH;g=c.createLinearGradient(0,b-90,0,b+1);g.addColorStop(0,'#060a1400');g.addColorStop(1,'#060a14');c.fillStyle=g;c.fillRect(0,b-90,VW,91)}
 if(S==='press'){const x=T()-LAT()-PT(),u=cl((x+3*B)/(3*B)),bx=fx(lerp(.455,.505,u)),by=fy(.557),r=SW*.17,n=cl(1+x/(3*B),-.2,1.2),g=abs(x)<.07;ring(bx,by,r,g?'#ffe14d':'#fff',5,.95);if(x>-3*B-.2)ring(bx,by,r+max(0,-x)*SW*.42,g?'#ffe14d':'#39e0ff',7,cl(.35+u));for(let i=0;i<4;i++){c.globalAlpha=x>=(i-3)*B-.02?1:.28;c.fillStyle=i===3?'#ffe14d':'#fff';c.beginPath();c.arc(VW/2+(i-1.5)*30,fy(.87),i===3?10:7,0,TAU);c.fill()}c.globalAlpha=1}
 if(S==='slot'){const u=(now*1.3)%1,x=fx(.18);for(let i=0;i<3;i++){const a=(u+i/3)%1,y=fy(.47)+a*SH*.17;c.globalAlpha=sin(a*PI);c.strokeStyle='#fff';c.lineWidth=7;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(x-20,y-10);c.lineTo(x,y+8);c.lineTo(x+20,y-10);c.stroke()}c.globalAlpha=1}
 if(S==='trace'){const d=dirAt(),x=fx(.5),y=fy(.5),u=(now*1.6)%1;ring(x,y,26+sin(now*9)*3,'#fff',3,.8);for(let i=0;i<3;i++){const a=(u+i/3)%1,q=44+a*70;c.save();c.translate(x+d[1]*q,y+d[2]*q);c.rotate(Math.atan2(d[2],d[1]));c.globalAlpha=sin(a*PI)*(tr.idle>.15?1:.45);c.strokeStyle='#ffe14d';c.lineWidth=7;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-9,-15);c.lineTo(7,0);c.lineTo(-9,15);c.stroke();c.restore()}c.globalAlpha=1;
  const w=min(VW*.7,300),p=(tr.p-tr.r.a)/(tr.r.b-tr.r.a),Y=fy(.9);c.fillStyle='#000a';c.beginPath();c.roundRect((VW-w)/2-3,Y-8,w+6,16,8);c.fill();c.fillStyle='#39e0ff';c.beginPath();c.roundRect((VW-w)/2,Y-5,max(10,w*p),10,5);c.fill()}
 if(S==='stage'){const x=T()-LAT(),en=cl((x-M.s0+.5)*2);if(heat>.05){c.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const A=PI/2+(i-2.5)*.17+(CALM?0:sin(now*1.6+i)*.12),l=VH*.8,X=VW*(i+.5)/6,g=c.createLinearGradient(X,0,X+cos(A)*l,sin(A)*l),k=['#2b8cff','#ffc933','#b44bff'][i%3];g.addColorStop(0,k+'88');g.addColorStop(1,k+'00');c.globalAlpha=heat*(.35+.35*zoom);c.fillStyle=g;c.beginPath();c.moveTo(X-4,0);c.lineTo(X+4,0);c.lineTo(X+cos(A-.07)*l,sin(A-.07)*l);c.lineTo(X+cos(A+.07)*l,sin(A+.07)*l);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  PD3.forEach(q=>{const im=PIM[q.p],r=q.r*(1-.1*q.a);c.save();c.globalAlpha=en;c.beginPath();c.arc(q.x,q.y,r,0,TAU);c.fillStyle='#0b1226';c.fill();c.clip();if(im)c.drawImage(im,q.x-r,q.y-r,r*2,r*2);if(q.a>.02){c.globalAlpha=q.a*.5;c.fillStyle='#fff';c.fillRect(q.x-r,q.y-r,r*2,r*2)}c.restore();ring(q.x,q.y,r,'#39d0ff',4,en)});
  for(const n of NT){const dt=n.t-x;if(n.j||dt>.9||dt<-.13)continue;const q=PD3.find(k=>k.p===n.p),g=abs(dt)<.055;ring(q.x,q.y,q.r*(1+max(0,dt)*1.4),n.fin?'#ff7ad0':g?'#ffe14d':'#fff',n.fin?9:6,cl(1.1-dt))}
  if(combo>3)txt(combo+' COMBO',VW/2,fy(.105),26,'#ffe14d')}
 c.globalCompositeOperation='lighter';for(const p of P){c.globalAlpha=cl(p.l/p.m);c.fillStyle=p.col;c.beginPath();c.arc(p.x,p.y,p.r*cl(p.l/p.m*1.4),0,TAU);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over';
 if(flash>.02){c.globalAlpha=flash*(CALM?.3:.75);c.fillStyle=fcol;c.fillRect(0,0,VW,VH);c.globalAlpha=1}
 if(hint)txt(hint.s,VW/2,S==='stage'?fy(.1):fy(.13),min(30,VW*.07)*(1+.04*sin(now*6)),'#fff');
 for(const x of TX){const u=1-x.l/x.m;c.globalAlpha=cl(x.l/x.m*2.4);txt(x.s,VW/2,fy(x.y),x.sz*(u<.15?lerp(.5,1.15,u/.15):lerp(1.15,1,cl((u-.15)*6))),x.col);c.globalAlpha=1}}
const PIM=[];async function padPics(){for(const[i,r]of RT.entries()){const b=await createImageBitmap(BL[r.pad]),k=document.createElement('canvas');k.width=k.height=220;const s=576*.86;k.getContext('2d').drawImage(b,576*.505-s/2,1024*.492-s/2,s,s,0,0,220,220);b.close();PIM[i]=k}}
let lt=0;function frame(ms){requestAnimationFrame(frame);const dt=min(.05,max(.001,(ms-lt)/1000));lt=ms;if(ac&&ac.state==='suspended'&&S!=='title')return draw();now+=dt;
 if(S==='title'){const u=(now*7)%14;f=u<7?u:14-u;dirF=1}else if(S==='clip')clipStep();else if(S==='press'){const x=T()-LAT()-PT();f=lerp(71,81,cl((x+3*B)/(3*B+.12)));if(x>min(.24,.14+tries*.035)+.02)miss(false)}else if(S==='slot'){const u=((now-sT)*12)%12;f=191+(u<6?u:12-u)}else if(S==='trace')traceStep(dt);else if(S==='beat')beatStep();else if(S==='stage')stageStep();else if(S==='end'){f=456+((now-endT)*15)%22;if(f>478)f=478}
 seq();S==='trace'&&tr?fine(f,tr.sp||0):show(f);shake*=Math.exp(-dt*9);flash*=Math.exp(-dt*7);zoom*=Math.exp(-dt*6);if(shake<.3)shake=0;PD3.forEach(q=>q.a*=Math.exp(-dt*12));for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.vy+=420*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}for(let i=TX.length-1;i>=0;i--)if((TX[i].l-=dt)<=0)TX.splice(i,1);draw()}
/* ---------- 読みこみ ---------- */
const go=$('#go');async function load(){go.disabled=true;try{const ix=await(await fetch('assets/index.json?v=3')).json(),tot=ix.a.size+ix.b.size+ix.c.size+ix.m.size;let g=0;const cb=n=>{g+=n;go.textContent=`${t('準備中')} ${min(99,floor(g/tot*100))}%`};const a=pack('a',ix.a,cb);a.then(()=>{if(!lt)requestAnimationFrame(frame)}).catch(()=>{});await Promise.all([a,pack('b',ix.b,cb),pack('c',ix.c,cb),pack('m',ix.m,cb).catch(()=>{}),...SN.map(async n=>{const r=await fetch('assets/'+n);if(!r.ok)throw Error(n);RAW[n]=await r.arrayBuffer()})]);await padPics();go.textContent=t('スタート');go.disabled=false;go.onclick=begin}catch(e){console.error(e);go.textContent=t('読みこめませんでした。もう一度');go.disabled=false;go.onclick=load}}
let bg=false;async function begin(){if(bg)return;bg=true;try{audio();ac.resume();if(!SB.k)await Promise.all(SN.map(dec))}catch(e){console.error(e)}bg=false;start()}
$('#ag').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();start()};
fit();load();
window.__g={get s(){return S},get f(){return lastF},get want(){return curF},get score(){return score},get part(){return part},get tr(){return tr},NT:()=>NT,T,LAT,PT,M,drum,PD3:()=>PD3,get ac(){return ac},BM,dirAt,get hits(){return hits}};
