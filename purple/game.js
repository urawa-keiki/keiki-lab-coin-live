'use strict';
/* 動画の紫の場面を、そのまま遊ぶ。番号 f は動画のコマ（1秒30コマ）。purple/build.py が作る */
const $=q=>document.querySelector(q),{min,max,abs,floor,ceil,sin,cos,PI,random,hypot,round}=Math,TAU=PI*2;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+random()*(b-a);
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,JA=(new URLSearchParams(location.search).get('lang')||navigator.language||'ja').startsWith('ja');
const L=JA?{}:{'準備中':'Loading','スタート':'START','もう一回':'PLAY AGAIN','元の動画に いいね！':'LIKE THE VIDEO','YouTubeが ひらきます':'Opens YouTube','青のコイン編も 遊ぶ':'Play the BLUE coin too','光を ためています…':'Charging the light…','ぴったり！':'PERFECT!','いいね！':'GOOD!','はじかれた！':'BLOCKED!','ミス！':'MISS!','停電！':'BLACKOUT!','ここから もう一回':'RETRY FROM HERE','工場の電気が 落ちてしまった…':'The factory lost its power…','紫に 光ったら 下へはじけ！':'Flick down on PURPLE!','ロボの リズムを よく聞いて！':'Listen to the robot!','おなじ リズムで タップ！':'Tap the same rhythm!','つぎは 玉が 消えるぞ！':'The dots will hide!','まずは 聞いて！':'Listen first!','きみの番！':'YOUR TURN!','ズレた！':'OFF BEAT!','ぬけた！':'MISSED A BEAT!','上下に なぞって 声をあわせろ！':'Slide up and down to match!','動く声を 追いかけろ！':'Follow the moving voice!','とびはねる声だ！':'Now it jumps around!','時間切れ！':'TIME UP!','くるくる回して マイクを おろせ！':'Spin circles, lower the mic!','もっと はやく！':'FASTER!','はやすぎ！':'TOO FAST!','その調子！':'KEEP GOING!','回しすぎ！':'OVERSPEED!','3・2・1で 上へ はじけ！':'Flick UP after 3, 2, 1!','はやい！':'TOO EARLY!','おそい！':'TOO LATE!','光の線を なぞって 歌え！':'Trace the line and SING!','ドラムが きた！':'DRUMS ARE IN!','ギターが きた！':'GUITAR IS IN!','コーラスが きた！':'CHOIR IS IN!','ドラム':'DRUMS','ギター':'GUITAR','コーラス':'CHOIR','ゆらせ！！':'SHAKE IT!!','上へ はじけ！':'FLICK UP!','3人 そろった！':'ALL TOGETHER!','まだ 終わらない！':'NOT OVER YET!','ふたりが たすけてくれた！':'YOUR FRIENDS HELPED!','そのまま！':'HOLD IT!','点':'','読みこめませんでした。もう一度':'Could not load. Retry','最高の歌声！':'What a voice!','いい歌声！':'Nice singing!','もう少し！':'Almost there!','投入':'Slot','しかけ':'Gear','歌':'Song'};
const t=s=>L[s]??s;
if(!JA){$('#de h1').textContent=t('停電！');$('#de p').textContent=t('工場の電気が 落ちてしまった…');$('#rv').textContent=t('ここから もう一回');document.documentElement.lang='en';document.title='Coin Factory LIVE: Purple | KEIKI LAB';$('#ti h1').textContent='COIN FACTORY LIVE';$('#yt span').textContent=t('元の動画に いいね！');$('#yt small').textContent=t('YouTubeが ひらきます');$('#bl').textContent=t('青のコイン編も 遊ぶ')+' ▶';$('#ag').textContent=t('もう一回')}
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
const RAW={},DN=new Set(),A='../../assets/',SN=[[A+'slot.mp3',A+'k.wav',A+'h.wav',A+'s.wav'],[A+'scan.mp3',A+'open.mp3','ro0.wav','ro1.wav','ro2.wav','ro3.wav'],['rob.wav','pur.wav','hmy.wav'],[A+'l1.wav',A+'l2.wav','kit1.wav',A+'rise.mp3'],['sing.wav',A+'k2.wav',A+'s2.wav',A+'o.wav',A+'c.wav',A+'fin.mp3']];
const dec=n=>{const a=RAW[n];delete RAW[n];return new Promise((y,x)=>{const p=ac.decodeAudioData(a,y,x);p&&p.catch&&p.catch(x)}).then(b=>{SB[n.split('/').pop().split('.')[0]]=b}).catch(e=>console.error(n,e)).then(()=>DN.add(n))};
const nap=ms=>new Promise(r=>setTimeout(r,ms));
/* 途中で通信が切れても、間をあけて取り直す */
async function keep(fn){for(let i=0;;i++)try{return await fn()}catch(e){console.warn(e);await nap(min(6000,600*2**i))}}
async function grab(n){const r=await fetch('assets/'+n+'?v=7');if(!r.ok)throw Error(n);RAW[n]=await r.arrayBuffer();if(ac)await dec(n)}
/* その場面の分（k番目の束まで）がそろうまで待つ */
const PK=new Set(),PN=['p1','p2','p3','p4','p5'];let wt=null;
const ready=k=>{for(let i=1;i<=k+1;i++)if(!PK.has('p'+i))return false;return !ac||SN.slice(0,k+1).flat().every(n=>DN.has(n))};
function when(k,fn){if(ready(k))return fn();wt={k,fn,g:GOT,need:PN.slice(0,k+1).reduce((a,n)=>a+ixs[n].size,0)};S='wait'}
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
/* 曲の進行 */
const B=.45,BAR=1.8;const M={on:false,t0:0,next:0,s0:0,stage:false};
let BS=[],lay=0,run=0;const NEED=[4,6,7],BN=['l1','l2','hmy','kit1'],vol=[0,0,0,0];
function bandOn(s0,ph=0,rate=1){bandOff();if(!ac)return;const at=max(T()+.03,s0);BN.forEach((n,i)=>{if(!SB[n])return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SB[n];s.loop=true;s.playbackRate.value=rate;q.gain.value=vol[i];s.connect(q);q.connect(out);s.start(at,(ph*BAR+at-s0)%(i===3?BAR:4*BAR));BS.push({s,q,i})})}
function bandOff(){for(const b of BS)try{b.s.stop()}catch(e){}BS=[]}
function band(a,b,d,e=0,k=.06){vol[0]=a;vol[1]=b;vol[2]=d;vol[3]=e;BS.forEach(x=>x.q.gain.setTargetAtTime(vol[x.i],T(),k))}
function groove(){M.on=true;M.stage=false;M.t0=T()+.1;M.next=M.t0}
const nextBar=d=>M.t0+ceil((T()+d-M.t0)/BAR)*BAR;
/* 指を鳴らす音。ひとりで歌う間の、2拍目と4拍目 */
const snap=(at,g)=>{hiss(at,.05,3200,1500,.5*g,2.2);hiss(at+.004,.09,1900,1100,.22*g,4)};
function seq(){if(!M.on)return;const n=T();while(M.next<n+.14){const i=round((M.next-M.t0)/(B/4)),j=((i%16)+16)%16,at=max(n,M.next);
  if(M.stage){const bar=floor((M.next-M.s0+.01)/BAR);if(bar<END){if(lay>0&&bar>0){if([0,4,7,8,11,12].includes(j))sp(j===7||j===11?'k2':'k',at,[7,11].includes(j)?.5:.9);if(j===4||j===12)sp('s2',at,.8);if(j%2===0)sp(j%4===2?'o':'h',at,.45);else if([5,11,15].includes(j))sp('h',at,.2);if(bar===END-1&&j>=8)sp('s',at,.2+(j-8)*.07)}else if(bar>=0){if(j===4||j===12)snap(at,.9);if(j%8===0)sp('k',at,.45)}}}
  else{if(j%8===0)sp('k',at,.75);if(j%4===0)sp('h',at,.4)}
  M.next+=B/4}}
/* 声の通り道。広い会場のひびきをつける */
let VB=null;function vbus(){if(VB)return VB;VB=ac.createGain();VB.connect(out);const n=ac.sampleRate*1.2|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const a=b.getChannelData(k);for(let i=0;i<n;i++)a[i]=(random()*2-1)*Math.exp(-i/n*6)*min(1,i/900)}const r=ac.createConvolver(),g=ac.createGain();r.buffer=b;g.gain.value=.32;VB.connect(r);r.connect(g);g.connect(out);return VB}
/* のばす声：a=ロボ b=自分（紫）。高さは指で変わる */
let VX=null;function voxOn(){voxOff();if(!ac||!SB.rob||!SB.pur)return;const mk=n=>{const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SB[n];s.loop=true;q.gain.value=0;s.connect(q);q.connect(vbus());s.start();return{s,q}};VX={a:mk('rob'),b:mk('pur')}}
function voxSet(k,m,g){if(!VX)return;const v=VX[k],n=T();v.s.playbackRate.setTargetAtTime(2**((m-67)/12),n,.018);v.q.gain.setTargetAtTime(g,n,.03)}
function voxOff(){if(!VX)return;const v=VX;VX=null;for(const k of['a','b']){v[k].q.gain.setTargetAtTime(0,T(),.07);v[k].s.stop(T()+.5)}}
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
let ease=0,ds='',sc0=0;/* 歌で停電した回数だけ、次の判定が甘くなる。点は歌う前にもどす */
function blackout(){ds=S;if(S==='stage')ease=min(3,ease+1);dead=now;S='dead';guide(null);humOff();voxOff();hush();M.on=false;bandOff();NT=[];ec=tn=ck=null;ptr.d=false;if(ac)slide(420,30,T(),1.3,.3,'sawtooth');$('#de').classList.add('on')}
function revive(){$('#de').classList.remove('on');life=3;if(ds==='stage'){score=sc0;part.drum=0}score=max(0,score-500);add(0);FX.u.dark=0;if(ac){hiss(T(),.6,200,6000,.3);bell(NOTE[0],T()+.25);bell(NOTE[4],T()+.35)}FX.u.exp=.8;back&&back()}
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
const SG=[[0,0,2.23,71,0.0,0.3427],[0,3,1.84,71,0.3427,0.2988],[0,5,1.78,69,0.6415,0.2921],[0,7,2.46,67,0.9336,0.3686],[0,10,3.51,64,1.3022,0.4867],[1,0,2.25,66,1.7889,0.345],[1,3,1.84,67,2.1339,0.2988],[1,5,3.84,69,2.4327,0.5238],[1,10,1.94,71,2.9565,0.3101],[1,12,3.24,74,3.2666,0.4563],[2,0,3.18,76,3.723,0.4496],[2,4,1.88,74,4.1725,0.3033],[2,6,2.84,71,4.4759,0.4113],[2,10,3.2,67,4.8872,0.4518],[3,0,2.44,69,5.339,0.3663],[3,3,1.86,67,5.7054,0.3011],[3,5,2.46,66,6.0065,0.3686],[3,8,2.24,63,6.375,0.3438],[3,11,1.79,66,6.7189,0.2932],[3,13,2.07,71,7.0121,0.3247],[9,0,0,71,7.3368,1.8918],[9,0,0,74,9.2286,1.8918]];
const VL=['#ff5af0','#c46bff','#ffd8ff'],CY=['#39e0ff','#bff6ff'];
function start(){KEEP.clear();life=3;score=0;add(0);part={press:0,light:0,drum:0};heat=0;lay=0;run=0;bandOff();voxOff();vol.fill(0);ec=tn=ck=null;fin=null;LT=L2T=null;EYt=0;ease=0;FX.u.dark=0;if(BX.k<.99){BX.go=now;hiss(T(),.7,300,7000,.35);slide(70,300,T(),.6,.25);FX.u.rays=2.5;FX.u.chroma=CALM?0:.08}M.on=false;M.stage=false;$('#ti').classList.remove('on');$('#re').classList.remove('on');$('#top').classList.add('on');guide(null);play(1149,1160,slotIn,.55);clip.nx=[222,223,224,221];dive(.6,.52,.76)}
let DV=null;function dive(x,y,d){if(!CALM)DV={x,y,t:now,d}}
/* 少し間をおいて次へ。later2 は、同じ場面のままの時だけ動く */
let LT=null,L2T=null;function later(d,fn){LT={t:now+d,fn}}
function later2(d,fn){L2T={t:now+d,fn,s:S}}
function holdStep(){if(LT&&now>=LT.t){const g=LT.fn;LT=null;g()}}
/* 1. 投入口：青→黄→紫→黄…と流れる光が、紫に来た時だけ開く */
const ST=.36,GP=ST*4,SX=[.17,.5,.835],SC=['#2bb8ff','#ffc933','#e05aff'];let sk=-1;
function slotIn(){back=slotIn;S='slot';KEEP.clear();for(let k=221;k<225;k++)KEEP.add(k);sT=T()+.2;sk=-1;free=true;guide('紫に 光ったら 下へはじけ！')}
const gate=()=>{const u=(((T()-LAT()-sT)%GP)+GP)%GP,k=min(3,floor(u/ST));return{i:[0,1,2,1][k],open:k===2,u:(u-k*ST)/ST,d:u-2*ST}};
function slotStep(){const u=(now*9)%6;f=221+(u<3?u:6-u);const g=gate(),k=floor((T()-LAT()-sT)/ST);if(k!==sk){sk=k;if(k>=0){bell(NOTE[[0,2,4][g.i]],T(),g.open?.2:.09,g.open?.55:.22);if(g.open){FX.u.edge=.65;FX.u.ec=[.8,.2,1];zoom=max(zoom,.35)}}}}
function slotGo(){const g=gate(),x=fx(.835),y=fy(.47);if(g.d<-.08||g.d>ST+.11){slip('はじかれた！',x,y);return}const p=g.d>=-.01&&g.d<ST*.72,s=p?700:400;guide(null);add(s);part.press+=s;sp('slot',0,1);
 play(224,238,()=>when(1,()=>{sp('scan',0,.8);flash=.4;fcol='#ff5af0';play(838,851,()=>{groove();run1(852,897,888,echoIn,[913,914])},1.2);clip.ev={846:()=>{FX.u.edge=1.2;FX.u.ec=[.9,.2,1];zoom=1;boom(fx(.5),fy(.46),44,VL,420);if(!CALM)FX.wave(fx(.5),fy(.46),34,900);bell(NOTE[5],T(),.14,.8);bell(NOTE[7],T()+.07,.12,.9)}}}));dive(.835,.6,.5);clip.nx=[838,839,840,841];clip.ev={229:()=>win(p,x,fy(.46))}}
/* 光が走る：止まらずに駆け抜ける。e=光が届くコマ */
function run1(a,b,e,then,nx){humOn();play(a,b,()=>{humOff();then()},1.15);clip.run=1;clip.nx=nx;clip.e=e;clip.ev={[e]:()=>{sp('open',0,.7);FX.u.rays=2;FX.u.rx=FX.u.ry=.5;boom(fx(.5),fy(.48),36,VL,420);zoom=1;if(!CALM)FX.wave(fx(.5),fy(.48),30,900)}}}
/* 2. 歌うロボ：聞いたリズムを、そのままタップで返す。p=16分の位置 n=声の高さ。3回目は、あの曲の出だし */
const EC=[{p:[0,4,6,8],n:[0,1,2,3]},{p:[0,3,6,8,12],n:[0,1,3,2,1]},{p:[0,3,5,7,10],n:[3,3,2,1,0],hid:1}];
let ec=null,er=0,rv=-9;const RS=[915,916,917,918,919,920,920,920,911,912];
function echoIn(){back=()=>{if(!M.on)groove();echoIn()};S='echo';er=0;free=true;rv=-9;KEEP.clear();for(let k=911;k<=920;k++)KEEP.add(k);call1(.35)}
function call1(d){const q=EC[er],t0=nextBar(d);ec={t:t0,r:t0+BAR,b:q.p.map((p,i)=>({o:p*B/4,n:q.n[i],j:0,c:0})),hid:q.hid};for(const b of ec.b)sp('ro'+b.n,t0+b.o,1.15);guide(q.hid?'つぎは 玉が 消えるぞ！':'ロボの リズムを よく聞いて！')}
const bead=(o,r)=>{const a=-PI/2+TAU*o/BAR;return[fx(.5)+cos(a)*r,fy(.497)+sin(a)*r]},RR=()=>min(SW*.42,VW*.43);
function echoStep(){for(const k of KEEP)need(k);const i=floor((now-rv)*30);f=i<RS.length?RS[i]:913+floor(now*1.6)%2;const q=ec,x=T()-LAT();if(!q||q.done)return;
 for(const b of q.b)if(!b.c&&x>=q.t+b.o){b.c=1;rv=now;const[X,Y]=bead(b.o,RR());boom(X,Y,12,CY,240);if(!CALM)FX.wave(fx(.5),fy(.5),14,700);FX.u.edge=max(FX.u.edge,.4);FX.u.ec=[.1,.8,1];zoom=max(zoom,.35)}
 if(!q.go&&x>q.r-B*.9){q.go=1;say('きみの番！','#ffd83d',.2,50,.8);guide('おなじ リズムで タップ！');bell(NOTE[4],T(),.12,.3);FX.u.edge=.9;FX.u.ec=[1,.72,.15]}
 for(const b of q.b)if(!b.j&&x>q.r+b.o+EW){b.j=-1;return echoErr('ぬけた！')}}
const EW=.17;function echoNG(s){ec.done=1;if(!slip(s,fx(.5),fy(.5)))later2(.9,()=>call1(.2))}
function echoErr(s){const q=ec;q.bad=(q.bad||0)+1;if(q.bad>1)return echoNG(s);say(s,'#ff9a5a',.2,40,.5);FX.u.red=max(FX.u.red,.35);shake=max(shake,CALM?0:6);if(ac)slide(130,70,T(),.18,.2,'square');if(q.b.every(n=>n.j))echoEnd()}
function echoHit(){const q=ec,x=T()-LAT();padA=1;if(!q||q.done)return;if(x<q.r-.2){if(x>q.t-.2&&x<q.r-B)say('まずは 聞いて！','#7fe3ff',.2,34,.5);return}
 let b=q.b.find(n=>!n.j&&abs(q.r+n.o-x)<=EW);if(!b){for(const n of q.b)if(!b||abs(q.r+n.o-x)<abs(q.r+b.o-x))b=n;const z=abs(q.r+b.o-x);if(z<.34){if(b.j<0)return;if(!b.j){b.j=-1;return echoErr('ズレた！')}}return echoErr('ズレた！')}const d=abs(q.r+b.o-x);
 b.j=d<.07?2:1;rv=now;sp('ro'+b.n,0,1.2);sp('k',0,.6);const p=b.j===2,s=p?90:60,[X,Y]=bead(b.o,RR());add(s);part.light+=s;boom(X,Y,p?26:14,p?GOLD:BLUE,p?380:260);zap(fx(.5),fy(.54),X,Y,p?'#ffd83d':'#39e0ff',.22,p?2:1);if(!CALM)FX.wave(fx(.5),fy(.5),p?26:16,900);FX.u.edge=max(FX.u.edge,.5);FX.u.ec=p?[1,.72,.15]:[.1,.7,1];zoom=max(zoom,.55);shake=max(shake,CALM?0:4);buzz(12);
 if(q.b.every(n=>n.j))echoEnd()}
function echoEnd(){const q=ec;{q.done=1;const g=!q.bad&&q.b.filter(n=>n.j===2).length>=q.b.length*.6,s=(g?300:180)+er*80;add(s);part.light+=s;win(g,fx(.5),fy(.5));er++;guide(null);if(er<EC.length)later2(er>1?.8:.3,()=>call1(er>1?.2:.05));else{S='hold';band(0,0,.6);bandOn(nextBar(.1));later(.95,()=>when(2,()=>run1(921,954,944,tuneIn,[967,968,957])))}}}
/* 3. 声あわせ：指の上下で、自分の声の高さが変わる。h=あわせる秒数 z=許す幅 l=制限時間 */
const HT=1.05,HOP=[.25,.6875,.4375,.875,.5625,.3125],TU=[{s:'上下に なぞって 声をあわせろ！',h:1,z:.068,l:9,g:()=>.6875},{s:'動く声を 追いかけろ！',h:1.55,z:.068,l:10,g:n=>.52+.3*sin(n*1.6+.4)},{s:'とびはねる声だ！',h:1.5,z:.068,l:11,g:n=>{const i=floor(n/HT),u=cl((n/HT-i)*8);return lerp(HOP[(i+5)%6],HOP[i%6],i?u:1)}}];
let tn=null;const ty=v=>fy(lerp(.77,.23,v));
function tuneIn(){back=()=>{if(!M.on){groove();vol[2]=.6;bandOn(M.t0)}tuneIn()};S='tune';free=true;KEEP.clear();for(let k=957;k<=968;k++)KEEP.add(k);tn={r:0,c:.3,g:0,t:now,b:null,tg:.6875,on:false,mo:0,wt:.25};band(0,0,.35);voxOn();guide(TU[0].s)}
function tuneSet(r){tn.r=r;tn.g=0;tn.t=now;tn.wt=.6;guide(TU[r].s)}
const grab1=y=>{const q=tn;q.b={y,c:q.c}},drag1=y=>{const q=tn;if(!q||!q.b)return;q.c=q.b.c-(y-q.b.y)/(SH*.54);if(q.c<0||q.c>1){q.c=cl(q.c);q.b={y,c:q.c}}};
function tuneStep(dt){for(const k of KEEP)need(k);const q=tn,U=TU[q.r];if(q.wt>0){q.wt-=dt;q.t=now}const n=now-q.t;if(q.kb)q.c=cl(q.c+q.kb*dt*.75);q.tg=U.g(n);const d=abs(q.c-q.tg),hot=q.b||q.kb!==undefined,on=hot&&d<U.z&&!(q.wt>0);
 q.mo+=((on?1:0)-q.mo)*(1-Math.exp(-dt*14));const w=(now*16)%14;f=q.mo>.5?957+(w<7?w:14-w):967+floor(now*1.6)%2;
 voxSet('a',lerp(60,76,q.tg),q.wt>0?.05:.42);voxSet('b',lerp(60,76,on?lerp(q.c,q.tg,.7):q.c),hot?on?.85:.5:0);
 if(on){if(!q.on){bell(NOTE[6],T(),.1,.3);buzz(8)}q.g+=dt/U.h;FX.u.glow=max(FX.u.glow,.7+q.g*.7);FX.u.rays=max(FX.u.rays,.4+q.g*.8);FX.u.rx=.5;FX.u.ry=.5;FX.u.edge=max(FX.u.edge,.3+q.g*.4);FX.u.ec=[1,.7,.15];zoom=max(zoom,.2+q.g*.5);if(!CALM&&random()<.5)P.push({x:rnd(.1,.9)*VW,y:ty(q.tg),vx:rnd(-60,60),vy:rnd(-160,160),l:.5,m:.5,g:0,r:rnd(1.5,3.2),col:'#ffd83d'})}else q.g=max(0,q.g-dt*(q.r>1?.1:.2));q.on=on;
 if(q.g>=1){const p=n<U.h+[1.6,2.2,3][q.r],s=(p?450:280)+q.r*90;add(s);part.light+=s;win(p,fx(.5),fy(.5));[0,2,4].forEach((k,i)=>bell(NOTE[k+q.r],T()+.05*i,.12,1));if(q.r<2)tuneSet(q.r+1);else{guide(null);voxOff();S='hold';tn=null;band(.55,0,.7);later(.95,()=>when(3,()=>run1(975,999,996,crankIn)))}return}
 if(n>U.l&&!slip('時間切れ！',fx(.5),fy(.5)))tuneSet(q.r)}
/* 4. マイク：回す速さが、そのまま曲の速さになる。ちょうどよければ映像が進み、マイクがおりてくる */
const W0=1/(2*B),CY0=.6;let ck=null;
function crankIn(){back=crankIn;S='crank';free=true;KEEP.clear();M.on=false;band(.8,.7,.6,.55);bandOn(T()+.05,0,.001);ck={p:0,w:0,v:0,A:-PI/2,hd:null,on:false,s:0,h:0,st:0,ph:0,t:now,r:0,z:[.7,1.4],bt:0};guide('くるくる回して マイクを おろせ！')}
const wrap=a=>a>PI?a-TAU:a<-PI?a+TAU:a;
function grab3(x,y){const q=ck;q.px=x;q.py=y;q.hd=null;q.on=true;q.key=0}
function turn(x,y){const q=ck,dx=x-q.px,dy=y-q.py;if(hypot(dx,dy)<7)return;const h=Math.atan2(dy,dx);if(q.hd!==null){const d=wrap(h-q.hd);if(abs(d)<2.3)q.s+=d}q.hd=h;q.px=x;q.py=y}
function crankStep(dt){const q=ck,v=q.s/TAU/dt;q.s=0;if(q.key)q.v=min(2.4,abs(q.v)+dt*.9);else q.v+=(v-q.v)*(1-Math.exp(-dt*3.8));if(q.st>0){q.st-=dt;q.v*=Math.exp(-dt*9)}q.w=abs(q.v);if(q.w>.05)q.dir=q.v<0?-1:1;const tA=q.key||q.w>.05&&q.hd===null?q.A+q.v*TAU*dt:q.hd!==null&&q.w>.05?q.hd-(q.dir||1)*PI/2:-PI/2+now*W0*TAU;q.A=q.key?tA:q.A+wrap(((tA-q.A)%TAU+TAU+PI)%TAU-PI)*(1-Math.exp(-dt*20));
 const r=q.r=q.w/W0,Z=q.z=q.p<.5?[.7,1.4]:[.78,1.3],inz=r>=Z[0]&&r<=Z[1];q.ph+=q.w*(q.dir||1)*dt*TAU;
 const R=cl(r,.001,2.2),n=T();for(const b of BS){b.s.playbackRate.setTargetAtTime(R,n,.04);b.q.gain.setTargetAtTime(vol[b.i]*cl(r*2.2-.15),n,.05)}
 if(inz){if(!q.in){bell(NOTE[5],T(),.08,.25)}q.p+=dt/4.8;FX.u.glow=max(FX.u.glow,.7);FX.u.edge=max(FX.u.edge,.35);FX.u.ec=[.85,.3,1];q.bt+=dt;if(q.bt>B){q.bt=0;zoom=max(zoom,.45)}}else if(r>.35&&r<2.1)q.p+=dt/4.8*.2;else if(r<.3)q.p=max(0,q.p-dt*.03);q.in=inz;
 if(r>Z[1]+.45){q.h+=dt/1.1;shake=max(shake,CALM?0:q.h*7);FX.u.red=max(FX.u.red,q.h*.4);FX.u.chroma=max(FX.u.chroma,CALM?0:q.h*.04)}else q.h=max(0,q.h-dt*1.6);
 if(!CALM&&q.w>.2&&random()<q.w*.5){const a=q.A+rnd(-.2,.2),K=SW*.33;P.push({x:fx(.5)+cos(a)*K,y:fy(CY0)+sin(a)*K,vx:-sin(a)*260*(q.dir||1),vy:cos(a)*260*(q.dir||1),l:.4,m:.4,g:0,r:rnd(1.5,3.4),col:inz?'#ffd83d':q.h>.1?'#ff5a3a':'#c46bff'})}
 const g=r<.18?'くるくる回して マイクを おろせ！':r<Z[0]?'もっと はやく！':r>Z[1]?'はやすぎ！':'その調子！';if(q.gs!==g&&now-(q.gt||0)>.25){q.gs=g;q.gt=now;guide(g)}
 f=1000+38*cl(q.p);
 if(q.h>=1){q.h=0;q.st=.7;q.p=max(0,q.p-.15);slip('回しすぎ！',fx(.5),fy(CY0));return}
 if(q.p>=1){const p=now-q.t<8.5,s=p?700:450;add(s);part.light+=s;win(p,fx(.54),fy(.46));guide(null);S='hold';f=1038;ck=null;for(const b of BS)b.s.playbackRate.setTargetAtTime(1,T(),.05);later(.8,dim)}}
/* 工場の灯りが落ちて、ふたりが紫を待つ。曲はレコードが止まるように下がる */
function dim(){const n=T(),o=BS;BS=[];for(const b of o){b.s.playbackRate.cancelScheduledValues(n);b.s.playbackRate.setValueAtTime(1,n);b.s.playbackRate.linearRampToValueAtTime(.05,n+.85);b.q.gain.setTargetAtTime(0,n+.6,.09);b.s.stop(n+1.3)}play(1040,1062,()=>when(4,jumpIn),.8);clip.ev={1049:()=>{slide(95,28,T(),.5,.7);hiss(T(),.25,900,120,.5);FX.u.exp=-.4;shake=CALM?0:9}}}
/* 5. 登場：3・2・1で上へはじくと、紫が飛び出す */
let jt=0,jk=-1;function jumpIn(){back=jumpIn;S='jump';free=true;M.on=false;jumpSet()}
function jumpSet(){jt=T()+.55+3*B;jk=-1;S='jump';guide('3・2・1で 上へ はじけ！')}
function jumpStep(){const x=T()-LAT()-jt,k=floor((x+3*B)/B+.001);f=lerp(1064,1071,cl((x+3*B)/(3*B)));if(k!==jk&&k>=0&&k<4){jk=k;if(k<3)count(k)}if(x>.3)jumpNG('おそい！')}
function count(k){say(String(3-k),'#ffb8ff',.42,96,.42);sp('k',0,1.3);beep(520+k*110,0,.12,.16,'square');FX.u.edge=.6+k*.25;FX.u.ec=[.85,.2,1];zoom=max(zoom,.4+k*.25);boom(fx(.2),fy(.62),8+k*5,['#ff9af5'],200,-PI,0);boom(fx(.8),fy(.62),8+k*5,['#8fe6ff'],200,-PI,0)}
function jumpNG(s){if(!slip(s,fx(.5),fy(.6))){S='hold';later(.75,jumpSet)}}
function jumpGo(){const x=T()-LAT()-jt-.045;if(x<-1.1)return;if(abs(x)>.24)return jumpNG(x<0?'はやい！':'おそい！');const p=abs(x)<.085,s=p?600:350;guide(null);add(s);part.light+=s;sp('rise',0,.8);sp('k',0,1.2);const j=jt;play(1072,1092,()=>stageIn(j+2*B),1.05);win(p,fx(.5),fy(.6));flash=.4;fcol='#ffd8ff';boom(fx(.5),fy(.64),70,[...VL,'#8fe6ff'],560,-PI*.95,-PI*.05);
 clip.ev={1077:()=>{hiss(T(),.5,500,7000,.35);FX.u.rays=2.4;FX.u.rx=.5;FX.u.ry=.6},1086:()=>{shake=CALM?0:10;slide(120,40,T(),.3,.5);if(!CALM)FX.wave(fx(.5),fy(.78),36,900);boom(fx(.5),fy(.78),40,VL,420,-PI,0)}}}
/* 6. 歌：光の線を指の上下でなぞる。指の高さが、そのまま歌声の高さになる。[16分の位置,長さ,高さの段] */
const LP=[63,64,66,67,69,71,74,76],END=11,TIE=[[0,5],[3,5],[5,4],[7,3],[10,1],[0,2],[3,3],[5,4],[10,5],[12,6],[0,7],[4,6],[6,5],[10,3],[0,4],[3,3],[5,2],[8,0],[11,2],[13,5]];
/* 口が開いて閉じるまでのひと続き [始まり,終わり,口を閉じたコマ]。歌の一音ごとに、映像の紫が本当に歌う */
const SEG=[[1110.5,1119,1109],[1122,1129,1121],[1129.5,1136,1129],[1137,1147,1136],[1148.5,1168,1147],[1171,1180,1170],[1182.5,1189,1181],[1190,1199,1189],[1200.5,1206,1199],[1206,1214,1199],[1137,1147,1136],[1122,1129,1121],[1129.5,1136,1129],[1148.5,1168,1147],[1171,1179,1170],[1182.5,1189,1181],[1190,1199,1189],[1200.5,1205,1199],[1205,1210,1199],[1210,1215,1199]];
const pit=l=>{const i=cl(floor(l),0,6);return LP[i]+(l-i)*(LP[i+1]-LP[i])};
let NT=[],cu={l:5,b:null,h:[]},combo=0,hits=0,mis=0,fever=false,fin=null,FT=0,shk=0,shs=0,padA=0,padE=0,lz3=0,stT=0,lx=0,vOn=0,ct=null,s1=0;
const LN=['ドラム','ギター','コーラス'],LC=['#39c6ff','#ffc933','#ff7af5'];
function stageIn(s0){back=()=>stageIn(T()+.35);s0=max(s0,T()+.1);S='stage';sc0=score;s1=T();M.on=true;M.stage=true;M.s0=M.t0=M.next=s0;NT=[];for(let r=0;r<2;r++)TIE.forEach(([j,l],i)=>{const g=SG[i];NT.push({t:s0+(1+r*4+g[0])*BAR+j*B/4+(j%2?.011:0),len:g[2]*B/4,l,m:g[3],i,j:0,g:0,dv:0,sg:[],hard:r})});
 NT.push({t:s0+9*BAR,len:BAR*.985,l:5,m:71,i:20,j:0,g:0,dv:0,sg:[],vb:1},{t:s0+10*BAR,len:BAR*.94,l:6,m:74,i:21,j:0,g:0,dv:0,sg:[],vb:1});FT=s0+END*BAR;cu={l:5,b:null,h:[]};combo=hits=mis=shk=shs=0;fever=false;fin=null;lay=0;run=0;heat=0;vOn=0;ct=null;stT=-1;lx=T()-LAT();KEEP.clear();band(0,0,0,0);bandOn(s0,3);guide('光の線を なぞって 歌え！')}
/* 音程の画面の置き場所 */
const LB=()=>{const w=min(VW-14,600),y0=72+SA,y1=max(y0+118,fy(.345));return{x:(VW-w)/2,w,y0,y1,j:(VW-w)/2+w*.25,v:w*.45,h:(y1-y0-20)/7.6}},lyY=(b,l)=>b.y1-10-(l+.3)*b.h,FL=()=>max(LB().h,21);
const FW=()=>{const d=T()-LAT()-FT;return !fin&&d>-.17&&d<.24};
const grab2=y=>{cu.b={y,l:cu.l};cu.sd=0;cu.ac=0;cu.tr=[[performance.now(),y]]},drag2=y=>{if(!cu.b)return;const k=FL();cu.l=cu.b.l-(y-cu.b.y)/k;if(cu.l<-.45||cu.l>7.45){cu.l=cl(cu.l,-.45,7.45);cu.b={y,l:cu.l}}
 const d=y-(cu.y??y);cu.y=y;if(d){cu.ac=d*cu.ac>0?cu.ac+d:d;const g=cu.ac>0?1:-1;if(abs(cu.ac)>6&&g!==cu.sd){cu.sd=g;shakeHit()}}
 const n=performance.now();cu.tr.push([n,y]);while(cu.tr.length>1&&n-cu.tr[1][0]>150)cu.tr.shift();if(FW()&&max(...cu.tr.map(p=>p[1]))-y>54)finale()};
const drop2=()=>{if(!cu.b)return;cu.b=null;cu.y=undefined;if(S==='stage'&&FW())finale()};
/* 最後のロングトーン：指をゆらした数だけ、声がふるえて光がたまる */
function shakeHit(){const x=T()-LAT();if(S!=='stage'||fin||x<FT-2*BAR||x>FT-.12)return;shk++;const k=cl(shk/22),s=shk<=26?40:10,b=LB(),X=b.j,Y=lyY(b,cu.l);add(s);part.drum+=s;bell(NOTE[min(8,shk>>1)],T(),.045+.05*k,.22);boom(X,Y,8+12*k,GOLD,320);zoom=max(zoom,.4+k*.9);shake=max(shake,CALM?0:2+k*6);FX.u.edge=max(FX.u.edge,.3+k*.7);FX.u.ec=[1,.65,.3];FX.u.rays=max(FX.u.rays,.3+k*.9);FX.u.rx=.55;FX.u.ry=.52;buzz(8);if(!CALM&&shk%3===0)FX.wave(fx(.55),fy(.52),14+k*12,900);if(shk===22){say('ぴったり！','#ffe14d',.7,50,.7);FX.u.exp=.35}}
/* 歌声：曲と同じ一音を、指の高さで上下させる */
function sing(n){n.v=1;if(!ac||!SB.sing)return;const s=ac.createBufferSource(),q=ac.createGain(),g=SG[n.i];s.buffer=SB.sing;q.gain.value=0;s.connect(q);q.connect(vbus());s.start(max(n.t,T()),g[4],g[5]);n.v={s,q};beep(440*2**((n.m-69)/12)*10/9,max(n.t,T()),min(n.len,.24),.03)}
function hush(){for(const n of NT)if(n.v&&n.v.q)n.v.q.gain.setTargetAtTime(0,T(),.03)}
function judge(n){const r=n.g/max(.05,n.len-.1),p=r>=.8&&n.dv/max(.01,n.g)<.4;if(r<.36)return missed(n);n.j=p?2:1;combo++;run++;hits+=p?1:.6;const s=(p?130:75)*(1+min(9,floor(combo/4))*.1)*(lay>2?1.5:1)|0,b=LB(),X=b.j,Y=lyY(b,n.l);add(s);part.drum+=s;heat=min(1,heat+.05);
 boom(X,Y,p?30:14,p?GOLD:VL,p?420:280);if(!CALM)FX.wave(X,Y,p?16:9,800);FX.u.rays=max(FX.u.rays,p?.55:.3);FX.u.rx=.55;FX.u.ry=.54;zoom=max(zoom,p?.6:.35);FX.u.edge=max(FX.u.edge,p?.4:.2);FX.u.ec=p?[1,.6,.4]:[.8,.3,1];if(p)bell(NOTE[4+combo%5],T(),.05,.3);buzz(10);if(combo%10===0&&life<3){life++;bell(NOTE[8],T(),.18,1);boom(VW/2+(life-2)*30,33+SA,22,GOLD,220)}
 TX.length=0;TX.push({s:t(p?'ぴったり！':'いいね！'),col:p?'#ffe14d':'#7fe3ff',y:.7,sz:p?40:32,l:.4,m:.4});
 if(lay<3&&run>=NEED[lay]){run=0;lz3=1;lay++;fever=lay===3;band(.75,lay>1?.6:0,lay>2?.75:0);ct={t:now,k:lay};const k=LC[lay-1];FX.u.exp=max(FX.u.exp,.3);FX.u.edge=1.1;FX.u.ec=[[.1,.7,1],[1,.75,.1],[1,.4,.95]][lay-1];say(['ドラムが きた！','ギターが きた！','コーラスが きた！'][lay-1],k,.7,44,1.1);[0,2,4].forEach((z,i)=>bell(NOTE[min(8,lay+1+z)],T()+i*.05,.12,.7));boom(VW/2+(lay-2)*92,fy(.955),26,[k,'#fff'],300)}}
function missed(n){n.j=-1;if(!hits&&n.t<M.s0+2*BAR-.1){if(!hint)guide('光の線を なぞって 歌え！');return}combo=0;run=0;heat*=.5;padE=1;mis++;fever=false;const b=LB();if(lay&&!n.vb){lay--;band(lay?.75:0,lay>1?.6:0,0)}if(mis%5===0){if(lose('ミス！',b.j,lyY(b,n.l)))blackout();else TX[0].y=.7}else{FX.u.red=max(FX.u.red,.45);FX.u.glitch=max(FX.u.glitch,CALM?0:.35);slide(130,70,T(),.18,.22,'square')}}
/* how: 0=本番 1=もう一度の機会で成功 2=青と黄が助ける */
function finale(how=0){const d=abs(T()-LAT()-FT),p=!how&&d<.1,s=how>1?0:how?500:(p?1500:1000)+min(shk,26)*20;for(const n of NT)if(!n.j){const r=n.g/max(.05,n.len-.1);n.j=r<.42?-1:r<.8?1:2;hits+=n.j>1?1:n.j>0?.6:0}hits+=how>1?0:how?.6:1;S='stage';guide(null);add(s);part.drum+=s;hush();fin={t:T(),p,k:0};bandOff();M.on=false;sp('fin',0,1.15);sp('k',0,1.1);sp('c',0,.9);const X=fx(.5),Y=fy(.45);win(p,X,Y);flash=.7;fcol='#fff';TX.length=0;if(how>1)say('ふたりが たすけてくれた！','#9fe8ff',.2,46,1.5);else say(p?'ぴったり！':'いいね！','#ffe14d',.2,60,1);fin.at=how>1?1.5:.75;stop=.12;for(let i=0;i<9;i++)zap(rnd(0,VW),0,rnd(.2,.8)*VW,fy(.6),LC[i%3],.5)}
const CONF=['#ffd83d','#39c6ff','#c46bff','#ff5d8f','#39ffb0'];
function finStep(){const k=T()-fin.t;if(k<1.75){f=1230+min(32,k*18.5);if(k>1.3)for(let i=1183;i<1186;i++)need(i);FX.u.rays=max(FX.u.rays,.7);FX.u.rx=.5;FX.u.ry=.4;zoom=max(zoom,.2+k*.5);if(k>fin.at&&!fin.a){fin.a=1;say('3人 そろった！','#ffb8ff',.2,50,1.6);[4,6,8].forEach((z,i)=>bell(NOTE[z],T()+i*.07,.14,1.2))}}else{const z=((k-1.75)*11)%14;f=1183+(z<7?z:14-z);if(!fin.k){fin.k=1;zoom=1.6;FX.u.edge=1.2;FX.u.ec=[.85,.3,1];bell(NOTE[8],T(),.16,1.4);boom(fx(.45),fy(.42),50,[...GOLD,...VL],420)}zoom=max(zoom,.3)}
 const n=floor(k*5);if(n!==fin.n&&k<3.4){fin.n=n;boom(rnd(.1,.9)*VW,rnd(.05,.4)*VH,18,CONF,330,0,TAU,260)}if(k>4)finish()}
/* 絵：いま歌っている音に合わせて口を動かす。声が出ていなければ口は閉じたまま */
function look(x,n0){if(x<M.s0+BAR-.03){const k=(n0-s1)*16,z=(now*7)%6;return k<16?1093+k:1106+(z<3?z:6-z)}
 if(ct){const k=(now-ct.t)*30,[a,n]=[[807,11],[742,16],[971,4]][ct.k-1];if(now-ct.t<.62)return a+(n<5?floor(k/3)%4:k%n);ct=null}
 if(x>FT-2*BAR-.02){const z=((x-FT)*9)%22,y=(z+22)%22;return vOn>.4?1203+(y<11?y:22-y):1199}
 let c0=NT[0];for(const n of NT){if(n.t>x+.02)break;c0=n}const g=SEG[c0.i]||SEG[8];return vOn>.4?min(g[1],g[0]+(x-c0.t)*33.3):x>c0.t+c0.len?min(g[1],lastF):g[2]}
function stageStep(dt){dirF=1;if(fin)return finStep();const n0=T(),x=n0-LAT(),u=x-M.s0,dx=cl(x-lx,0,.12);lx=x;if(cu.kb)cu.l=cl(cu.l+cu.kb*dt*9,-.45,7.45);const hot=!!cu.b||cu.kb!==undefined,mg=hot&&NT.find(n=>!n.vb&&x+.03>=n.t&&x+.03<n.t+n.len);if(mg&&abs(mg.l-cu.l)<1.8){const k=(mg.l-cu.l)*(1-Math.exp(-dt*(3+ease)));cu.l+=k;if(cu.b)cu.b.l+=k}
 let ok=false,a=null;for(const n of NT){if(!n.v&&n.t<n0+.16)sing(n);if(n.j||x<n.t-.05)continue;if(x>n.t+n.len){if(!n.j)judge(n);if(S!=='stage')return;continue}a=a||n}
 for(const n of NT){if(!n.v||x<n.t-.12||x>n.t+n.len+.2)continue;const A=n.v.q;if(x>n.t+n.len-.015){A&&A.gain.setTargetAtTime(0,n0,.03);continue}const dv=cu.l-n.l,tol=n.vb?2.6:(n.hard?.85:1)+ease*.2,k=hot&&abs(dv)<=tol,df=pit(cu.l)-n.m;if(A){A.gain.setTargetAtTime(k?1.15:hot?.5:0,n0,.014);n.v.s.playbackRate.setTargetAtTime(2**((k?df*(n.vb?.4:.3):cl(df,-6,6))/12),n0,.02)}
   if(n===a&&x>=n.t){if(k){ok=true;n.g+=dx;n.dv+=abs(n.vb?0:dv)*dx;const z=n.sg[n.sg.length-1];if(z&&x-z[1]<.13)z[1]=x;else n.sg.push([max(n.t,x-dx),x])}}}
 vOn+=((ok?1:0)-vOn)*(1-Math.exp(-dt*22));cu.h.push([x,cu.l,ok?2:hot?1:0]);while(cu.h.length&&x-cu.h[0][0]>.9)cu.h.shift();
 if(ok){FX.u.glow=max(FX.u.glow,.62+heat*.3);if(!CALM&&random()<.55){const b=LB(),X=b.j,Y=lyY(b,cu.l),mx=fx(f<1170?.58:.55),my=fy(f<1170?.56:.5),l=.42;P.push({x:mx+rnd(-8,8),y:my,vx:(X-mx)/l+rnd(-30,30),vy:(Y-my)/l,l,m:l,g:0,r:rnd(1.6,3.4),col:VL[floor(rnd(0,3))]});P.push({x:X,y:Y,vx:rnd(-240,-60),vy:rnd(-90,90),l:.4,m:.4,g:0,r:rnd(1.4,3),col:'#ffd83d'})}}
 f=look(x,n0);const nx=NT.find(n=>n.t>x+.05);if(x>FT-.8)for(const k of[1230,1231,1232,1216])need(k);else if(lay<3&&run>=NEED[lay]-2)for(let k=0;k<3;k++)need([807,742,971][lay]+k);if(nx&&!nx.vb){const g=SEG[nx.i];for(let k=0;k<3;k++)need(floor(g[0])+k);need(g[2])}
 if(u>BAR+.6&&hint&&(hits||u>2*BAR+.3))guide(null);
 if(x>FT-2*BAR-.5&&shs<1){shs=1;say('ゆらせ！！','#ffe14d',.7,min(62,VW*.15),1.4);hiss(n0,3.8,300,9000,.2)}
 if(x>FT-.95&&shs<2){shs=2;say('上へ はじけ！','#ff9af5',.7,min(50,VW*.12),1)}
 if(shs&&!CALM&&random()<.25+shk*.02){const a=rnd(0,TAU),R=rnd(150,240),X=fx(.55),Y=fy(.5),l=.45;P.push({x:X+cos(a)*R,y:Y+sin(a)*R,vx:-cos(a)*R/l,vy:-sin(a)*R/l,l,m:l,g:0,r:rnd(1.5,3.5),col:'#ffb8ff'})}
 if(x>FT+.24)return encIn();
 const b=floor(u/B);if(u>=0&&b!==stT){stT=b;zoom=max(zoom,.2+heat*.35);FX.u.glow=max(FX.u.glow,.45+heat*.25)}}
/* 逃した時：灯りの落ちた舞台で、もう一度 3・2・1。それも逃したら、青と黄が灯りをつけてくれる */
let et=0,ek=-1;function encIn(){M.on=false;bandOff();hush();no();FX.u.red=.6;combo=0;S='enc';et=T()+1+3*B;ek=-1;say('まだ 終わらない！','#ffb8ff',.24,46,1);guide('3・2・1で 上へ はじけ！')}
function encStep(){const x=T()-LAT()-et,k=floor((x+3*B)/B+.001);f=1216+13*cl((x+3*B+1)/(3*B+1));if(k!==ek&&k>=0&&k<4){ek=k;if(k<3)count(k)}if(x>.3)finale(2)}
function encGo(){const x=T()-LAT()-et-.03;if(x>-.7)finale(1)}
function finish(){if(S==='end')return;M.on=false;bandOff();voxOff();S='end';const sc=score,st=(sc>6500?1:0)+(sc>10500?1:0)+(sc>14000?1:0);$('#top').classList.remove('on');$('#rk').textContent=t(st>2?'最高の歌声！':st>0?'いい歌声！':'もう少し！');$('#sc').textContent=sc.toLocaleString()+t('点');$('#dt').textContent=`${t('投入')} ${part.press}　${t('しかけ')} ${part.light}　${t('歌')} ${round(hits/(NT.length+1)*100)}%`;const is=[...document.querySelectorAll('#st i')];is.forEach(e=>e.classList.remove('y'));$('#re').classList.add('on');EYt=cl(fy(.535)-$('#st').getBoundingClientRect().top-8,0,VH*.24);is.forEach((e,i)=>{if(i<st)setTimeout(()=>{e.classList.add('y');bell(NOTE[[4,6,8][i]],T(),.2,1);boom(VW/2+(i-1)*52,VH*.4,26,GOLD,300);FX.u.edge=1;FX.u.ec=[1,.7,.1]},250+i*260)});endT=now}
let endT=0,EY=0,EYt=0;function pads(){}
/* ---------- 操作 ---------- */
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){ }if(ac&&ac.state!=='running')ac.resume();if(S==='echo')return echoHit();
 if(ptr.d)return;ptr={d:true,id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY};if(S==='tune'&&tn)grab1(e.clientY);else if(S==='stage'){cu.kb=undefined;grab2(e.clientY)}else if(S==='crank'&&ck)grab3(e.clientX,e.clientY)});
cv.addEventListener('pointermove',e=>{if(!ptr.d||e.pointerId!==ptr.id)return;const L=e.getCoalescedEvents?e.getCoalescedEvents():[];ptr.x=e.clientX;ptr.y=e.clientY;
 if(S==='slot'){if(e.clientY-ptr.sy>40){ptr.d=false;slotGo()}}else if(S==='jump'||S==='enc'){if(ptr.sy-e.clientY>40){ptr.d=false;S==='jump'?jumpGo():encGo()}else if(e.clientY>ptr.sy)ptr.sy=e.clientY}
 else if(S==='tune'){if(tn&&!tn.b)grab1(e.clientY);else drag1(e.clientY)}else if(S==='stage'){if(!cu.b)return grab2(e.clientY);if(L.length>1)for(const q of L)drag2(q.clientY);else drag2(e.clientY)}
 else if(S==='crank'&&ck){if(!ck.on)grab3(e.clientX,e.clientY);for(const q of L.length?L:[e])turn(q.clientX,q.clientY)}});
const up=e=>{if(e.pointerId!==ptr.id)return;ptr.d=false;if(S==='tune'&&tn)tn.b=null;if(S==='stage')drop2();if(ck){ck.hd=null;ck.on=false}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{const k=e.key,v=k==='ArrowUp'?1:k==='ArrowDown'?-1:0;if(['ArrowUp','ArrowDown',' '].includes(k)&&S!=='title'&&S!=='end')e.preventDefault();if(e.repeat)return;if(S==='slot'&&v<0)slotGo();else if(S==='echo'&&k===' ')echoHit();else if(S==='tune'&&tn&&v)tn.kb=v;else if(S==='crank'&&ck&&k==='ArrowRight')ck.key=1;else if(S==='jump'&&v>0)jumpGo();else if(S==='enc'&&v>0)encGo();else if(S==='stage'){if(v){cu.kb=v;if(v>0&&FW())finale();else shakeHit()}}});
addEventListener('keyup',e=>{const v=['ArrowUp','ArrowDown'].includes(e.key);if(v&&tn&&tn.kb!==undefined)tn.kb=0;if(v&&cu.kb!==undefined)cu.kb=0;if(e.key==='ArrowRight'&&ck)ck.key=0});
$('#mute').onclick=()=>{snd=!snd;if(mas)mas.gain.value=snd?.8:0;$('#mute').textContent=snd?'♪':'✕';$('#mute').setAttribute('aria-pressed',snd)};
document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else ac.resume()}});
/* ---------- 毎コマ ---------- */
function clipStep(){const g=clip,x=g.a+(now-g.t)*30*g.rate;f=min(x,g.b);if(g.nx&&x>g.b-14)for(const k of g.nx){KEEP.add(k);need(k)}if(g.run){const m=cl((x-g.a)/(g.b-g.a));humSet(m,.9);FX.u.glow=max(FX.u.glow,1.2);FX.u.chroma=max(FX.u.chroma,CALM?0:.014);if(!CALM&&x<g.e){const X=fx(.5),Y=fy(.5);for(let i=0;i<2;i++)P.push({x:X,y:Y,vx:rnd(-120,200),vy:rnd(-200,120),l:.4,m:.4,g:0,r:rnd(1.5,3.4),col:VL[i]})}}if(g.ev)for(const k in g.ev)if(x>=+k){const h=g.ev[k];delete g.ev[k];h()}if(x>=g.b+1&&clip===g&&S==='clip'){clip=null;g.then()}}
const PERF={n:0,s:0};
function draw(dt=.016){const E=FX.u;let bx=[X0,Y0-EY,SW,SH];
 if(BX.k<.999||BX.go){let k=.66;if(BX.go){const u=cl((now-BX.go)/.75);k=lerp(.66,1,1-(1-u)**4);if(u>=1){BX.go=0;BX.k=1}}else k=BX.k;const cy=lerp(VH*.36,Y0+SH/2,cl((k-.66)/.34));bx=[VW/2-SW*k/2,cy-SH*k/2,SW*k,SH*k]}
 const q=shake>.3?shake:0;bx[0]+=q?rnd(-q,q)*.6:0;bx[1]+=q?rnd(-q,q)*.6:0;
 E.cx=E.cy=.5;E.punch=(CALM?0:.045*zoom);if(DV){const u=(now-DV.t)/DV.d;if(u>1)DV=null;else{E.punch+=u*u*1.5;E.cx=DV.x;E.cy=DV.y;E.rays=max(E.rays,u*2);E.rx=DV.x;E.ry=DV.y}}
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,VW,VH);if(!FX.draw(last,bx,now)&&last){c.fillStyle='#060a14';c.fillRect(0,0,VW,VH);c.drawImage(last,...bx);if(E.red>.05){c.fillStyle=`rgba(255,30,20,${E.red*.4})`;c.fillRect(0,0,VW,VH)}if(E.dark){c.fillStyle=`rgba(0,0,0,${E.dark})`;c.fillRect(0,0,VW,VH)}}
 if(BX.k<.999||BX.go){const a=BX.go?1-cl((now-BX.go)/.4):1;c.globalAlpha=a;c.strokeStyle='#ffd8ff';c.lineWidth=3;c.beginPath();c.roundRect(bx[0]-3,bx[1]-3,bx[2]+6,bx[3]+6,18);c.stroke();c.globalAlpha=a*.35;c.strokeStyle='#c46bff';c.lineWidth=12;c.stroke();c.globalAlpha=1}
 const L2=(x,y,r,col,w,a)=>{c.globalCompositeOperation='lighter';ring(x,y,r,col,w*3.2,a*.22);ring(x,y,r,col,w*1.5,a*.7);ring(x,y,r,'#fff',w*.5,a);c.globalCompositeOperation='source-over'};
 if(S==='wait'&&wt&&wt.u!==undefined){const x=fx(.5),y=fy(.5),R=SW*.16;c.lineCap='round';ring(x,y,R,'#04102a',14,.7);c.strokeStyle='#ff5af0';c.lineWidth=8;c.beginPath();c.arc(x,y,R,-PI/2,-PI/2+TAU*max(.02,wt.u));c.stroke();const A=-PI/2+TAU*wt.u;lum(x+cos(A)*R,y+sin(A)*R,34,'#ff5af0',1);lum(x,y,40+30*wt.u+6*sin(now*7),'#ff5af0',.7)}
 const chev=(x,y,a,s=1,col='#fff',w=8)=>{c.globalAlpha=cl(a);c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-21,y-10*s);c.lineTo(x,y+9*s);c.lineTo(x+21,y-10*s);c.stroke();c.globalAlpha=1},dot=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,max(0,r),0,TAU);c.fill()},arc=(x,y,r,a,b,k,w,al=1)=>{c.globalAlpha=al;c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke();c.globalAlpha=1};
 if(S==='slot'){const g=gate(),y=fy(.465),w=SW*.135;if(T()-LAT()>=sT){const x=fx(SX[g.i]),a=sin(cl(g.u)*PI)**.4,k=SC[g.i];c.globalCompositeOperation='lighter';const q=c.createLinearGradient(0,y-SH*.31,0,y);q.addColorStop(0,k+'00');q.addColorStop(1,k+(g.open?'dd':'88'));c.globalAlpha=a*(g.open?.85:.6);c.fillStyle=q;c.fillRect(x-w,y-SH*.31,w*2,SH*.31);c.globalCompositeOperation='source-over';lum(x,y,w*(g.open?2.1:1.4),k,a*(g.open?1:.6));if(g.open)for(let i=0;i<3;i++){const z=(now*2.6+i/3)%1;chev(x,y-SH*.2+z*SH*.24,sin(z*PI)*a)}}
  if(!g.open){const x=fx(.835);for(let i=0;i<2;i++)drawBolt({x:x-w,y:y-4,X:x+w,Y:y-4,col:'#ff3a2a',l:1,m:1,s:i*31});lum(x,y,w*1.2,'#ff3a2a',.4)}
  for(let i=0;i<3;i++){const on=T()-LAT()>=sT&&g.i===i;lum(VW/2+(i-1)*44,fy(.9),on?34:13,SC[i],on?1:.45)}}
 if(S==='echo'&&ec){const q=ec,x=T()-LAT(),X=fx(.5),Y=fy(.497),R=RR(),rs=x>q.r-.12,A=-PI/2+TAU*(x-q.t)/BAR,hc=rs?'#ffd83d':'#39e0ff';arc(X,Y,R,0,TAU,'#04081c',26,.6);L2(X,Y,R,rs?'#ffb02e':'#39e0ff',2.5+padA*3,.55+.45*padA);for(let i=0;i<16;i++){const[a,b]=bead(i*B/4,R);c.globalAlpha=i%4?.25:.7;dot(a,b,i%4?2:4,'#fff')}c.globalAlpha=1;
  if(x>q.t-BAR&&!q.done){c.lineCap='butt';for(let i=0;i<10;i++)arc(X,Y,R,A-(i+1)*.075,A-i*.075,hc,13-i,(1-i/10)*.85);lum(X+cos(A)*R,Y+sin(A)*R,44,hc,1);dot(X+cos(A)*R,Y+sin(A)*R,7,'#fff')}
  for(const b of q.b){if(!b.c||rs&&q.hid&&!b.j)continue;const[a,d]=bead(b.o,R),nr=rs&&!b.j?cl(1-abs(q.r+b.o-x)/.4):0,k=b.j===2?'#ffd83d':b.j===1?'#7fe3ff':b.j<0?'#ff4a3a':rs?'#ffd83d':'#39e0ff',r=(b.j>0?17:14)+nr*5;lum(a,d,r*2.5,k,b.j>0?1:.5+nr*.5);dot(a,d,r+3,'#04102a');dot(a,d,r,b.j||!rs?k:'#2a2440');ring(a,d,r,k,3.5);if(b.j>0||!rs)dot(a-r*.3,d-r*.35,r*.3,'#ffffffcc')}
  if(rs&&q.hid&&!q.done)txt('?',X,Y-R*.0+SH*.19,34,'#ffd83d')}
 if(S==='tune'&&tn){const q=tn,U=TU[q.r],n=now-q.t,X=fx(.5),Y=fy(.497),R=RR(),Yt=ty(q.tg),Yu=ty(q.c),zp=U.z*SH*.54,lf=cl(1-n/U.l),hot=q.b||q.kb!==undefined;c.lineCap='round';arc(X,Y,R,0,TAU,'#04081c',24,.6);arc(X,Y,R+17,-PI/2,-PI/2+TAU*lf,lf<.3?'#ff5a4a':'#8f7bff',4,.9);if(q.g>.01){c.globalCompositeOperation='lighter';arc(X,Y,R,-PI/2,-PI/2+TAU*q.g,'#ffb02e',26,.35);c.globalCompositeOperation='source-over';arc(X,Y,R,-PI/2,-PI/2+TAU*q.g,'#ffd83d',14);arc(X,Y,R,-PI/2,-PI/2+TAU*q.g,'#fff',4,.9);const a=-PI/2+TAU*q.g;lum(X+cos(a)*R,Y+sin(a)*R,34,'#ffd83d',1)}
  c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,Yt-zp*1.25,0,Yt+zp*1.25);g.addColorStop(0,'#ffb02e00');g.addColorStop(.5,q.on?'#ffc933aa':'#ffb02e66');g.addColorStop(1,'#ffb02e00');c.fillStyle=g;c.fillRect(0,Yt-zp*1.25,VW,zp*2.5);c.globalCompositeOperation='source-over';
  if(q.r===2&&!(q.wt>0)){const i=floor(n/HT),v=n/HT-i;if(v>.62){const Y=ty(HOP[(i+1)%6]);c.setLineDash([10,12]);c.globalAlpha=(v-.62)*2.2;c.strokeStyle='#ffe9a0';c.lineWidth=4;c.beginPath();c.moveTo(0,Y);c.lineTo(VW,Y);c.stroke();c.setLineDash([]);c.globalAlpha=1}}
  const wv=(y,v,k,w,am,al)=>{c.globalAlpha=al;c.strokeStyle=k;c.lineWidth=w;c.lineJoin='round';c.beginPath();for(let i=0;i<=60;i++){const u=i/60,z=y+sin(u*TAU*(3+7*v)-now*13)*am*sin(u*PI);i?c.lineTo(u*VW,z):c.moveTo(0,z)}c.stroke();c.globalAlpha=1};
  for(const[w,al,k]of[[15,.3,'#fff'],[6,.95,'#ffe9a0'],[2,1,'#fff']])wv(Yt,q.tg,k,w,13,al);const k=q.on?'#ffd83d':'#c46bff',am=hot?13:4;for(const[w,al,z]of[[18,.35,k],[8,.95,k],[2.5,1,'#fff']])wv(Yu,q.on?lerp(q.c,q.tg,.8):q.c,z,w,am,al);lum(VW*.5,Yu,40,k,.9);dot(VW*.5,Yu,10,'#fff');
  if(!q.on&&!q.g){const s=q.tg>q.c?-1:1;for(let i=0;i<3;i++){const z=(now*1.6+i/3)%1;chev(VW*.5,Yu+s*(26+z*46),sin(z*PI),s,'#ffd83d',7)}}if(!hot){const z=sin(now*3.4);lum(VW*.78,fy(.84)+z*34,44,'#ffb8ff',.9);dot(VW*.78,fy(.84)+z*34,15,'#ffffffdd');chev(VW*.78,fy(.84)-66,.8,-1);chev(VW*.78,fy(.84)+66,.8,1)}}
 if(S==='crank'&&ck){const q=ck,X=fx(.5),Y=fy(CY0),R=SW*.33,k=q.in?'#ffd83d':q.r>q.z[1]?'#ff5a3a':'#c46bff',A0=-PI*.86,A1=-PI*.14,at=v=>lerp(A0,A1,cl(v/2.1)),r2=R+38;c.lineCap='round';arc(X,Y,R,0,TAU,'#04081c',30,.55);L2(X,Y,R,k,4,.8);for(let i=0;i<24;i++){const a=q.ph+i/24*TAU;c.globalAlpha=i%6?.4:1;dot(X+cos(a)*R,Y+sin(a)*R,i%6?3:6,i%6?'#fff':k)}c.globalAlpha=1;
  c.lineCap='butt';arc(X,Y,r2,A0-.03,A1+.03,'#04081c',26,.75);arc(X,Y,r2,at(0),at(q.z[0]),'#5a7bff',12,.8);arc(X,Y,r2,at(q.z[1]),at(2.1),'#ff4a3a',12,.8);arc(X,Y,r2,at(q.z[0]),at(q.z[1]),'#ffd83d',20,.8+.2*sin(now*9));{const a=at(q.r),c1=cos(a),s2=sin(a);for(const[w,al,z]of[[13,.4,k],[5,1,'#fff']]){c.lineCap='round';c.globalAlpha=al;c.strokeStyle=z;c.lineWidth=w;c.beginPath();c.moveTo(X+c1*(r2-19),Y+s2*(r2-19));c.lineTo(X+c1*(r2+19),Y+s2*(r2+19));c.stroke()}c.globalAlpha=1;lum(X+c1*r2,Y+s2*r2,34,k,1)}
  c.lineCap='round';if(q.p>.005){arc(X,Y,R-24,-PI/2,-PI/2+TAU*cl(q.p),'#ff5af0',9,.5);arc(X,Y,R-24,-PI/2,-PI/2+TAU*cl(q.p),'#ffd8ff',4)}
  const a=q.A,dr=q.dir||1;for(let i=0;i<12;i++){const u=a-dr*(i+1)*.12,v=a-dr*i*.12;arc(X,Y,R,min(u,v),max(u,v),k,12-i*.8,(1-i/12)*.8)}lum(X+cos(a)*R,Y+sin(a)*R,52,k,1);dot(X+cos(a)*R,Y+sin(a)*R,q.on?15:12,'#fff')}
 if(S==='jump'||S==='enc'){const x=T()-LAT()-(S==='jump'?jt:et),u=cl((x+3*B)/(3*B)),X=fx(.5),Y=fy(.62);if(x>-3*B-.2){const g=abs(x)<.09,k=g?'#ffd83d':'#ff5af0';c.save();c.translate(X,Y+SH*.03);c.scale(1,.3);L2(0,0,SW*.32+max(0,-x)*SW*.42,k,7,cl(.35+u));c.restore();for(let i=0;i<3;i++){const z=(now*1.9+i/3)%1;chev(X,fy(.86)-z*SH*.2,sin(z*PI)*(.35+.65*u),-1.3,g?'#ffd83d':'#fff',9)}}for(let i=0;i<4;i++){const on=x>=(i-3)*B-.02;lum(VW/2+(i-1.5)*34,fy(.93),on?26:9,i===3?'#ffd83d':'#ff5af0',on?1:.4)}}
 if(S==='stage'){const x=T()-LAT(),b=LB(),en=cl((x-M.s0+.5)*1.8);if(heat>.05||fever){c.globalCompositeOperation='lighter';const n=fever?8:5;for(let i=0;i<n;i++){const A=PI/2+(i-(n-1)/2)*.13+(CALM?0:sin(now*1.9+i*1.3)*.2),l=VH*.6,X=VW*(i+.5)/n,g=c.createLinearGradient(X,0,X+cos(A)*l,sin(A)*l),k=['#e05aff','#2b8cff','#ff4fa0','#ffc933'][i%4];g.addColorStop(0,k+'aa');g.addColorStop(1,k+'00');c.globalAlpha=(fever?.36:heat*.24)*(.6+.4*min(1,zoom));c.fillStyle=g;c.beginPath();c.moveTo(X-5,0);c.lineTo(X+5,0);c.lineTo(X+cos(A-.07)*l,sin(A-.07)*l);c.lineTo(X+cos(A+.07)*l,sin(A+.07)*l);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  if(!fin){/* 音程の画面 */
   c.globalAlpha=en*.66;c.fillStyle='#0a0524';c.beginPath();c.roundRect(b.x,b.y0,b.w,b.y1-b.y0,16);c.fill();c.globalAlpha=en*(.5+.3*min(1,zoom));c.strokeStyle=padE>.1?'#ff4a3a':fever?'#ffb02e':'#c46bff';c.lineWidth=2.5+padE*4;c.stroke();c.save();c.clip();c.globalAlpha=en*.13;c.fillStyle='#fff';for(let i=0;i<8;i++)c.fillRect(b.x,lyY(b,i)-.5,b.w,1);
   const X=s=>b.j+(s-x)*b.v,h=max(10,b.h*.72);c.lineCap='round';c.globalAlpha=en*.4;c.strokeStyle='#e9b8ff';c.lineWidth=2.5;for(let i=1;i<NT.length;i++){const p=NT[i-1],n=NT[i],a=X(p.t+p.len),d=X(n.t);if(d<b.x||a>b.x+b.w||n.t-p.t-p.len>B*1.2)continue;c.beginPath();c.moveTo(a-2,lyY(b,p.l));c.lineTo(d+2,lyY(b,n.l));c.stroke()}
   for(const n of NT){const a=X(n.t),w=n.len*b.v-3,y=lyY(b,n.l);if(a>b.x+b.w||a+w<b.x)continue;const act=x>=n.t&&x<n.t+n.len,k=n.j<0?'#6a6078':n.vb?'#ff9a3d':'#c46bff';if(act)lum(max(a,b.j),y,h*2.4,k,.5);c.globalAlpha=en;c.fillStyle='#04021a';c.beginPath();c.roundRect(a-2,y-h/2-2,w+4,h+4,h/2+2);c.fill();const g=c.createLinearGradient(0,y-h/2,0,y+h/2);g.addColorStop(0,n.j<0?'#9a90a8':'#ffe3ff');g.addColorStop(.35,k);g.addColorStop(1,n.j<0?'#4a4258':n.vb?'#d8501c':'#7a2bd8');c.fillStyle=g;c.beginPath();c.roundRect(a,y-h/2,w,h,h/2);c.fill();
    if(n.sg.length){c.save();c.beginPath();c.roundRect(a,y-h/2,w,h,h/2);c.clip();for(const z of n.sg){const p=X(z[0]),d=X(z[1]);c.fillStyle='#ffd21c';c.fillRect(p,y-h/2,d-p,h);c.fillStyle='#fff6c0';c.fillRect(p,y-h/2,d-p,h*.34)}c.restore()}
    if(n.vb){c.strokeStyle='#fff';c.lineWidth=2.5;c.globalAlpha=en*.85;c.beginPath();for(let i=0;i<=40;i++){const u=i/40;c.lineTo(a+6+(w-12)*u,y+sin(u*w*.16-now*9)*h*.27)}c.stroke()}}
   {const a=X(FT),y=lyY(b,7);if(a<b.x+b.w+30){lum(a,y,40+8*sin(now*9),'#ff9af5',1);chev(a,y+3,1,-1.1,'#fff',7)}}
   c.globalAlpha=en;c.fillStyle='#ffffff';c.fillRect(b.j-1,b.y0,2,b.y1-b.y0);c.globalAlpha=en*.3;c.fillStyle='#ff5af0';c.fillRect(b.j-5,b.y0,10,b.y1-b.y0);c.globalAlpha=1;
   /* 歌った声の跡 */
   c.lineJoin='round';for(const[w,al]of[[11,.35],[4.5,1]]){let m=-1;for(let i=1;i<cu.h.length;i++){const p=cu.h[i-1],q=cu.h[i];if(!q[2]||!p[2]){m=-1;continue}if(q[2]!==m){if(m>=0)c.stroke();c.beginPath();c.globalAlpha=al*en;c.strokeStyle=q[2]===2?'#ffd83d':'#8fa0ff';c.lineWidth=w;c.moveTo(X(p[0]),lyY(b,p[1]));m=q[2]}c.lineTo(X(q[0]),lyY(b,q[1]));if(i===cu.h.length-1)c.stroke()}if(m>=0)c.stroke()}
   c.restore();c.globalAlpha=1;const hot=!!cu.b||cu.kb!==undefined,k=vOn>.4?'#ffd83d':hot?'#8fa0ff':'#c46bff',Y=lyY(b,cu.l);lum(b.j,Y,(vOn>.4?46:30)+zoom*8,k,en);dot(b.j,Y,b.h*.5+4,'#04102a');dot(b.j,Y,b.h*.5+1.5,'#fff');L2(b.j,Y,b.h*.5+5+vOn*3,k,3,en);
   if(!hot&&x<FT){const z=sin(now*3.4);lum(VW*.5,fy(.85)+z*32,46,'#ffb8ff',.95);dot(VW*.5,fy(.85)+z*32,16,'#ffffffdd');chev(VW*.5,fy(.85)-64,.85,-1);chev(VW*.5,fy(.85)+64,.85,1)}
   const d=FT-x;if(d<1.2&&d>-.24){const g=abs(d)<.1,z=g?'#ffd83d':'#ff5af0';L2(VW*.5,fy(.86),30+max(0,d)*120,z,6,cl(1.3-d));for(let i=0;i<3;i++){const q=(now*2.2+i/3)%1;chev(VW*.5,fy(.95)-q*SH*.2,sin(q*PI),-1.4,z,10)}}
   if(shs===1||shk&&d>.95){const w=min(VW*.7,300),u=cl(shk/22),y=fy(.885);c.fillStyle='#000b';c.beginPath();c.roundRect((VW-w)/2-4,y-11,w+8,22,11);c.fill();c.fillStyle=u<1?'#ffd83d':'#fff';c.beginPath();c.roundRect((VW-w)/2,y-7,max(14,w*u),14,7);c.fill();lum((VW-w)/2+w*u,y,34,'#ffd83d',1)}}
  if(!fin&&!shs)LN.forEach((nm,i)=>{const w=82,X=VW/2+(i-1)*(w+10),Y=min(VH-20,fy(.957)),on=i<lay,pr=i===lay?cl(run/NEED[i]):0,k=LC[i];if(on)lum(X,Y,52+(i===lay-1?lz3*40:0),k,.35+.25*min(1,zoom));c.globalAlpha=en;c.fillStyle=on?k:'#0a1020cc';c.beginPath();c.roundRect(X-w/2,Y-13,w,26,13);c.fill();if(pr>0){c.save();c.clip();c.fillStyle=k+'88';c.fillRect(X-w/2,Y-13,w*pr,26);c.restore()}c.strokeStyle=k;c.globalAlpha=en*(on?1:.55);c.lineWidth=2;c.stroke();c.font='900 13px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=on?'#0a1020':'#dfe9ff';c.fillText(t(nm),X,Y+1);c.globalAlpha=1});
  if(combo>3&&!fin&&!shs&&!hint)txt(combo+' COMBO',VW/2,fy(.885),28+min(12,combo*.35)+zoom*4,fever?'#ff9a1c':'#ffe14d','center',900,fever?'#ff5a1c':'#c23bff')}
 c.globalCompositeOperation='lighter';for(const p of P){const a=cl(p.l/p.m*1.5);c.globalAlpha=a;c.strokeStyle=p.col;c.lineCap='round';c.lineWidth=p.r*.9;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);c.stroke();const r=p.r*3.6;c.drawImage(spr(p.col),p.x-r,p.y-r,r*2,r*2)}c.globalAlpha=1;for(const b of BO)drawBolt(b);c.globalCompositeOperation='source-over';
 if(flash>.02){c.globalAlpha=flash*(CALM?.25:.7);c.fillStyle=fcol;c.fillRect(0,0,VW,VH);c.globalAlpha=1}
 if(S!=='title'&&S!=='end')for(let i=0;i<3;i++){const x=VW/2+(i-1)*30,y=33+SA,on=i<life,p=i===life?lz:0;lum(x,y,on?24:12,on?'#ffd83d':'#ff3a2a',on?.75:.25+p);c.fillStyle=on?'#fff6c8':'#4a2430';c.beginPath();c.moveTo(x+3,y-12);c.lineTo(x-7,y+2);c.lineTo(x-1,y+2);c.lineTo(x-3,y+12);c.lineTo(x+7,y-3);c.lineTo(x+1,y-3);c.closePath();c.fill()}
 if(hint&&!TX.length)txt(hint.s,VW/2,S==='stage'?fy(.7):fy(.13),min(31,VW*.072)*(1+.04*sin(now*6)),'#f6c8ff','center',900,'#c23bff');
 for(const x of TX){const u=1-x.l/x.m;c.globalAlpha=cl(x.l/x.m*2.4);txt(x.s,VW/2,fy(x.y),x.sz*min(1,SH/760)*(S==='stage'&&!fin?min(1,VW/430):1)*(u<.12?lerp(1.9,1,u/.12):1+.05*sin(u*PI)),x.col,'center',900,x.col);c.globalAlpha=1}}
let SA=0;
let lt=0;function frame(ms){requestAnimationFrame(frame);const raw=(ms-lt)/1000,dt=min(.05,max(.001,raw));lt=ms;if(ac&&ac.state==='suspended'&&S!=='title')return draw();
 /* 遅い端末では、光の細かさを自動で下げる */
 if(raw<.2&&S!=='title'){PERF.n++;PERF.s+=raw;if(PERF.n>=75){if(PERF.s/PERF.n>.0235)FX.lower();PERF.n=PERF.s=0}}
 if(stop>0){stop-=raw;if(S==='clip'&&clip)clip.t+=dt;now+=dt;fade(dt);seq();return draw()}
 now+=dt;
 if(S==='title'){const u=(now*13)%40;f=1138+(u<20?u:40-u);dirF=1}else if(S==='clip')clipStep();else if(S==='wait')waitStep();else if(S==='slot')slotStep();else if(S==='echo')echoStep();else if(S==='tune')tuneStep(dt);else if(S==='crank')crankStep(dt);else if(S==='jump')jumpStep();else if(S==='hold')holdStep();else if(S==='stage')stageStep(dt);else if(S==='enc')encStep();else if(S==='end'){const z=((now-endT)*12)%30;f=1183+(z<15?z:30-z)}
 EY+=((S==='end'?EYt:0)-EY)*(1-Math.exp(-dt*(S==='end'?4:30)));if(L2T&&now>=L2T.t){const g=L2T;L2T=null;if(S===g.s)g.fn()}
 seq();if(S==='crank'||S==='hold'&&f>999&&f<1039)fine(f,12);else show(f);
fade(dt);draw(dt)}
function fade(dt){const E=FX.u,k=(v,r)=>v*Math.exp(-dt*r);shake=k(shake,9);if(shake<.3)shake=0;flash=k(flash,9);zoom=k(zoom,6);lz=k(lz,2);lz3=k(lz3,2.5);E.rays=k(E.rays,4.5);E.chroma=k(E.chroma,7);E.red=k(E.red,3.6);if(E.red<.01)E.red=0;E.glitch=E.glitch>.03?k(E.glitch,5):0;E.edge=k(E.edge,3.4);E.exp=k(E.exp,6);E.glow=.45+(S==='stage'?heat*.08-.2:0)+k(E.glow-.45-(S==='stage'?heat*.08-.2:0),5);const D2=S==='dead'?.86:S==='end'?.25:S==='title'?.1:0;E.dark+=(D2-E.dark)*(1-Math.exp(-dt*(S==='dead'?3:8)));E.sat+=((S==='dead'?.15:1.08)-E.sat)*(1-Math.exp(-dt*5));FX.step(dt);
 padA=k(padA,9);padE=k(padE,5);for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.vy+=(p.g??420)*dt;p.vx*=1-dt*1.2;p.x+=p.vx*dt;p.y+=p.vy*dt}for(let i=BO.length-1;i>=0;i--)if((BO[i].l-=dt)<=0)BO.splice(i,1);for(let i=TX.length-1;i>=0;i--)if((TX[i].l-=dt)<=0)TX.splice(i,1)}
/* ---------- 読みこみ ---------- */
const go=$('#go');let ixs=null;const get1=async n=>{await pack(n,ixs[n]);PK.add(n)};
async function load(){go.disabled=true;go.textContent=t('準備中');try{ixs=ixs||await(await fetch('assets/index.json?v=1')).json();if(!lt)requestAnimationFrame(frame);
  const tick=setInterval(()=>{if(PK.has('p1'))clearInterval(tick);else go.textContent=`${t('準備中')} ${min(99,floor(GOT/ixs.p1.size*100))}%`},80);
  try{await Promise.all([get1('p1'),...SN[0].map(n=>RAW[n]||grab(n))])}catch(e){clearInterval(tick);throw e}
  go.textContent=t('スタート');go.disabled=false;go.onclick=begin;rest()}catch(e){console.error(e);go.textContent=t('読みこめませんでした。もう一度');go.disabled=false;go.onclick=load}}
/* 残りは、遊んでいるあいだに順番に取ってくる */
async function rest(){for(const[i,p]of PN.slice(1).entries()){await Promise.all(SN[i+1].map(n=>keep(()=>grab(n))));await keep(()=>get1(p))}}
let bg=false;async function begin(){if(bg)return;bg=true;try{audio();ac.resume();await Promise.all(Object.keys(RAW).map(dec))}catch(e){console.error(e)}bg=false;start()}
$('#ag').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();start()};
BX.k=.66;$('#rv').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();revive()};fit();SA=parseFloat(getComputedStyle($('#top')).paddingTop)-8||0;load();
window.__g={get s(){return S},get f(){return lastF},get want(){return curF},get score(){return score},get part(){return part},T,LAT,M,gate,get ec(){return ec},get tn(){return tn},get ck(){return ck},get jt(){return jt},get et(){return et},NT:()=>NT,get cu(){return cu},get FT(){return FT},FL,W0,CY0,TU,get life(){return life},get lay(){return lay},get hits(){return hits},get shk(){return shk},get fin(){return fin},get vOn(){return vOn},FX,DN,PK,fy,fx,BM,get ac(){return ac}};
