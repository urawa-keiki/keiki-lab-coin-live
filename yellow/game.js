'use strict';
/* 動画の黄の場面を、そのまま遊ぶ。番号 f は動画のコマ（1秒30コマ）。yellow/build.py が作る */
const $=q=>document.querySelector(q),{min,max,abs,floor,ceil,sin,cos,PI,random,hypot,round}=Math,TAU=PI*2;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+random()*(b-a);
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,JA=(new URLSearchParams(location.search).get('lang')||navigator.language||'ja').startsWith('ja');
const L=JA?{}:{'準備中':'Loading','スタート':'START','もう一回':'PLAY AGAIN','元の動画に いいね！':'LIKE THE VIDEO','YouTubeが ひらきます':'Opens YouTube','青のコイン編も 遊ぶ':'Play the BLUE coin too','光を ためています…':'Charging the light…','ぴったり！':'PERFECT!','いいね！':'GOOD!','はじかれた！':'BLOCKED!','ミス！':'MISS!','停電！':'BLACKOUT!','ここから もう一回':'RETRY FROM HERE','工場の電気が 落ちてしまった…':'The factory lost its power…','黄色く光ったら 下へはじけ！':'Flick down when it glows!','弦を下へ ひっぱって はなせ！':'Pull the string down, let go!','金色が せまくなった！':'The gold got narrower!','そっと 引け！':'Gently now!','動く金色を ねらえ！':'Hit the moving gold!','弦が 切れた！':'SNAPPED!','まだ弱い！':'TOO WEAK!','ひっぱりすぎ！':'TOO FAR!','よく聞いて おぼえて！':'Listen and remember!','おなじ順に ひけ！':'Your turn!','ちがう音！':'WRONG NOTE!','金色で 針をとめろ！':'Stop the needle on gold!','ズレた！':'MISSED IT!','アンプ 点灯！':'AMP ON!','タップ！ 長い光は おしつづけろ！':'Tap! Hold the long ones!','ドラムが きた！':'DRUMS ARE IN!','歌が きた！':'VOCALS ARE IN!','全開だ！':'FULL POWER!','ドラム':'DRUMS','歌':'VOCALS','全開':'MAX','とどめの 一発！':'ONE BIG HIT!','のびた！':'NICE HOLD!','点':'','読みこめませんでした。もう一度':'Could not load. Retry','最高の演奏！':'What a show!','いい演奏！':'Nice playing!','もう少し！':'Almost there!','投入':'Slot','楽器':'Gear','ギター':'Guitar'};
const t=s=>L[s]??s;
if(!JA){$('#de h1').textContent=t('停電！');$('#de p').textContent=t('工場の電気が 落ちてしまった…');$('#rv').textContent=t('ここから もう一回');document.documentElement.lang='en';document.title='Coin Factory LIVE: Yellow | KEIKI LAB';$('#ti h1').textContent='COIN FACTORY LIVE';$('#ti p').innerHTML='Take the yellow coin to its guitar solo.<br>Better with sound on.';$('#yt span').textContent=t('元の動画に いいね！');$('#yt small').textContent=t('YouTubeが ひらきます');$('#bl').textContent=t('青のコイン編も 遊ぶ')+' ▶';$('#ag').textContent=t('もう一回')}
/* ---------- 映像：コマを必要な分だけ先に開く ---------- */
const BL={},BM=new Map(),PD=new Set();let last=null,lastF=-1;
/* コマは番号順に並んでいて、届いた分から使える。HI=ここまで届いた、というコマ番号 */
let HI=-1,GOT=0;const SZ=[];
async function pack(n,ix){const r=await fetch('assets/'+n+'.bin?v=1');if(!r.ok)throw Error(r.status);let i=0;const base=GOT0;const put=(u,o)=>{while(i<ix.f.length&&ix.f[i][1]+ix.f[i][2]<=o){const[f,a,l]=ix.f[i++];if(!BL[f])BL[f]=new Blob([u.slice(a,a+l)],{type:'image/webp'});HI=max(HI,f)}GOT=max(GOT,base+o)};
 if(r.body&&r.body.getReader){const rd=r.body.getReader(),b=new Uint8Array(ix.size);let o=0;for(;;){const{done,value}=await rd.read();if(done)break;if(o+value.length>b.length)throw Error('size');b.set(value,o);o+=value.length;put(b,o)}if(o!==ix.size)throw Error('short')}else{const u=new Uint8Array(await r.arrayBuffer());if(u.length!==ix.size)throw Error('short');put(u,u.length)}GOT0=base+ix.size}
let GOT0=0;
const KEEP=new Set();
function need(f){if(!BL[f]||BM.has(f)||PD.has(f)||PD.size>7)return;PD.add(f);createImageBitmap(BL[f]).then(b=>{PD.delete(f);BM.set(f,b);if(BM.size>50)for(const k of BM.keys()){if(k===lastF||KEEP.has(k)||abs(k-curF)<9)continue;BM.get(k).close();BM.delete(k);if(BM.size<=40)break}}).catch(()=>PD.delete(f))}
let curF=0,dirF=1;
/* 光の場面だけは、あいだのコマも使う。ゆっくり動かすほど細かく */
function fine(f,sp){const st=sp>24?1:sp>11?.5:.25,q=round(f/st)*st;curF=q;need(q);for(let i=1;i<9;i++)need(q+i*st*dirF);need(q-st*dirF);let b=null,e=.8;for(const k of BM.keys()){const d=abs(k-f);if(d<e){e=d;b=k}}if(b!==null){last=BM.get(b);lastF=b}}
function show(f){f=round(f);curF=f;need(f);for(let i=1;i<11;i++)need(f+i*dirF);if(dirF>0)need(f-1);let g=f;if(!BM.has(f))for(let i=1;i<4;i++)if(BM.has(f-i*dirF)){g=f-i*dirF;break}
 if(BM.has(g)){last=BM.get(g);lastF=g}}
/* ---------- 音 ---------- */
const AC=window.AudioContext||window.webkitAudioContext;let ac=null,out=null,lp=null,fxo=null,mas=null,snd=true;const SB={};
function audio(){if(ac)return;ac=new AC({latencyHint:'interactive'});mas=ac.createGain();mas.gain.value=.8;out=ac.createGain();lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;fxo=ac.createGain();out.connect(lp);lp.connect(mas);fxo.connect(mas);const k=ac.createDynamicsCompressor();k.threshold.value=-5;k.knee.value=0;k.ratio.value=20;k.attack.value=.002;k.release.value=.1;mas.connect(k);k.connect(ac.destination)}
const PNN=[64,67,69,71],GTN=[63,64,66,67,69,71,74,76];
const RAW={},DN=new Set(),A='../../assets/',SN=[[A+'slot.mp3',A+'k.wav',A+'h.wav',A+'s.wav'],[A+'scan.mp3',A+'open.mp3','bs0.wav','bs1.wav','bs2.wav','bs3.wav',A+'l1.wav'],[...PNN.map(n=>`pn${n}.wav`),'pnch.wav',A+'l2.wav'],[...GTN.map(n=>`gt${n}.wav`),'gtch.wav',A+'l3.wav',A+'k2.wav',A+'s2.wav',A+'o.wav',A+'c.wav',A+'rise.mp3',A+'fin.mp3']];
const dec=n=>{const a=RAW[n];delete RAW[n];return new Promise((y,x)=>{const p=ac.decodeAudioData(a,y,x);p&&p.catch&&p.catch(x)}).then(b=>{SB[n.split('/').pop().split('.')[0]]=b}).catch(e=>console.error(n,e)).then(()=>DN.add(n))};
const nap=ms=>new Promise(r=>setTimeout(r,ms));
/* 途中で通信が切れても、間をあけて取り直す */
async function keep(fn){for(let i=0;;i++)try{return await fn()}catch(e){console.warn(e);await nap(min(6000,600*2**i))}}
async function grab(n){const r=await fetch('assets/'+n+'?v=7');if(!r.ok)throw Error(n);RAW[n]=await r.arrayBuffer();if(ac)await dec(n)}
/* その場面の分（k番目の束まで）がそろうまで待つ */
const PK=new Set();let wt=null;
const ready=k=>{for(let i=1;i<=k+1;i++)if(!PK.has('p'+i))return false;return !ac||SN.slice(0,k+1).flat().every(n=>DN.has(n))};
function when(k,fn){if(ready(k))return fn();wt={k,fn,g:GOT,need:['p1','p2','p3','p4'].slice(0,k+1).reduce((a,n)=>a+ixs[n].size,0)};S='wait'}
function waitStep(){if(ready(wt.k)){const w=wt;wt=null;guide(null);return w.fn()}wt.u=cl((GOT-wt.g)/max(1,wt.need-wt.g));guide('光を ためています…')}
function sp(n,at=0,g=1,r=1){if(!ac||!SB[n])return null;if(n.length<3&&n[0]!=='l')g*=.58;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SB[n];s.playbackRate.value=r;q.gain.value=g;s.connect(q);q.connect(out);s.start(at);return s}
function beep(f,at,d=.09,g=.16,ty='triangle'){if(!ac)return;at=at||ac.currentTime;const o=ac.createOscillator(),q=ac.createGain();o.type=ty;o.frequency.value=f;q.gain.setValueAtTime(g,at);q.gain.exponentialRampToValueAtTime(.001,at+d);o.connect(q);q.connect(out);o.start(at);o.stop(at+d+.02)}
const NOTE=[329.63,392,493.88,587.33,659.26,783.99,987.77,1174.66,1318.5].map(v=>v*10/9);/* 曲と同じ高さの音階 */
function bell(f,at,g=.2,d=.7){if(!ac)return;for(const[m,a,k]of[[1,1,1],[2.01,.4,.6],[3.98,.18,.3]]){const o=ac.createOscillator(),q=ac.createGain();o.frequency.value=f*m;q.gain.setValueAtTime(0,at);q.gain.linearRampToValueAtTime(g*a,at+.004);q.gain.exponentialRampToValueAtTime(.0008,at+d*k);o.connect(q);q.connect(fxo);o.start(at);o.stop(at+d*k+.02)}}
let NB=null;function hiss(at,d,f0,f1,g=.3,q=.8){if(!ac)return;if(!NB){NB=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=random()*2-1}const s=ac.createBufferSource(),b=ac.createBiquadFilter(),v=ac.createGain();s.buffer=NB;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,at);b.frequency.exponentialRampToValueAtTime(f1,at+d);v.gain.setValueAtTime(g,at);v.gain.exponentialRampToValueAtTime(.001,at+d);s.connect(b);b.connect(v);v.connect(fxo);s.start(at);s.stop(at+d+.02)}
function slide(f0,f1,at,d,g,ty='sine'){if(!ac)return;const o=ac.createOscillator(),q=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+d);q.gain.setValueAtTime(g,at);q.gain.exponentialRampToValueAtTime(.001,at+d);o.connect(q);q.connect(fxo);o.start(at);o.stop(at+d+.02)}
/* 成功＝きらっと上がる音。失敗＝ブッと下がる音。曲が一瞬こもる */
function yes(p){if(!ac)return;const n=T();(p?[4,5,6,8]:[4,6]).forEach((i,k)=>bell(NOTE[i],n+k*.055,p?.17:.14,p?.9:.5));if(p){hiss(n,.5,3000,11000,.12);slide(150,48,n,.4,.5)}}
function no(){if(!ac)return;const n=T();slide(185,92,n,.34,.2,'sawtooth');slide(196,97,n,.34,.16,'square');slide(120,36,n,.5,.5);hiss(n,.22,1800,300,.45);lp.frequency.cancelScheduledValues(n);lp.frequency.setValueAtTime(320,n);lp.frequency.setValueAtTime(320,n+.35);lp.frequency.exponentialRampToValueAtTime(20000,n+.9)}
let hum=null;function humOn(){if(!ac||hum)return;const o=ac.createOscillator(),o2=ac.createOscillator(),q=ac.createGain(),f=ac.createBiquadFilter();o.type='sawtooth';o2.type='sine';f.type='lowpass';f.frequency.value=700;q.gain.value=0;o.connect(f);o2.connect(f);f.connect(q);q.connect(out);o.start();o2.start();hum={o,o2,q,f}}
function humSet(p,v){if(!hum)return;const n=ac.currentTime,h=165*2**(p*1);hum.o.frequency.setTargetAtTime(h,n,.03);hum.o2.frequency.setTargetAtTime(h*2,n,.03);hum.f.frequency.setTargetAtTime(500+2600*p,n,.05);hum.q.gain.setTargetAtTime(v*.07,n,.05)}
function humOff(){if(!hum)return;const h=hum;hum=null;h.q.gain.setTargetAtTime(0,ac.currentTime,.04);h.o.stop(ac.currentTime+.3);h.o2.stop(ac.currentTime+.3)}
const T=()=>ac?ac.currentTime:performance.now()/1000,LAT=()=>ac?cl(ac.outputLatency||ac.baseLatency||0,0,.18):0;
/* 曲の進行。自分で鳴らした楽器が、そのまま伴奏に残っていく */
const B=.45,BAR=1.8;const M={on:false,t0:0,next:0,s0:0,stage:false};
let BS=[],lay=0,run=0;const NEED=[4,6,7],vol=[0,0,0];
function bandOn(s0,ph=0){bandOff();if(!ac)return;const at=max(T()+.03,s0);['l1','l2','l3'].forEach((n,i)=>{if(!SB[n])return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SB[n];s.loop=true;q.gain.value=vol[i];s.connect(q);q.connect(out);s.start(at,(ph*BAR+at-s0)%7.2);BS.push({s,q,i})})}
function bandOff(){for(const b of BS)try{b.s.stop()}catch(e){}BS=[]}
function band(a,b,d,k=.06){vol[0]=a;vol[1]=b;vol[2]=d;BS.forEach(x=>x.q.gain.setTargetAtTime(vol[x.i],T(),k))}
function groove(){M.on=true;M.stage=false;M.t0=T()+.1;M.next=M.t0}
const nextBeat=(k=1)=>M.t0+ceil((T()+.12-M.t0)/(B*k))*B*k;
function seq(){if(!M.on)return;const n=T();while(M.next<n+.14){const i=round((M.next-M.t0)/(B/4)),j=((i%16)+16)%16,at=max(n,M.next);
  if(M.stage){const bar=floor((M.next-M.s0+.01)/BAR);if(bar<END){if(lay>0&&bar>0){if([0,4,7,8,11,12].includes(j))sp(j===7||j===11?'k2':'k',at,[7,11].includes(j)?.5:.9);if(j===4||j===12)sp('s2',at,.85);if(j%2===0)sp(j%4===2?'o':'h',at,.5);else if([5,11,15].includes(j))sp('h',at,.2)}else if(j%4===0){sp('h',at,.6);if(j%8===0)sp('k',at,.7)}}}
  else{if(j%8===0)sp('k',at,.75);if(j%4===0)sp('h',at,.4)}
  M.next+=B/4}}
/* ---------- 画面 ---------- */
const cv=$('#cv'),c=cv.getContext('2d');let VW=1,VH=1,D=1,X0=0,Y0=0,SW=1,SH=1;
function fit(){VW=innerWidth;VH=innerHeight;D=min(devicePixelRatio||1,2);cv.width=round(VW*D);cv.height=round(VH*D);const s=min(VW/576,VH/1024),tall=VH/VW>16/9;const z=tall?min(VH/1024,VW/576*1.1):s;SW=576*z;SH=1024*z;X0=(VW-SW)/2;FX.size(VW,VH);Y0=tall?(VH-SH)*.42:(VH-SH)/2;pads()}
addEventListener('resize',fit);
const BX={k:1,x:0,y:0};/* 題の画面では動画が小さく浮かび、始めると画面いっぱいになる */
const fx=x=>X0+x*SW,fy=y=>Y0+y*SH;
const P=[],TX=[],BO=[];let shake=0,flash=0,fcol='#fff',zoom=0,heat=0,stop=0,cur=null;
/* 光の粒 */
const SPR={};function spr(h){if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];if(SPR[h])return SPR[h];const k=document.createElement('canvas');k.width=k.height=64;const x=k.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.16,h);g.addColorStop(.42,h+'55');g.addColorStop(1,h+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return SPR[h]=k}
const lum=(x,y,r,h,a=1)=>{c.globalCompositeOperation='lighter';c.globalAlpha=cl(a);c.drawImage(spr(h),x-r,y-r,r*2,r*2);c.globalAlpha=1;c.globalCompositeOperation='source-over'};
const boom=(x,y,n,col,v=260,a0=0,a1=TAU,g=420)=>{if(CALM)n=ceil(n/4);for(let i=0;i<n;i++){const a=rnd(a0,a1),q=rnd(.2,1)**1.5*v*1.5,l=rnd(.3,.95);P.push({x,y,vx:cos(a)*q,vy:sin(a)*q,l,m:l,r:rnd(1.4,3.6),g,col:Array.isArray(col)?col[i%col.length]:col})}if(P.length>240)P.splice(0,P.length-240)};
/* 稲妻 */
const zap=(x,y,X,Y,col='#39d8ff',l=.2,n=1)=>{for(let i=0;i<n;i++)BO.push({x,y,X,Y,col,l:l*rnd(.7,1.2),m:l,s:random()*99})};
function drawBolt(b){const d=hypot(b.X-b.x,b.Y-b.y),n=max(4,min(14,d/22|0)),px=-(b.Y-b.y)/d,py=(b.X-b.x)/d,k=floor(now*30)+b.s;c.beginPath();for(let i=0;i<=n;i++){const u=i/n,o=(i&&i<n)?((sin((k+i*7.3)*12.9898)*43758.5)%1)*min(26,d*.16):0;const x=lerp(b.x,b.X,u)+px*o,y=lerp(b.y,b.Y,u)+py*o;i?c.lineTo(x,y):c.moveTo(x,y)}c.globalAlpha=cl(b.l/b.m*1.5)*.35;c.strokeStyle=b.col;c.lineWidth=11;c.stroke();c.globalAlpha=cl(b.l/b.m*1.5)*.8;c.lineWidth=4.5;c.stroke();c.strokeStyle='#fff';c.lineWidth=1.8;c.stroke();c.globalAlpha=1}
/* 成功と失敗は、いつも同じ合図 */
const GOLD=['#ffd83d','#ffb02e','#5fdcff'],BLUE=['#39d0ff','#7fe8ff'];
function win(p,x,y,quiet){const E=FX.u;yes(p);say(p?'ぴったり！':'いいね！',p?'#ffe14d':'#7fe3ff',.2,p?56:46);E.ec=p?[1,.72,.15]:[.15,.7,1];E.edge=p?1.5:.9;E.rx=x/VW;E.rx=(x-X0)/SW;E.ry=(y-Y0)/SH;E.rays=p?2.4:1.3;E.chroma=CALM?0:p?.05:.025;E.exp=p?.45:.2;zoom=max(zoom,p?1:.6);if(!CALM){FX.wave(x,y,p?46:28,1000);if(p)setTimeout(()=>FX.wave(x,y,26,760),90)}boom(x,y,p?70:34,p?GOLD:BLUE,p?430:300);for(let i=0;i<(p?7:3);i++){const a=rnd(0,TAU),r=rnd(110,230);zap(x,y,x+cos(a)*r,y+sin(a)*r,p?'#ffc933':'#39d0ff',.26)}shake=max(shake,CALM?0:p?13:7);stop=p?.07:.035;buzz(p?[30,30,50]:25)}
let life=3,back=null,dead=0,lz=0;
function lose(s,x=VW/2,y=VH*.45){const E=FX.u;no();say(s,'#ff5a4a',.24,54);E.red=1;E.glitch=CALM?0:1;E.ec=[1,.08,.04];E.edge=1.8;E.chroma=CALM?0:.06;E.exp=-.25;shake=CALM?0:17;stop=.09;if(!CALM)FX.wave(x,y,34,800);boom(x,y,30,['#ff4a3a','#ff9a3d'],320);for(let i=0;i<4;i++)zap(x,y,x+rnd(-170,170),y+rnd(-170,170),'#ff4a3a',.3);buzz([60,40,90]);life--;lz=1;return life<=0}
function blackout(){dead=now;S='dead';guide(null);humOff();M.on=false;bandOff();NT=[];HL=null;if(ac)slide(420,30,T(),1.3,.3,'sawtooth');$('#de').classList.add('on')}
function revive(){$('#de').classList.remove('on');life=3;score=max(0,score-500);add(0);FX.u.dark=0;if(ac){hiss(T(),.6,200,6000,.3);bell(NOTE[0],T()+.25);bell(NOTE[4],T()+.35)}FX.u.exp=.8;back&&back()}
/* それぞれの遊びの最初の失敗は練習。電気は減らない */
let free=false;function slip(s,x,y){if(free){free=false;life++}if(lose(s,x,y)){blackout();return true}return false}
const say=(s,col='#fff',y=.3,sz=44,l=.95)=>{TX.length=0;TX.push({s:t(s),col,y,sz,l,m:l});$('#say').textContent=t(s)};
let hint=null;const guide=(s)=>{hint=s?{s:t(s),a:now}:null;if(s)$('#say').textContent=t(s)};
function txt(s,x,y,z,col,al='center',w=900,gw=null){c.font=`${w} ${z}px "Hiragino Maru Gothic ProN","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif`;c.textAlign=al;c.textBaseline='middle';const m=c.measureText(s).width;if(m>VW-24){z*=(VW-24)/m;c.font=c.font.replace(/[\d.]+px/,z+'px')}c.lineJoin='round';const A=c.globalAlpha;if(gw){c.globalAlpha=A*.28;c.strokeStyle=gw;c.lineWidth=z*.62;c.strokeText(s,x,y);c.globalAlpha=A}c.lineWidth=z*.24;c.strokeStyle='#04102aee';c.strokeText(s,x,y);const g=c.createLinearGradient(0,y-z*.5,0,y+z*.5);g.addColorStop(0,'#fff');g.addColorStop(.42,'#fff');g.addColorStop(1,col);c.fillStyle=g;c.fillText(s,x,y)}
const ring=(x,y,r,col,w,a=1)=>{c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,max(0,r),0,TAU);c.stroke();c.globalAlpha=1};
/* ---------- 遊び ---------- */
let now=0,S='title',sT=0,score=0,part={press:0,light:0,drum:0},f=0,tries=0,ptr={d:false,x:0,y:0,sx:0,sy:0};
let clip=null;/* 流すだけの場面 */
function play(a,b,then,rate=1){clip={a,b,then,t:now,rate};S='clip';dirF=1;f=a}
const add=n=>{score+=n;$('#pt').textContent=score.toLocaleString()};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
const YL=['#ffd83d','#ffb02e','#fff3b0'];
function start(){KEEP.clear();life=3;score=0;add(0);part={press:0,light:0,drum:0};heat=0;lay=0;run=0;bandOff();vol.fill(0);FX.u.dark=0;if(BX.k<.99){BX.go=now;hiss(T(),.7,300,7000,.35);slide(70,300,T(),.6,.25);FX.u.rays=2.5;FX.u.chroma=CALM?0:.08}M.on=false;M.stage=false;$('#ti').classList.remove('on');$('#re').classList.remove('on');$('#top').classList.add('on');guide(null);play(793,806,slotIn,.55);dive(.35,.5,.86)}
let DV=null;function dive(x,y,d){if(!CALM)DV={x,y,t:now,d}}
/* 1. 投入口：青より速い */
const GP=.95,GO=.32;let sk=0;function slotIn(){back=slotIn;S='slot';sT=T()+.15;sk=-1;free=true;guide('黄色く光ったら 下へはじけ！')}
const gate=()=>{const u=(((T()-LAT()-sT)%GP)+GP)%GP;return{open:u>GP-GO,u:cl((u-(GP-GO))/GO),r:u}};
function slotStep(){const u=(now*8)%4;f=207+(u<2?u:4-u);const g=gate(),k=floor((T()-LAT()-sT)/GP)*2+(g.open?1:0);if(k!==sk){sk=k;if(g.open){bell(NOTE[5],T(),.12,.4);FX.u.edge=.5;FX.u.ec=[1,.75,.1]}else beep(140,0,.07,.12,'square')}}
function slotGo(){const g=gate(),u=g.r-(GP-GO),x=fx(.5),y=fy(.52);if(!(g.open||u>-.06||g.r<.12)){slip('はじかれた！',x,y);return}const p=u>0&&u<.24;guide(null);add(p?700:400);part.press+=p?700:400;sp('slot',0,1);play(210,225,()=>{sp('scan',0,.8);flash=.4;fcol='#ffc933';play(510,541,()=>when(1,()=>{groove();run1(543,574,()=>play(575,585,bassIn))}));clip.ev={530:()=>{win(false,fx(.5),fy(.3))}}});dive(.5,.6,.5);clip.ev={214:()=>win(p,x,fy(.5))}}
/* 光が走る：止まらずに駆け抜ける */
function run1(a,b,then){humOn();play(a,b,()=>{humOff();then()},1.15);clip.run=1;clip.ev={[b-9]:()=>{sp('open',0,.7);FX.u.rays=2;FX.u.rx=FX.u.ry=.5;boom(fx(.5),fy(.48),36,YL,420);zoom=1;if(!CALM)FX.wave(fx(.5),fy(.48),30,900)}}}
/* 2. ベース：弦をひっぱって放す。lo-hi=金色の範囲（1で切れる） */
const PULL=[{y:.588,z:[.56,.78],g:.1,s:'弦を下へ ひっぱって はなせ！'},{y:.548,z:[.78,.9],g:.06,s:'金色が せまくなった！'},{y:.505,z:[.34,.45],g:.05,mv:.06,s:'そっと 引け！'},{y:.462,z:[.56,.67],g:.05,mv:.21,sp:3.1,s:'動く金色を ねらえ！'}],PX=()=>SH*.24;
let bi=0,bp=null,bv=0;
function bassIn(){back=()=>{if(!M.on)groove();bassIn()};S='bass';bi=0;free=true;bp=null;bv=0;f=585;guide(PULL[0].s);humOff()}
const bz=()=>{const q=PULL[bi],m=(q.mv||0)*sin(now*(q.sp||2.3));return[q.z[0]+m,q.z[1]+m]};
const bk=()=>bp?max(0,(ptr.y-bp.y)/bp.r):0;
function bassStep(dt){const e=now-bv;f=bv&&e<.36?578+e*26:585;if(bp){const k=bk(),Z=bz(),inz=k>=Z[0]&&k<=Z[1];humOn();humSet(k*1.3,.25+k*.8);shake=max(shake,CALM?0:k*k*4);FX.u.glow=max(FX.u.glow,.45+k*.7);if(inz&&!bp.in){bp.in=1;bell(NOTE[6],T(),.13,.3);buzz(8)}if(!inz)bp.in=0;if(k>1){bp=null;ptr.d=false;humOff();const x=fx(.5),y=fy(PULL[bi].y);for(let i=0;i<5;i++)zap(x,y,fx(rnd(.1,.9)),fy(rnd(.2,.9)),'#ff6a3a',.3);slip('弦が 切れた！',x,y)}}}
function bassUp(){if(!bp)return;const k=bk(),Z=bz(),q=PULL[bi],x=fx(.5),y=fy(q.y);bp=null;humOff();if(k<.1)return;const p=k>=Z[0]&&k<=Z[1];if(!p&&(k<Z[0]-q.g||k>Z[1]+q.g)){slip(k<Z[0]?'まだ弱い！':'ひっぱりすぎ！',x,y);return}
 sp('bs'+bi,0,1.1);bv=now;const s=(p?300:180)+bi*60;add(s);part.light+=s;win(p,x,y);for(let i=0;i<8;i++)boom(fx(lerp(.2,.8,i/7)),y,5,YL,300);bi++;if(bi<PULL.length)setTimeout(()=>{if(S==='bass'&&hint)guide(PULL[bi].s)},500);else{guide(null);S='hold';const s0=nextBeat(4);bandOn(s0);band(.75,0,0);later(.75,()=>when(2,()=>run1(597,628,()=>play(629,638,pianoIn))))}}
/* 少し間をおいて次へ */
let LT=null;function later(d,fn){LT={t:now+d,fn}}
function holdStep(){if(LT&&now>=LT.t){const g=LT.fn;LT=null;g()}}
/* 3. ピアノ：光った順番をおぼえて弾く。3回で、あの曲の出だしになる */
const TUNE=[[3,3,2,0],[0,2,1,3,2],[3,2,1,0,2,1]],KX=[.30,.44,.58,.72],KC=['#39d0ff','#39ffb0','#ffd83d','#ff6ab0'],KA=[0,0,0,0];let pr=0,pp=0,pm='show',pt=0,pn=-1;
function pianoIn(){back=()=>{if(!M.on){groove();bandOn(M.t0);band(.75,0,0)}pianoIn()};S='piano';pr=0;free=true;pShow()}
function pShow(){pm='show';pp=0;pn=-1;pt=max(nextBeat(2),T()+.35);guide('よく聞いて おぼえて！')}
function press(i,g=1){KA[i]=1;sp('pn'+PNN[i],0,1.1*g);const x=fx(KX[i]),y=fy(.5);boom(x,fy(.38),12,[KC[i],'#fff'],300,-PI,0);lum(x,y,60,KC[i],1);FX.u.edge=max(FX.u.edge,.35);FX.u.ec=[[.1,.75,1],[.1,1,.6],[1,.75,.1],[1,.3,.6]][i];zoom=max(zoom,.35);zap(x,fy(.72),x,fy(.42),KC[i],.18)}
function pianoStep(){const u=(now*3)%4;f=638+(u<2?u:4-u);const st=B*[.75,.75,.5][pr];if(pm==='show'){const k=floor((T()-pt)/st+.001);if(k!==pn&&k>=0){pn=k;if(k<TUNE[pr].length)press(TUNE[pr][k],.9);else{pm='play';pp=0;guide('おなじ順に ひけ！')}}}}
function keyAt(x){const w=min(VW,480)*.94;return cl(floor((x-(VW-w)/2)/w*4),0,3)}
function pianoHit(i){if(pm!=='play')return;press(i);buzz(12);if(TUNE[pr][pp]!==i){const x=fx(KX[i]);pm='wait';if(!slip('ちがう音！',x,fy(.5)))later2(.8,pShow);return}
 pp++;add(60);part.light+=60;if(pp<TUNE[pr].length)return;pm='wait';const s=250+pr*100;add(s);part.light+=s;win(true,fx(.5),fy(.48));pr++;if(pr<TUNE.length)later2(.8,pShow);else{guide(null);sp('pnch',T()+.12,1);S='hold';play(656,670,()=>when(3,()=>run1(671,696,()=>play(697,702,ampIn))),.7);band(.8,.85,0)}}
let L2T=null;function later2(d,fn){L2T={t:now+d,fn}}
/* 4. 真空管アンプ：ゆれる針を金色で止める。1回ごとに真空管が1本灯る */
const AM=[{v:2.3,w:.24},{v:3.1,w:.18},{v:4.1,w:.135}],AF=[702,705,706,709],TB=[.36,.505,.655];let ai=0,az=0,at0=0;
function ampIn(){back=()=>{if(!M.on){groove();bandOn(M.t0);band(.8,.85,0)}ampIn()};S='amp';ai=0;free=true;ampSet();guide('金色で 針をとめろ！')}
function ampSet(){az=[.35,-.45,.1][ai];at0=now}
const needle=()=>sin((now-at0)*AM[ai].v-PI/2);
function ampStep(){f=AF[ai]}
function ampHit(){if(now-at0<.35)return;const q=AM[ai],d=abs(needle()-az),x=fx(TB[ai]),y=fy(.33);if(d>q.w+.13){slip('ズレた！',fx(.5),fy(.5));at0=now-.36;return}const p=d<=q.w,s=(p?450:280)+ai*80;add(s);part.light+=s;win(p,x,y);bell(NOTE[4+ai*2],T(),.2,1);slide(80+ai*40,300+ai*160,T(),.35,.2,'sawtooth');for(let i=0;i<4;i++)zap(x,y,fx(rnd(.2,.8)),fy(rnd(.3,.65)),'#ffd83d',.3);ai++;if(ai<3)ampSet();else{f=709;guide(null);S='hold';later(.35,()=>{say('アンプ 点灯！','#ffe14d',.2,48,1.2);toStage()})}}
/* 黄が吊り台へ跳んで、ギターを持つ */
function toStage(){play(709,741,()=>stageIn());clip.ev={726:()=>{hiss(T(),.3,500,5000,.3);slide(200,800,T(),.25,.14)},733:()=>{flash=.5;fcol='#fff6d0';FX.u.rays=2.4;FX.u.rx=.35;FX.u.ry=.62;boom(fx(.38),fy(.64),60,YL,460);shake=CALM?0:12;if(!CALM)FX.wave(fx(.38),fy(.62),44,900);slide(150,40,T(),.4,.6)},740:()=>{sp('gtch',0,1.15);FX.u.edge=1.3;FX.u.ec=[1,.72,.1];zoom=1;for(let i=0;i<5;i++)zap(fx(.35),fy(.56),fx(.79),fy(.47),'#ffd83d',.35)}}}
/* 5. ギターソロ：曲のメロディを黄のギターで弾く。P=自分 a=自動 H=長押し */
const END=9,SOLO=['P0:71 a3:71 P5:69 a7:67 H10:64:5','P0:66 H5:69:4 a10:71 P12:74','H0:76:4 P6:71 H10:67:4','P0:69 P5:66 a8:63 P11:66 a13:71','P0:71 P3:71 a5:69 P7:67 H10:64:5','P0:66 P3:67 H5:69:4 P10:71 a12:74','H0:76:4 P6:71 H10:67:5','P0:69 P3:67 P5:66 P8:63 P11:66 P13:71'];
let NT=[],AU=[],combo=0,hits=0,mis=0,fever=false,fin=null,HL=null,padA=0,padE=0,lz3=0,stT=0,CAM=[793,14],cbar=-1;
const LN=['ドラム','歌','全開'],LC=['#39c6ff','#c46bff','#ff9a1c'],AP=1.15;
function stageIn(){back=()=>{groove();stageIn()};if(!M.on)groove();const n=T(),s0=nextBeat(4)+(nextBeat(4)-n<.5?BAR:0);M.stage=true;M.s0=s0;M.t0=s0;M.next=s0+ceil((max(M.next,n)-s0)/(B/4)-1e-6)*(B/4);NT=[];AU=[];SOLO.forEach((b,i)=>b.split(' ').forEach(q=>{const[a,m,l]=q.split(':'),at=s0+(i+1)*BAR+ +a.slice(1)*B/4;if(a[0]==='a')AU.push({t:at,m:+m});else NT.push({t:at,m:+m,len:a[0]==='H'?+l*B/4:0,j:0})}));NT.push({t:s0+END*BAR,m:76,len:0,j:0,fin:1});combo=0;hits=0;mis=0;fever=false;fin=null;HL=null;lay=0;run=0;cbar=-1;KEEP.clear();for(let k=768;k<770;k+=.25)KEEP.add(k);for(const k of[780,781,782,807,808,809,819,820,821])KEEP.add(k);S='stage';sp('rise',0,.7);band(.8,.75,0);bandOn(s0,3);guide('タップ！ 長い光は おしつづけろ！')}
const pad=()=>{const r=min(VW*.155,VH*.082);return{x:VW/2,y:min(VH-r-30,Y0+SH-r*.75),r}};
const gpos=()=>f>=780&&f<=792?[.70,.53]:f<760?[.27,.57]:[.3,.555];
function strum(){if(fin)return;const x=T()-LAT(),q=pad();padA=1;let b=null;for(const n of NT)if(!n.j&&abs(n.t-x)<(n.fin?.22:.15)&&(!b||abs(n.t-x)<abs(b.t-x)))b=n;if(!b){sp('gt64',0,.12,.5);return}if(b.fin)return finale(b,abs(b.t-x)<.075);
 if(HL)holdEnd(false);const p=abs(b.t-x)<.06,g=gpos(),X=fx(g[0]),Y=fy(g[1]);b.j=p?2:1;combo++;run++;hits+=p?1:.6;const s=(p?120:70)*(1+min(9,floor(combo/4))*.1)*(lay>2?1.5:1)|0;add(s);part.drum+=s;heat=min(1,heat+.05);voice(b);
 zap(q.x,q.y-q.r*.6,X,Y,p?'#ffd83d':'#7fe3ff',.2,p?2:1);boom(X,Y,p?28:13,YL,p?430:280);boom(q.x,q.y,p?14:7,YL,260,-PI,0);if(!CALM)FX.wave(X,Y,p?18:10,800);FX.u.rays=max(FX.u.rays,p?.5:.25);FX.u.rx=g[0];FX.u.ry=g[1];zoom=max(zoom,p?.7:.4);shake=max(shake,CALM?0:p?5:3);FX.u.ec=[1,.72,.12];FX.u.edge=max(FX.u.edge,p?.38:.2);buzz(12);if(combo%10===0&&life<3){life++;bell(NOTE[8],T(),.18,1);boom(VW/2+(life-2)*30,33+SA,22,GOLD,220)}
 TX.length=0;TX.push({s:t(p?'ぴったり！':'いいね！'),col:p?'#ffe14d':'#7fe3ff',y:.2,sz:p?38:30,l:.4,m:.4});
 if(lay<3&&run>=NEED[lay]){run=0;lz3=1;lay++;fever=lay===3;band(.8,.75,lay>1?.6:0);const k=LC[lay-1];FX.u.exp=max(FX.u.exp,.3);FX.u.edge=1.1;FX.u.ec=[[.1,.7,1],[.7,.3,1],[1,.55,.1]][lay-1];say(['ドラムが きた！','歌が きた！','全開だ！'][lay-1],k,.2,42,1.1);[0,2,4].forEach((z,i)=>bell(NOTE[min(8,lay+1+z)],T()+i*.05,.12,.7));boom(43,100+(lay-1)*36+SA,26,[k,'#fff'],300)}}
/* 押している間、音がのびる */
function voice(b){if(!ac)return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SB['gt'+b.m];q.gain.value=.95;s.connect(q);q.connect(out);s.start();if(b.len)HL={b,q,s,end:b.t+b.len,n:0};else q.gain.setTargetAtTime(0,T()+.3,.12)}
function holdEnd(ok){if(!HL)return;const h=HL;HL=null;if(ac)h.q.gain.setTargetAtTime(0,T(),.05);if(ok){const s=150*(lay>2?1.5:1)|0;add(s);part.drum+=s;const q=pad();boom(q.x,q.y,24,YL,380);bell(NOTE[7],T(),.1,.5);TX.length=0;TX.push({s:t('のびた！'),col:'#ffb02e',y:.2,sz:38,l:.45,m:.45})}}
function finale(b,p){b.j=p?2:1;hits+=1;const s=p?1500:1000;add(s);part.drum+=s;fin={t:T(),p,k:0};HL=null;bandOff();M.on=false;sp('fin',0,1.1);sp('gtch',0,1);sp('k',0,1.1);sp('c',0,.8);const X=fx(.3),Y=fy(.62);flash=.45;fcol='#fff';win(p,X,Y);TX.length=0;say(p?'ぴったり！':'いいね！','#ffe14d',.2,60,1.5);stop=.12;const q=pad();zap(q.x,q.y,X,Y,'#ffd83d',.5,3);for(let i=0;i<5;i++)zap(rnd(0,VW),0,X,Y,LC[i%3],.45)}
const CONF=['#ffd83d','#39c6ff','#c46bff','#ff5d8f','#39ffb0'];
function finStep(){const k=T()-fin.t;if(k<2.1){f=768+9.5*(k/2.1)**.85;FX.u.rays=max(FX.u.rays,.5);FX.u.rx=.35;FX.u.ry=.5;zoom=max(zoom,.2+k*.6)}else{f=k<2.2?760:761;if(!fin.k){fin.k=1;zoom=1.6;FX.u.edge=1.2;FX.u.ec=[1,.75,.15];bell(NOTE[8],T(),.16,1.4);bell(NOTE[6],T()+.09,.12,1.2);boom(fx(.45),fy(.4),50,GOLD,420)}zoom=max(zoom,.5+(k-2)*.7)}
 const n=floor(k*5);if(n!==fin.n&&k<3.2){fin.n=n;boom(rnd(.1,.9)*VW,rnd(.05,.4)*VH,18,CONF,330,0,TAU,260)}if(k>3.9)finish()}
/* 絵は拍にぴったり合わせて回す。小節ごとに見る場所を変え、ドラムが入れば青も映る */
function cam(u){const bar=floor(u/BAR);if(bar!==cbar){cbar=bar;CAM=bar%4===3?[780,13]:bar%2?[793,14]:[819,14]}if(lay>0&&lz3>.35&&lay===1)return 807+floor((((u/B)%1)+1)%1*11);return CAM[0]+floor((((u/B)%1)+1)%1*CAM[1])}
function stageStep(dt){dirF=1;if(fin)return finStep();const n0=T(),x=n0-LAT(),u=x-M.s0;f=u<BAR*.9?742+((u+BAR*4)*30)%16:cam(u);for(const k of KEEP)need(k);if(u>BAR-.3&&hint)guide(null);
 for(const a of AU)if(!a.d&&a.t<n0+.12){a.d=1;sp('gt'+a.m,max(n0,a.t),.4)}
 if(HL){const q=pad(),g=gpos();HL.n+=dt;padA=max(padA,.7);FX.u.rays=max(FX.u.rays,.45);FX.u.glow=max(FX.u.glow,.7);if(HL.n>.05){HL.n=0;zap(q.x,q.y-q.r*.5,fx(g[0]),fy(g[1]),'#ffb02e',.12);boom(q.x,q.y,3,YL,300,-PI,0);add(10);part.drum+=10}if(x>=HL.end)holdEnd(true)}
 if(u>END*BAR-1.1&&stT!==99){stT=99;say('とどめの 一発！','#ff9a3d',.25,min(48,VW*.115),.9)}
 for(const n of NT)if(!n.j&&x>n.t+(n.fin?.22:.15)){n.j=-1;combo=0;run=0;heat*=.5;padE=1;if(n.fin){M.on=false;bandOff();no();FX.u.red=.8;say('ミス！','#ff5a4a',.24,54);continue}mis++;fever=false;const q=pad();if(lay){lay--;band(.8,.75,lay>1?.6:0)}if(mis%4===0){if(lose('ミス！',q.x,q.y))return blackout()}else{FX.u.red=max(FX.u.red,.45);FX.u.glitch=max(FX.u.glitch,CALM?0:.35);slide(130,70,T(),.18,.22,'square')}}
 const b=floor(u/B);if(u>=0&&b!==stT&&stT!==99){stT=b;zoom=max(zoom,.2+heat*.35);FX.u.glow=max(FX.u.glow,.45+heat*.25)}
 if(u>END*BAR+1.9)finish()}
function finish(){if(S==='end')return;M.on=false;bandOff();S='end';const sc=score,st=(sc>5500?1:0)+(sc>8500?1:0)+(sc>11500?1:0);$('#top').classList.remove('on');$('#rk').textContent=t(st>2?'最高の演奏！':st>0?'いい演奏！':'もう少し！');$('#sc').textContent=sc.toLocaleString()+t('点');$('#dt').textContent=`${t('投入')} ${part.press}　${t('楽器')} ${part.light}　${t('ギター')} ${round(hits/NT.length*100)}%`;const is=[...document.querySelectorAll('#st i')];is.forEach(e=>e.classList.remove('y'));$('#re').classList.add('on');is.forEach((e,i)=>{if(i<st)setTimeout(()=>{e.classList.add('y');bell(NOTE[[4,6,8][i]],T(),.2,1);boom(VW/2+(i-1)*52,VH*.4,26,GOLD,300);FX.u.edge=1;FX.u.ec=[1,.7,.1]},250+i*260)});endT=now}
let endT=0;function pads(){}
/* ---------- 操作 ---------- */
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){ }if(ac&&ac.state!=='running')ac.resume();
 if(S==='piano'){if(e.clientY>fy(.6))pianoHit(keyAt(e.clientX));return}if(S==='amp')return ampHit();if(S==='stage'){ptr={d:true,id:e.pointerId,x:e.clientX,y:e.clientY,sx:0,sy:0};return strum()}
 if(ptr.d)return;ptr={d:true,id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};if(S==='bass'&&bi<PULL.length)bp={y:e.clientY,r:max(80,min(PX(),VH-14-e.clientY))}});
cv.addEventListener('pointermove',e=>{if(!ptr.d||e.pointerId!==ptr.id)return;ptr.x=e.clientX;ptr.y=e.clientY;if(S==='slot'&&e.clientY-ptr.sy>40){ptr.d=false;slotGo()}});
const up=e=>{if(e.pointerId!==ptr.id)return;ptr.d=false;if(S==='bass')bassUp();if(HL){const l=HL.end-(T()-LAT());holdEnd(l<.12)}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key;if(S==='slot'&&k==='ArrowDown')slotGo();else if(S==='piano'&&'1234'.includes(k))pianoHit(+k-1);else if(S==='amp'&&k===' ')ampHit();else if(S==='stage'&&k===' '){e.preventDefault();strum()}});
addEventListener('keyup',e=>{if(e.key===' '&&HL)holdEnd(HL.end-(T()-LAT())<.12)});
$('#mute').onclick=()=>{snd=!snd;if(mas)mas.gain.value=snd?.8:0;$('#mute').textContent=snd?'♪':'✕';$('#mute').setAttribute('aria-pressed',snd)};
document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else ac.resume()}});
/* ---------- 毎コマ ---------- */
function clipStep(){const g=clip,x=g.a+(now-g.t)*30*g.rate;f=min(x,g.b);if(g.run){const m=cl((x-g.a)/(g.b-g.a));humSet(m,.9);FX.u.glow=max(FX.u.glow,1.2);FX.u.chroma=max(FX.u.chroma,CALM?0:.014);if(!CALM&&x<g.b-9){const X=fx(.5),Y=fy(.5);for(let i=0;i<2;i++)P.push({x:X,y:Y,vx:rnd(-200,60),vy:rnd(-260,60),l:.4,m:.4,g:0,r:rnd(1.5,3.4),col:YL[i]})}}if(g.ev)for(const k in g.ev)if(x>=+k){const h=g.ev[k];delete g.ev[k];h()}if(x>=g.b+1&&clip===g&&S==='clip'){clip=null;g.then()}}
const PERF={n:0,s:0};
function draw(dt=.016){const E=FX.u;let bx=[X0,Y0,SW,SH];
 if(BX.k<.999||BX.go){let k=.66;if(BX.go){const u=cl((now-BX.go)/.75);k=lerp(.66,1,1-(1-u)**4);if(u>=1){BX.go=0;BX.k=1}}else k=BX.k;const cy=lerp(VH*.36,Y0+SH/2,cl((k-.66)/.34));bx=[VW/2-SW*k/2,cy-SH*k/2,SW*k,SH*k]}
 const q=shake>.3?shake:0;bx[0]+=q?rnd(-q,q)*.6:0;bx[1]+=q?rnd(-q,q)*.6:0;
 E.cx=E.cy=.5;E.punch=(CALM?0:.045*zoom);if(DV){const u=(now-DV.t)/DV.d;if(u>1)DV=null;else{E.punch+=u*u*1.5;E.cx=DV.x;E.cy=DV.y;E.rays=max(E.rays,u*2);E.rx=DV.x;E.ry=DV.y}}
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,VW,VH);if(!FX.draw(last,bx,now)&&last){c.fillStyle='#060a14';c.fillRect(0,0,VW,VH);c.drawImage(last,...bx);if(E.red>.05){c.fillStyle=`rgba(255,30,20,${E.red*.4})`;c.fillRect(0,0,VW,VH)}if(E.dark){c.fillStyle=`rgba(0,0,0,${E.dark})`;c.fillRect(0,0,VW,VH)}}
 if(BX.k<.999||BX.go){const a=BX.go?1-cl((now-BX.go)/.4):1;c.globalAlpha=a;c.strokeStyle='#fff0b8';c.lineWidth=3;c.beginPath();c.roundRect(bx[0]-3,bx[1]-3,bx[2]+6,bx[3]+6,18);c.stroke();c.globalAlpha=a*.35;c.strokeStyle='#ffb02e';c.lineWidth=12;c.stroke();c.globalAlpha=1}
 const L2=(x,y,r,col,w,a)=>{c.globalCompositeOperation='lighter';ring(x,y,r,col,w*3.2,a*.22);ring(x,y,r,col,w*1.5,a*.7);ring(x,y,r,'#fff',w*.5,a);c.globalCompositeOperation='source-over'};
 if(S==='wait'&&wt&&wt.u!==undefined){const x=fx(.5),y=fy(.5),R=SW*.16;c.lineCap='round';ring(x,y,R,'#04102a',14,.7);c.strokeStyle='#ffc933';c.lineWidth=8;c.beginPath();c.arc(x,y,R,-PI/2,-PI/2+TAU*max(.02,wt.u));c.stroke();const A=-PI/2+TAU*wt.u;lum(x+cos(A)*R,y+sin(A)*R,34,'#ffc933',1);lum(x,y,40+30*wt.u+6*sin(now*7),'#ffc933',.7)}
 if(S==='slot'){const g=gate(),x=fx(.5),y=fy(.515),w=SW*.145;if(!g.open){const v=cl(g.r/(GP-GO));ring(x,y,w*(1+1.5*(1-v)),'#ffc933',3+3*v,.2+.7*v)}if(g.open){const a=sin(cl(g.u)*PI)**.5;c.globalCompositeOperation='lighter';const q=c.createLinearGradient(0,y-SH*.34,0,y);q.addColorStop(0,'#ffb02e00');q.addColorStop(1,'#ffb02ecc');c.globalAlpha=a*.75;c.fillStyle=q;c.fillRect(x-w,y-SH*.34,w*2,SH*.34);c.globalCompositeOperation='source-over';lum(x,y,w*1.9,'#ffc933',a);for(let i=0;i<3;i++){const k=(now*2.4+i/3)%1,Y=y-SH*.22+k*SH*.24;c.globalAlpha=sin(k*PI)*a;c.strokeStyle='#fff';c.lineWidth=8;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-22,Y-11);c.lineTo(x,Y+9);c.lineTo(x+22,Y-11);c.stroke()}c.globalAlpha=1}
  else{for(let i=0;i<2;i++)drawBolt({x:x-w,y:y-4,X:x+w,Y:y-4,col:'#ff3a2a',l:1,m:1,s:i*31});lum(x,y,w*1.3,'#ff3a2a',.5)}}
 const chev=(x,y,a,col='#fff')=>{c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=7;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-19,y-9);c.lineTo(x,y+8);c.lineTo(x+19,y-9);c.stroke();c.globalAlpha=1};
 if(S==='bass'&&bi<PULL.length){const q=PULL[bi],Z=bz(),y=fy(q.y),xa=fx(.2),xb=fx(.81),k=bk(),px=PX(),inz=k>=Z[0]&&k<=Z[1],bx=x=>{c.beginPath();c.roundRect(fx(.24),y+x[0]*px,fx(.77)-fx(.24),(x[1]-x[0])*px,10)};
  c.fillStyle='#04102a99';bx([.03,1]);c.fill();c.fillStyle='#39d0ff44';bx([max(.05,Z[0]-q.g),min(.98,Z[1]+q.g)]);c.fill();{const w=.5+.5*sin(now*9),Y=y+(Z[0]+Z[1])/2*px;c.globalAlpha=.55+.2*w;lum(fx(.505),Y,SW*.34,'#ffb02e',.35+.25*w);c.globalAlpha=inz?1:.82;const g=c.createLinearGradient(0,y+Z[0]*px,0,y+Z[1]*px);g.addColorStop(0,'#fff0a0');g.addColorStop(.4,'#ffd32e');g.addColorStop(1,'#ff9d1c');c.fillStyle=g;bx(Z);c.fill();c.globalAlpha=1}c.strokeStyle='#fff3b0';c.lineWidth=2.5;bx(Z);c.stroke();c.fillStyle='#ff3a2a';c.globalAlpha=.8;c.fillRect(fx(.24),y+px-4,fx(.77)-fx(.24),5);c.globalAlpha=1;
  const e=now-bv,vib=!bp&&bv&&e<.5?sin(e*95)*18*(1-e*2):0,X=bp?cl(ptr.x,fx(.3),fx(.72)):fx(.5),Y=y+k*px+vib,col=k>.93?'#ff3a2a':inz?'#ffd83d':'#fff3b0';for(const[w,a,cc]of[[16,.25,col],[7,.8,col],[2.5,1,'#fff']]){c.globalAlpha=a;c.strokeStyle=cc;c.lineWidth=w;c.lineJoin='round';c.beginPath();c.moveTo(xa,y);if(bp){c.lineTo(X,Y)}else c.quadraticCurveTo(X,Y+vib,xb,y);c.lineTo(xb,y);c.stroke()}c.globalAlpha=1;lum(xa,y,22,col,1);lum(xb,y,22,col,1);if(bp)lum(X,Y,46+k*24,col,1);else for(let i=0;i<3;i++){const u=(now*1.3+i/3)%1;chev(fx(.5),y+12+u*px*lerp(Z[0],Z[1],.5),sin(u*PI)*.95)}}
 if(S==='piano'||KA.some(v=>v>.05)&&S==='clip'){KX.forEach((k,i)=>{const a=KA[i];if(a<.03)return;const x=fx(k),w=SW*.062;c.globalCompositeOperation='lighter';c.globalAlpha=a;c.fillStyle=KC[i];c.beginPath();c.roundRect(x-w/2,fy(.425),w,fy(.585)-fy(.425),5);c.fill();c.globalAlpha=1;c.globalCompositeOperation='source-over';lum(x,fy(.5),70,KC[i],a*.8);lum(x,fy(.37)-(1-a)*30,24,'#ffffff',a)})}
 if(S==='piano'){const W=min(VW,480)*.94,x0=(VW-W)/2,y0=fy(.7),h=min(SH*.225,VH-y0-12),on=pm==='play';for(let i=0;i<4;i++){const a=KA[i],w=W/4-8,x=x0+i*W/4+4,Y=y0+a*8;c.globalAlpha=on?1:.62;const g=c.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,a>.1?'#fff':'#e9f2ff');g.addColorStop(.72,a>.1?KC[i]:'#b9c8e2');g.addColorStop(1,KC[i]);c.fillStyle='#04102a';c.beginPath();c.roundRect(x-4,Y-4,w+8,h+8,14);c.fill();c.fillStyle=g;c.beginPath();c.roundRect(x,Y,w,h,11);c.fill();c.globalAlpha=1;if(a>.03){lum(x+w/2,Y+h*.5,w*1.3,KC[i],a);}c.strokeStyle=KC[i];c.lineWidth=3+a*4;c.globalAlpha=on?1:.6;c.beginPath();c.roundRect(x,Y,w,h,11);c.stroke();c.globalAlpha=1}
  const n=TUNE[min(2,pr)].length,k=pm==='play'?pp:pm==='show'?min(n,pn+1):n;for(let i=0;i<n;i++){const x=VW/2+(i-(n-1)/2)*30,y=fy(.665);lum(x,y,i<k?20:9,pm==='play'?'#39ffb0':'#ffd83d',i<k?1:.5)}}
 if(S==='amp'&&ai<3){const x=fx(.5),y=fy(.64),R=SW*.33,q=AM[ai],ag=v=>-PI/2+v*1.15,arc=(a,b,co,w,al)=>{c.globalAlpha=al;c.strokeStyle=co;c.lineWidth=w;c.lineCap='butt';c.beginPath();c.arc(x,y,R,ag(a),ag(b));c.stroke();c.globalAlpha=1};c.fillStyle='#04102aaa';c.beginPath();c.moveTo(x,y);c.arc(x,y,R+16,ag(-1.05),ag(1.05));c.fill();arc(-1,1,'#0a1c44',24,.95);arc(max(-1,az-q.w-.13),min(1,az+q.w+.13),'#39d0ff',16,.55);arc(az-q.w,az+q.w,'#ffd83d',24,.85+.15*sin(now*10));for(let i=-5;i<=5;i++){const a=ag(i/5);c.strokeStyle='#dfe9ff';c.globalAlpha=.6;c.lineWidth=2;c.beginPath();c.moveTo(x+cos(a)*(R-20),y+sin(a)*(R-20));c.lineTo(x+cos(a)*(R-30),y+sin(a)*(R-30));c.stroke()}c.globalAlpha=1;const n=needle(),a=ag(n),g=abs(n-az)<=q.w,k=g?'#ffd83d':'#ff6a4a',X=x+cos(a)*(R+8),Y=y+sin(a)*(R+8);for(const[w,al,cc]of[[14,.3,k],[6,.95,k],[2,1,'#fff']]){c.globalAlpha=al;c.strokeStyle=cc;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}c.globalAlpha=1;lum(X,Y,34,k,1);lum(x,y,30,'#ffc933',1);const u=.5+.5*sin(now*7);L2(fx(TB[ai]),fy(.33),SW*.055+u*6,'#ffd83d',3,.9)}
 if(S==='stage'){const x=T()-LAT(),en=cl((x-M.s0+1)*1.5),q=pad();if(heat>.05||fever){c.globalCompositeOperation='lighter';const n=fever?8:5;for(let i=0;i<n;i++){const A=PI/2+(i-(n-1)/2)*.13+(CALM?0:sin(now*1.9+i*1.3)*.2),l=VH*.5,X=VW*(i+.5)/n,g=c.createLinearGradient(X,0,X+cos(A)*l,sin(A)*l),k=['#ffc933','#2b8cff','#ff4fa0','#ffd83d'][i%4];g.addColorStop(0,k+'aa');g.addColorStop(1,k+'00');c.globalAlpha=(fever?.34:heat*.22)*(.6+.4*min(1,zoom));c.fillStyle=g;c.beginPath();c.moveTo(X-5,0);c.lineTo(X+5,0);c.lineTo(X+cos(A-.07)*l,sin(A-.07)*l);c.lineTo(X+cos(A+.07)*l,sin(A+.07)*l);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  if(!fin){/* 音の道：右上のギターの先から、手元の輪まで */
   const ax=min(VW-26,fx(.93)),ay=fy(.5),bxx=min(VW-20,fx(1.0)),by=q.y,at=u=>{const v=1-u;return[v*v*ax+2*v*u*bxx+u*u*q.x,v*v*ay+2*v*u*by+u*u*q.y]},path=(a,b)=>{c.beginPath();for(let i=0;i<=16;i++){const p=at(lerp(a,b,i/16));i?c.lineTo(...p):c.moveTo(...p)}};
   c.lineCap='round';for(const[w,al,k]of[[34,.42,'#04102a'],[22,.16,'#ffb02e'],[2.5,.8,'#ffe48a']]){c.globalAlpha=al*en;c.strokeStyle=k;c.lineWidth=w;path(0,1);c.stroke()}c.globalAlpha=1;
   c.fillStyle='#0b1226aa';c.beginPath();c.arc(q.x,q.y,q.r*.9,0,TAU);c.fill();
   for(let i=NT.length-1;i>=0;i--){const n=NT[i],hold=HL&&HL.b===n;if(!hold&&n.j)continue;const u=hold?1:1-(n.t-x)/AP,ue=n.len?1-(n.t+n.len-x)/AP:u;if((n.len?ue:u)>1.18||u<0)continue;const k=n.fin?'#ff5ad0':n.len?'#ff8a1c':'#ffd83d';if(n.len){const a=max(0,ue),b=min(1,u);if(b>a)for(const[w,al,cc]of[[36,.35,k],[24,.95,k],[8,.9,'#fff3b0']]){c.globalAlpha=al;c.strokeStyle=cc;c.lineWidth=w;path(a,b);c.stroke()}c.globalAlpha=1}if(hold)continue;const[X,Y]=at(min(1.05,u)),R=lerp(12,q.r*.62,cl(u)**1.5)*(n.fin?1.45:1);lum(X,Y,R*2,k,.8);c.fillStyle='#04102a';c.beginPath();c.arc(X,Y,R+3,0,TAU);c.fill();const o=c.createRadialGradient(X-R*.3,Y-R*.35,R*.1,X,Y,R);o.addColorStop(0,'#fff');o.addColorStop(.4,k);o.addColorStop(1,k);c.fillStyle=o;c.beginPath();c.arc(X,Y,R,0,TAU);c.fill()}
   const nx=NT.find(n=>!n.j),d=nx?nx.t-x:9;if(d>0&&d<.5)L2(q.x,q.y,q.r+d*130,nx.fin?'#ff5ad0':'#ffd83d',3,1-d*1.6);const k=padE>.1?'#ff3a2a':HL?'#ff8a1c':'#ffc933';if(padA>.02)lum(q.x,q.y,q.r*2.2,k,padA);L2(q.x,q.y,q.r*(1-.08*padA),k,5+4*padA,en*(.8+.2*padA))}
  if(!fin&&!hint)LN.forEach((nm,i)=>{const Y=100+i*36+SA,on=i<lay,pr=i===lay?cl(run/NEED[i]):0,k=LC[i],w=66;if(on)lum(12+w/2,Y,46+(i===lay-1?lz3*40:0),k,.35+.25*min(1,zoom));c.globalAlpha=en;c.fillStyle=on?k:'#0a1020cc';c.beginPath();c.roundRect(10,Y-13,w,26,13);c.fill();if(pr>0){c.save();c.clip();c.fillStyle=k+'88';c.fillRect(10,Y-13,w*pr,26);c.restore()}c.strokeStyle=k;c.globalAlpha=en*(on?1:.55);c.lineWidth=2;c.stroke();c.font='900 13px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=on?'#0a1020':'#dfe9ff';c.fillText(t(nm),10+w/2,Y+1);c.globalAlpha=1});
  if(combo>3&&!fin&&T()<M.s0+END*BAR-1.1)txt(combo+' COMBO',VW/2,max(70+SA,fy(.105)),(30+min(12,combo*.4)+zoom*4)*min(1,SH/760),fever?'#ff9a1c':'#ffe14d','center',900,fever?'#ff5a1c':'#ff9a1c')}
 c.globalCompositeOperation='lighter';for(const p of P){const a=cl(p.l/p.m*1.5);c.globalAlpha=a;c.strokeStyle=p.col;c.lineCap='round';c.lineWidth=p.r*.9;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);c.stroke();const r=p.r*3.6;c.drawImage(spr(p.col),p.x-r,p.y-r,r*2,r*2)}c.globalAlpha=1;for(const b of BO)drawBolt(b);c.globalCompositeOperation='source-over';
 if(flash>.02){c.globalAlpha=flash*(CALM?.25:.7);c.fillStyle=fcol;c.fillRect(0,0,VW,VH);c.globalAlpha=1}
 if(S!=='title'&&S!=='end')for(let i=0;i<3;i++){const x=VW/2+(i-1)*30,y=33+SA,on=i<life,p=i===life?lz:0;lum(x,y,on?24:12,on?'#ffd83d':'#ff3a2a',on?.75:.25+p);c.fillStyle=on?'#fff6c8':'#4a2430';c.beginPath();c.moveTo(x+3,y-12);c.lineTo(x-7,y+2);c.lineTo(x-1,y+2);c.lineTo(x-3,y+12);c.lineTo(x+7,y-3);c.lineTo(x+1,y-3);c.closePath();c.fill()}
 if(hint&&!TX.length)txt(hint.s,VW/2,S==='stage'?fy(.13):fy(.13),min(31,VW*.072)*(1+.04*sin(now*6)),'#ffe48a','center',900,'#ff8a18');
 for(const x of TX){const u=1-x.l/x.m;c.globalAlpha=cl(x.l/x.m*2.4);txt(x.s,VW/2,fy(x.y),x.sz*min(1,SH/760)*(S==='stage'&&!fin?min(1,VW/430):1)*(u<.12?lerp(1.9,1,u/.12):1+.05*sin(u*PI)),x.col,'center',900,x.col);c.globalAlpha=1}}
let SA=0;
let lt=0;function frame(ms){requestAnimationFrame(frame);const raw=(ms-lt)/1000,dt=min(.05,max(.001,raw));lt=ms;if(ac&&ac.state==='suspended'&&S!=='title')return draw();
 /* 遅い端末では、光の細かさを自動で下げる */
 if(raw<.2&&S!=='title'){PERF.n++;PERF.s+=raw;if(PERF.n>=75){if(PERF.s/PERF.n>.0235)FX.lower();PERF.n=PERF.s=0}}
 if(stop>0){stop-=raw;if(S==='clip'&&clip)clip.t+=dt;now+=dt;fade(dt);seq();return draw()}
 now+=dt;
 if(S==='title'){const u=(now*13)%26;f=793+(u<13?u:26-u);dirF=1}else if(S==='clip')clipStep();else if(S==='wait')waitStep();else if(S==='slot')slotStep();else if(S==='bass')bassStep(dt);else if(S==='piano')pianoStep();else if(S==='amp')ampStep();else if(S==='hold')holdStep();else if(S==='stage')stageStep(dt);else if(S==='end'){const z=((now-endT)*13)%26;f=793+(z<13?z:26-z)}
 if(L2T&&now>=L2T.t){const g=L2T.fn;L2T=null;if(S==='piano')g()}
 seq();if(S==='stage'&&fin&&f>=768&&f<778)fine(f,5);else show(f);
fade(dt);draw(dt)}
function fade(dt){const E=FX.u,k=(v,r)=>v*Math.exp(-dt*r);shake=k(shake,9);if(shake<.3)shake=0;flash=k(flash,9);zoom=k(zoom,6);lz=k(lz,2);lz3=k(lz3,2.5);E.rays=k(E.rays,4.5);E.chroma=k(E.chroma,7);E.red=k(E.red,3.6);if(E.red<.01)E.red=0;E.glitch=E.glitch>.03?k(E.glitch,5):0;E.edge=k(E.edge,3.4);E.exp=k(E.exp,6);E.glow=.45+(S==='stage'?heat*.08-.2:0)+k(E.glow-.45-(S==='stage'?heat*.08-.2:0),5);const D2=S==='dead'?.86:S==='end'?.25:S==='title'?.1:0;E.dark+=(D2-E.dark)*(1-Math.exp(-dt*(S==='dead'?3:8)));E.sat+=((S==='dead'?.15:1.08)-E.sat)*(1-Math.exp(-dt*5));FX.step(dt);
 padA=k(padA,11);padE=k(padE,5);for(let i=0;i<4;i++)KA[i]=k(KA[i],6);for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.vy+=(p.g??420)*dt;p.vx*=1-dt*1.2;p.x+=p.vx*dt;p.y+=p.vy*dt}for(let i=BO.length-1;i>=0;i--)if((BO[i].l-=dt)<=0)BO.splice(i,1);for(let i=TX.length-1;i>=0;i--)if((TX[i].l-=dt)<=0)TX.splice(i,1)}
/* ---------- 読みこみ ---------- */
const go=$('#go');let ixs=null;const get1=async n=>{await pack(n,ixs[n]);PK.add(n)};
async function load(){go.disabled=true;go.textContent=t('準備中');try{ixs=ixs||await(await fetch('assets/index.json?v=1')).json();if(!lt)requestAnimationFrame(frame);
  const tick=setInterval(()=>{if(PK.has('p1'))clearInterval(tick);else go.textContent=`${t('準備中')} ${min(99,floor(GOT/ixs.p1.size*100))}%`},80);
  try{await Promise.all([get1('p1'),...SN[0].map(n=>RAW[n]||grab(n))])}catch(e){clearInterval(tick);throw e}
  go.textContent=t('スタート');go.disabled=false;go.onclick=begin;rest()}catch(e){console.error(e);go.textContent=t('読みこめませんでした。もう一度');go.disabled=false;go.onclick=load}}
/* 残りは、遊んでいるあいだに順番に取ってくる */
async function rest(){for(const[i,p]of['p2','p3','p4'].entries()){await Promise.all(SN[i+1].map(n=>keep(()=>grab(n))));await keep(()=>get1(p))}}
let bg=false;async function begin(){if(bg)return;bg=true;try{audio();ac.resume();await Promise.all(Object.keys(RAW).map(dec))}catch(e){console.error(e)}bg=false;start()}
$('#ag').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();start()};
BX.k=.66;$('#rv').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();revive()};fit();SA=parseFloat(getComputedStyle($('#top')).paddingTop)-8||0;load();
window.__g={get s(){return S},get f(){return lastF},get want(){return curF},get score(){return score},get part(){return part},T,LAT,M,gate,NT:()=>NT,bz,PX,PULL,get bi(){return bi},bk,TUNE,get pm(){return pm},get pr(){return pr},get pp(){return pp},needle,AM,get ai(){return ai},get az(){return az},pad,get HL(){return HL},get life(){return life},get lay(){return lay},get hits(){return hits},get fin(){return fin},FX,DN,PK,fy,KX};
