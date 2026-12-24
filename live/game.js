'use strict';
/* 動画の最後、三人のライブを、そのまま遊ぶ。番号 f は動画のコマ（1秒30コマ）。live/build.py が作る */
const $=q=>document.querySelector(q),{min,max,abs,floor,ceil,sin,cos,PI,random,hypot,round}=Math,TAU=PI*2;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+random()*(b-a);
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,JA=(new URLSearchParams(location.search).get('lang')||navigator.language||'ja').startsWith('ja');
const L=JA?{}:{'準備中':'Loading','スタート':'START','もう一回':'PLAY AGAIN','チャンネル登録':'SUBSCRIBE','👍 いいね！':'👍 LIKE','元の動画へ':'The video','YouTubeが ひらきます':'Opens YouTube','光を ためています…':'Charging the light…','ぴったり！':'PERFECT!','いいね！':'GOOD!','ミス！':'MISS!','停電！':'BLACKOUT!','ここから もう一回':'RETRY FROM HERE','工場の電気が 落ちてしまった…':'The factory lost its power…','はやい！':'TOO EARLY!','おそい！':'TOO LATE!','点':'','読みこめませんでした。もう一度':'Could not load. Retry',
'輪が 閉じたら 下へはじけ！':'Flick DOWN as each ring closes!','3枚 そろった！':'ALL 3 COINS IN!','光を おなじ色の なかまへ はじけ！':'Flick each light to its color!','つぎは はやいぞ！':'Faster this time!','もっと はやく！':'EVEN FASTER!','ちがう！':'WRONG WAY!','さいごは 上へ はじけ！':'Last one: flick UP!','ライブ スタート！':'SHOWTIME!',
'青い光は タップ！':'BLUE: tap!','黄色い光は はじけ！':'YELLOW: flick!','紫の光は 長押し！':'PURPLE: hold!','3人 いっしょに！':'ALL TOGETHER!','ラストスパート！':'FINAL STRETCH!','タップ':'TAP','はじく':'FLICK','長押し':'HOLD','そのまま':'KEEP','のびた！':'LOVELY!','はじくと もっと鳴る！':'Flick it, louder!',
'青の光が 消えた！':'BLUE went dark!','黄の光が 消えた！':'YELLOW went dark!','紫の光が 消えた！':'PURPLE went dark!','青が もどった！':'BLUE is back!','黄が もどった！':'YELLOW is back!','紫が もどった！':'PURPLE is back!','3人 全開！！':'FULL POWER!!',
'連打！！':'TAP TAP TAP!!','押したまま ためて…':'HOLD to charge…','上へ はなて！！':'FLICK UP!!','まだ 終わらない！':'NOT OVER YET!','3・2・1で 上へ はじけ！':'Flick UP after 3, 2, 1!','3人が たすけてくれた！':'THE BAND SAVED YOU!',
'最高のライブ！':'What a show!','いいライブ！':'Great show!','もう少し！':'Almost there!','ドラム':'DRUMS','ギター':'GUITAR','ボーカル':'VOCALS','歌':'VOCALS','青':'BLUE','黄':'YELLOW','紫':'PURPLE'};
const t=s=>L[s]??s;
if(!JA){$('#de h1').textContent=t('停電！');$('#de p').textContent=t('工場の電気が 落ちてしまった…');$('#rv').textContent=t('ここから もう一回');document.documentElement.lang='en';document.title='Coin Factory LIVE: 3-Coin Live | KEIKI LAB';$('#ti h1').textContent='COIN FACTORY LIVE';$('#sb span').textContent=t('チャンネル登録');$('#sb small').textContent=t('YouTubeが ひらきます');$('#yt span').textContent=t('👍 いいね！');$('#yt small').textContent=t('元の動画へ');$('#ag').textContent=t('もう一回')}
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
const RAW={},DN=new Set(),A='../../assets/',Y='../../yellow/assets/',U='../../purple/assets/',SN=[[A+'slot.mp3',A+'k.wav',A+'h.wav',A+'s.wav',A+'c.wav'],[A+'scan.mp3',A+'open.mp3',A+'k2.wav',A+'s2.wav',A+'o.wav',U+'pur.wav','cd0.wav','cd1.wav','cd2.wav','cd3.wav'],[A+'l1.wav','lk.wav','lg.wav',A+'rise.mp3','cu0.wav','cu1.wav','cu2.wav','cu3.wav'],[A+'l3.wav',U+'hmy.wav',A+'fin.mp3',Y+'gtch.wav']];
const dec=n=>{const a=RAW[n];delete RAW[n];return new Promise((y,x)=>{const p=ac.decodeAudioData(a,y,x);p&&p.catch&&p.catch(x)}).then(b=>{SB[n.split('/').pop().split('.')[0]]=b}).catch(e=>console.error(n,e)).then(()=>DN.add(n))};
const nap=ms=>new Promise(r=>setTimeout(r,ms));
/* 途中で通信が切れても、間をあけて取り直す */
async function keep(fn){for(let i=0;;i++)try{return await fn()}catch(e){console.warn(e);await nap(min(6000,600*2**i))}}
async function grab(n){const r=await fetch('assets/'+n+'?v=7');if(!r.ok)throw Error(n);RAW[n]=await r.arrayBuffer();if(ac)await dec(n)}
/* その場面の分（k番目の束まで）がそろうまで待つ */
const PK=new Set(),PN=['p1','p2','p3','p4'];let wt=null;
/* 最後の束は、本番の8小節目から順に使う。残りがそれまでに届く速さなら、待たずに始める */
let LT0=0;const rest4=()=>{if(PK.has('p4'))return 0;if(!PK.has('p3'))return 99;const b=ixs.p1.size+ixs.p2.size+ixs.p3.size;return(ixs.p4.size-max(0,GOT-b))/max(5e4,GOT/max(1,(performance.now()-LT0)/1000))};
const ready=k=>{for(let i=1;i<=k+1;i++)if(!PK.has('p'+i)&&!(i===4&&rest4()<12))return false;return !ac||SN.slice(0,k+1).flat().every(n=>DN.has(n))};
function when(k,fn){if(ready(k))return fn();wt={k,fn,g:GOT,need:PN.slice(0,k+1).reduce((a,n)=>a+ixs[n].size,0)};S='wait'}
function waitStep(){if(ready(wt.k)){const w=wt;wt=null;guide(null);return w.fn()}wt.u=cl((GOT-wt.g)/max(1,wt.need-wt.g));guide('光を ためています…')}
function sp(n,at=0,g=1,r=1){if(!ac||!SB[n])return null;if(n.length<3)g*=.58;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SB[n];s.playbackRate.value=r;q.gain.value=g;s.connect(q);q.connect(out);s.start(at);return s}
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
/* 曲の進行。太鼓は1打ずつ鳴らし、自分がたたく分は空けておく。ほかは楽器ごとの4小節の輪 */
const B=.45,BAR=1.8;const M={on:false,t0:0,next:0,s0:0,stage:false,lv:0};
let BS=[],OWN=new Set();const BN=['l1','lk','lg','l3','hmy'],vol=[0,0,0,0,0];
function bandOn(s0,ph=0){if(!ac)return;const at=max(T()+.03,s0);bandOff(at);BN.forEach((n,i)=>{if(!SB[n])return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SB[n];s.loop=true;q.gain.value=vol[i];s.connect(q);q.connect(out);s.start(at,(((ph*BAR+at-s0)%7.2)+7.2)%7.2);BS.push({s,q,i})})}
function bandOff(at=0){for(const b of BS)try{b.s.stop(at)}catch(e){}BS=[]}
function band(v,k=.06){for(let i=0;i<5;i++)vol[i]=v[i]||0;const n=T();BS.forEach(x=>x.q.gain.setTargetAtTime(vol[x.i],n,k))}
function groove(lv=0){M.on=true;M.stage=false;M.lv=lv;M.t0=T()+.1;M.next=M.t0}
const nextBar=d=>M.t0+ceil((T()+d-M.t0)/BAR)*BAR,nextBeat=d=>M.t0+ceil((T()+d-M.t0)/B)*B;
function seq(){if(!M.on)return;const n=T();while(M.next<n+.14){const i=round((M.next-M.t0)/(B/4)),j=((i%16)+16)%16,at=max(n,M.next);
  if(M.stage){const bar=floor(i/16),a=lit(0),me=OWN.has(i);
   if(bar<0){if(i>=-8)sp(i<-4?'s':'s2',at,.3+(i+8)*.09)}
   else if(bar===END-2){if(j%4===0)sp('k',at,.85);if(j%2)sp('h',at,.2+j*.03)}
   else if(bar===END-1){sp(j<8?'s':'s2',at,.14+j*.05);if(j%4===0)sp('k',at,.6)}
   else if(bar<END){if(a<.25){if(j%4===0)sp('h',at,.4)}else{const g=a*(bar>2&&bar<7?.7:1);
     if(!me){if([0,4,7,8,11,12].includes(j))sp(j===7||j===11?'k2':'k',at,([7,11].includes(j)?.5:.9)*g);if(j===4||j===12)sp('s2',at,.8*g)}
     if(j%2===0)sp(j%4===2?'o':'h',at,.45*g);else if([5,11,15].includes(j))sp('h',at,.2*g);if((bar===6||bar===14||bar===18)&&j>=12&&!me)sp('s',at,.35+(j-12)*.13)}}}
  else{const v=M.lv;if(v?j%4===0:j%8===0)sp('k',at,.75);if(j%4===0)sp('h',at,.4);if(v>1&&(j===4||j===12))sp('s2',at,.6);if(v>2&&j%4===2)sp('o',at,.4)}
  M.next+=B/4}}
/* 紫のひと声（光が届いた時） */
function ah(m,d,g=.8){if(!ac||!SB.pur)return;const s=ac.createBufferSource(),q=ac.createGain(),n=T();s.buffer=SB.pur;s.loop=true;s.playbackRate.value=2**((m-67)/12);q.gain.setValueAtTime(0,n);q.gain.linearRampToValueAtTime(g,n+.03);q.gain.setTargetAtTime(0,n+d,.09);s.connect(q);q.connect(fxo);s.start(n);s.stop(n+d+.6)}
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
let ease=0,ds='';/* 本番で停電した回数だけ、次の判定が甘くなる */
function blackout(){ds=S;if(S==='stage')ease=min(3,ease+1);dead=now;S='dead';guide(null);ban=null;humOff();M.on=false;bandOff();NT=[];FG.clear();if(ac)slide(420,30,T(),1.3,.3,'sawtooth');$('#de').classList.add('on')}
function revive(){$('#de').classList.remove('on');life=3;if(ds==='stage')cpBack();else score=max(0,score-300);add(0);FX.u.dark=0;if(ac){hiss(T(),.6,200,6000,.3);bell(NOTE[0],T()+.25);bell(NOTE[4],T()+.35)}FX.u.exp=.8;back&&back()}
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
/* 0=青（ドラム・タップ） 1=黄（ギター・はじく） 2=紫（歌・長押し） */
const MC=['#39b8ff','#ffd23a','#dd6bff'],MW=['#bfe8ff','#fff0b0','#ffd0ff'],MN=['ドラム','ギター','ボーカル'],WHO=['青','黄','紫'],DO=['タップ','はじく','長押し'],MP=[[.25,.5],[.765,.5],[.5,.42]],EV=[[.1,.65,1],[1,.75,.12],[.85,.3,1]];
let pw=[0,0,0],bl=[0,0,0],padA=0,padE=0,lz3=0;/* pw=それぞれの光の強さ bl=光が届いた瞬間のまぶしさ */
const lit=k=>cl((pw[k]-.02)/.2);
const FG=new Map();let kd=false;const held=()=>FG.size>0||kd;
const CI=['blue','yellow','purple'].map(n=>{const i=new Image();i.src='../assets/c_'+n+'.webp';return i});
/* 名前の帯。だれの番かを、大きく見せる */
let ban=null;const banner=(k,s,l=1.15)=>{ban={k,s:t(s),t:now,l};$('#say').textContent=t(s)};
function start(){KEEP.clear();FG.clear();life=3;score=0;add(0);part={press:0,light:0,drum:0};heat=0;bandOff();vol.fill(0);pw=[0,0,0];fin=null;sd=cn=ban=null;LT=L2T=null;EYt=0;ease=0;FX.u.dark=0;FX.u.mem[3]=0;NT=[];if(BX.k<.99){BX.go=now;hiss(T(),.7,300,7000,.35);slide(70,300,T(),.6,.25);FX.u.rays=2.5;FX.u.chroma=CALM?0:.08}M.on=false;M.stage=false;$('#ti').classList.remove('on');$('#re').classList.remove('on');$('#top').classList.add('on');guide(null);play(1450,1469,coinIn,1.15);clip.nx=[190,191,192,193,194];dive(.5,.42,.62)}
let DV=null;function dive(x,y,d){if(!CALM)DV={x,y,t:now,d}}
/* 少し間をおいて次へ。later2 は、同じ場面のままの時だけ動く */
let LT=null,L2T=null;function later(d,fn){LT={t:now+d,fn}}
function later2(d,fn){L2T={t:now+d,fn,s:S}}
function holdStep(){if(LT&&now>=LT.t){const g=LT.fn;LT=null;g()}}
/* 1. 3枚のコイン：1拍ずつ閉じる輪に合わせて、青→黄→紫と下へはじく。映像の3枚は、もともと1拍おきに入っていく */
const CX=[.17,.5,.835],CF=i=>204+12*i,CB=[194,209,220],CW=.23;let cn=null,cs=0;
function coinIn(){back=coinIn;S='coin';free=true;KEEP.clear();for(const k of[190,191,192,193,194,195,196,208,209,210,219,220,221])KEEP.add(k);groove(0);cn={i:0,go:[0,0,0]};f=190;coinSet(.2)}
function coinSet(d=.1){cn.i0=cn.i;cn.t=nextBeat(d+3*B);cn.wt=0;guide('輪が 閉じたら 下へはじけ！')}
const ctime=i=>cn.t+(i-cn.i0)*B;
function coinStep(dt){const q=cn,x=T()-LAT(),tk=floor((x-q.t)/B+.001);dirF=1;for(const k of KEEP)need(k);
 if(q.i<3){const b=(x-ctime(q.i))/B,idle=CB[q.i]-(1.5-1.5*cos(now*5));let g=CF(q.i)+12*b;if(q.wt||q.i===q.i0&&g<CB[q.i])g=idle;f=g>f&&g-f<14&&!q.wt?min(g,f+dt*52):g;f=min(f,CF(q.i)-1);
  if(!q.wt&&tk!==cs&&tk>=-3&&tk<0){cs=tk;beep(520+(tk+3)*60,0,.07,.1,'square');zoom=max(zoom,.25)}
  if(!q.wt&&x>ctime(q.i)+CW+.03)coinNG('おそい！')}
 else{f=min(238,f+dt*(f<232?40:26));if(!q.dn&&f>=236){q.dn=1;later2(max(.02,nextBeat(.1)-T()),()=>when(1,run3))}}}
function coinNG(s){const i=cn.i;cn.wt=1;if(!slip(s,fx(CX[i]),fy(.44)))later2(.85,()=>coinSet())}
function coinGo(){const q=cn;if(!q||q.i>2||q.wt)return;const i=q.i,d=T()-LAT()-ctime(i)-.035;if(d<-.75)return;if(abs(d)>CW)return coinNG(d<0?'はやい！':'おそい！');const p=abs(d)<.085,s=p?300:180,x=fx(CX[i]),y=fy(.46);add(s);part.press+=s;q.i++;q.pf=(q.pf||0)+p;sp('slot',0,.95);sp('k',0,1);bell(NOTE[[0,2,4][i]],T(),.2,.6);f=max(f,CF(i));
 FX.u.edge=p?1.1:.7;FX.u.ec=EV[i];FX.u.rays=max(FX.u.rays,1);FX.u.rx=CX[i];FX.u.ry=.46;zoom=max(zoom,.7);shake=max(shake,CALM?0:7);boom(x,y,p?34:18,[MC[i],'#fff'],p?430:300);if(!CALM)FX.wave(x,y,p?30:18,900);for(let k=0;k<3;k++)zap(x,y,x+rnd(-90,90),y+rnd(40,170),MC[i],.24);buzz(18);TX.length=0;TX.push({s:t(p?'ぴったり！':'いいね！'),col:p?'#ffe14d':'#7fe3ff',y:.2,sz:p?42:34,l:.4,m:.4});
 if(q.i>2){guide(null);win(q.pf>1,fx(.5),fy(.46));TX.length=0;say('3枚 そろった！','#ffe14d',.2,46,1);flash=.35;fcol='#fff'}}
/* 光が3本、工場を走る。1拍ずつ切りかえる */
function run3(){cn=null;humOn();sp('scan',0,.8);const R=[[277,290],[546,559],[873,886]];const go1=i=>{if(i>2){humOff();return when(1,sendIn)}const[a,b]=R[i];sp('k',0,1.1);bell(NOTE[[4,5,7][i]],T(),.12,.5);play(a,b,()=>go1(i+1),1.04);clip.run=1;clip.m=i;clip.nx=i<2?[0,1,2,3].map(k=>R[i+1][0]+k):[1223,1224,1225,1226];FX.u.edge=.9;FX.u.ec=EV[i];FX.u.rays=1.6;FX.u.rx=FX.u.ry=.5;zoom=1};go1(0)}
/* 2. 暗い舞台で、光を同じ色の仲間へはじく。左=青 上=紫 右=黄 */
let sd=null;const SL=[2.9,1.85,1.4],SB2=[.45,.75,1];
function sendIn(){back=()=>{if(!M.on)groove(max(1,sd?sd.r:1));sendSet(sd?min(2,sd.r):0)};S='send';free=true;pw=[0,0,0];FX.u.mem[3]=1;KEEP.clear();for(let k=1223;k<1230;k++)KEEP.add(k);sd=null;M.lv=1;sp('open',0,.6);FX.u.exp=-.5;sendSet(0)}
const mixUp=n=>{const o=[];while(o.length<n){const p=[0,1,2].filter(k=>k!==o[o.length-1]),m=o.length<3?p.filter(k=>!o.includes(k)):p;o.push(m[floor(random()*m.length)])}return o};
function sendSet(r){if(r>2)return when(3,()=>{S='send';sd={r:3,q:[3],k:-1,st:'gap',t:now+.25,c:3};guide('さいごは 上へ はじけ！')});S='send';sd={r,q:r?mixUp([0,4,5][r]):[0,2,1],k:-1,st:'gap',t:now+(r?.5:.7),c:0};guide(['光を おなじ色の なかまへ はじけ！','つぎは はやいぞ！','もっと はやく！'][r])}
function sendStep(){const q=sd,z=(now*9)%12;f=1223+(z<6?z:12-z);for(const k of KEEP)need(k);
 if(q.st==='gap'&&now>=q.t){if(!q.re)q.k++;q.re=0;if(q.k>=q.q.length)return sendSet(q.r+1);q.c=q.q[q.k];q.st='ball';q.t=now;q.tm=T();q.lim=(SL[q.r]||99)*(1+(q.sl||0)*.25);bell(NOTE[q.c>2?8:[0,2,4][q.c]],T(),.12,.35);sp('h',0,.5);zoom=max(zoom,.2)}
 if(q.st==='ball'&&T()-q.tm>q.lim)return sendNG('おそい！');
 if(q.st==='fly'){const u=(now-q.t)/.24;if(!CALM){const[X,Y]=flyAt(cl(u));P.push({x:X,y:Y,vx:rnd(-60,60),vy:rnd(-20,140),l:.35,m:.35,g:0,r:rnd(1.6,3.6),col:MC[q.c]})}if(u>=1)arrive()}}
const flyAt=u=>{const q=pad(),m=MP[sd.c],x=fx(m[0]),y=fy(m[1]),v=1-u,cx=lerp(q.x,x,.5)+(x-q.x)*.55,cy=lerp(q.y,y,.35);return[v*v*q.x+2*v*u*cx+u*u*x,v*v*q.y+2*v*u*cy+u*u*y]};
function sendNG(s){const q=sd,p=pad();q.st='gap';q.t=now+.8;q.re=1;q.sl=(q.sl||0)+1;slip(s,p.x,p.y)}
/* a=はじいた向き（度。上が0、右が＋） */
function sendGo(a){const q=sd;if(!q||q.st!=='ball'||abs(a)>150)return;if(q.c>2){if(abs(a)<80)launch();return}const ok=q.c===2?abs(a)<42:q.c?a>13:a<-13;if(!ok){q.w=a<-28?0:a>28?1:2;const w=MP[q.w],p=pad();zap(p.x,p.y,fx(w[0]),fy(w[1]),'#ff4a3a',.3,2);return sendNG('ちがう！')}
 q.st='fly';q.t=now;q.p=T()-q.tm<[1.2,.95,.8][q.r];padA=1;hiss(T(),.24,900,6000,.3,1.4);beep(700+q.c*160,0,.1,.07);buzz(12)}
function hitMember(k,p,big){const m=MP[k],X=fx(m[0]),Y=fy(m[1]);bl[k]=1;boom(X,Y,big?40:p?30:16,[MC[k],MW[k]],p?420:300);if(!CALM)FX.wave(X,Y,p?26:16,900);FX.u.rays=max(FX.u.rays,p?1.2:.7);FX.u.rx=m[0];FX.u.ry=m[1];FX.u.ec=EV[k];FX.u.edge=max(FX.u.edge,p?.9:.55);zoom=max(zoom,p?.7:.45);shake=max(shake,CALM?0:p?6:4)}
function arrive(){const q=sd,k=q.c,p=q.p,s=(p?180:110)+q.r*30;add(s);part.light+=s;pw[k]=max(pw[k],SB2[q.r]);hitMember(k,p);if(k===0){sp('k',0,1.1);sp('s2',0,.9);sp('c',0,.35)}else if(k===1)sp('cd'+q.r%4,0,.85);else ah([71,74,76][q.r],.32);bell(NOTE[5+q.r],T(),.08,.6);
 TX.length=0;TX.push({s:t(p?'ぴったり！':'いいね！'),col:p?'#ffe14d':'#7fe3ff',y:.2,sz:p?38:30,l:.4,m:.4});q.st='gap';q.t=now+[.22,.12,.05][q.r];
 if(q.k+1>=q.q.length){M.lv=q.r+2;if(!BS.length&&SB.l1)bandOn(nextBar(.05));band([[.5],[.6,.4],[.75,.55,.6]][q.r]);if(q.r<2){[0,2,4].forEach((z,i)=>bell(NOTE[z+q.r+1],T()+.06*i,.13,.8));FX.u.exp=max(FX.u.exp,.25)}}}
/* まとめて3人へ。ここから本番 */
function launch(){const p=pad();add(500);part.light+=500;guide(null);life=3;M.on=false;bandOff();pw=[.5,.5,.5];sp('rise',0,.9);sp('k',0,1.2);win(true,p.x,p.y);TX.length=0;[0,1,2].forEach(k=>{const m=MP[k];zap(p.x,p.y,fx(m[0]),fy(m[1]),MC[k],.5,2);hitMember(k,true,true)});flash=.4;fcol='#fff';sd=null;stageIn(T()+2*B+.12,0)}
/* 3. 本番。b=タップ y=はじく p=長押し（数字は16分の位置、:のあとは長さ） */
const END=21,CT=['','b0 b4 b8 b12','b0 b4 b8 b10 b12','y0 y8','y0 y4 y8','p0:13','p0:10',
 'b0 b4 y8','b0 b4 y8','b0 b4 p8:5','y0 p4:5 b12',
 'b0 b2 b4 y8 y12','b0 b2 b4 p8:5','p0:5 b8 y12','y0 b4 b6 b8 y12',
 'b0 b2 y4 b8 b10 y12','b0 b2 y4 b8 y12','p0:5 b8 b10 y12','y0 b4 b6 p8:5'];
/* 映す絵。w=三人 b,y,p=ひとりの寄り。2文字は前半と後半 */
const CAM='w b b y y p p w w w w by bp pw w w w w w w w'.split(' '),WB=b=>b<7?0:b<11?7:b<15?11:b<19?15:17,CPS=[0,7,15];
let NT=[],FT=0,combo=0,hits=0,mis=0,fever=false,fin=null,cp=0,snap=null,hk=[0,0,0],ck=[0,0,0],arm=null,sh=null,mash=0,chg=0,cue=0,vOn=0,lx=0,stT=0,vw='w',fl=0,hs=0,tok=[0,0,0];
const win_=k=>[.15,.19,.22][k]+ease*.03;
/* from=何小節目から始めるか（停電のあとは、その手前から） */
function stageIn(s0,from=0){S='stage';back=()=>{stageIn(T()+.35-max(0,cp-1)*BAR,cp)};cp=from;M.on=true;M.stage=true;M.s0=M.t0=s0;const n=T(),i0=ceil((max(n+.03,s0-2*B)-s0)/(B/4)-1e-6);M.next=s0+i0*(B/4);NT=[];OWN=new Set();CT.forEach((b,i)=>{if(i<from||!b)return;for(const q of b.split(' ')){const k='byp'.indexOf(q[0]),[a,l]=q.slice(1).split(':');NT.push({k,t:s0+i*BAR+ +a*B/4,len:(+l||0)*B/4,b:i,j:0,g:0});if(!k)OWN.add(i*16+ +a)}});
 FT=s0+END*BAR;arm=sh=null;mash=chg=0;mis=0;fever=false;fin=null;vOn=0;stT=-99;lx=n-LAT();vw='w';KEEP.clear();FX.u.mem[3]=1;cue=from?CUE.findIndex(q=>q[0]>=from-.65):0;if(cue<0)cue=CUE.length;
 if(from){combo=0;pw=[.55,.55,.55]}else{combo=0;hk=[0,0,0];ck=[0,0,0];tok=[0,0,0];snap=null;hits=0}
 vol.fill(0);bandOn(max(s0,n+.05),1+(max(s0,n+.05)-s0)/BAR)}
function save(){snap={score,part:{...part},hk:[...hk],ck:[...ck],hits}}
function cpBack(){if(snap){score=snap.score;part={...snap.part};hk=[...snap.hk];ck=[...snap.ck];hits=snap.hits}else{score=max(0,score-part.drum);part.drum=0}}
/* 進行の合図 [小節, すること] */
const CUE=[[0,()=>{say('ライブ スタート！','#ffe14d',.2,min(52,VW*.13),1.1);flash=.6;fcol='#fff';sp('c',0,.8);FX.u.rays=2.2;FX.u.rx=.5;FX.u.ry=.42;FX.u.exp=.5;zoom=1;for(let i=0;i<7;i++)zap(rnd(0,VW),0,rnd(.1,.9)*VW,fy(.55),MC[i%3],.4);boom(fx(.5),fy(.5),60,CONF,460)}],
 [.4,()=>{banner(0,'ドラム');guide('青い光は タップ！')}],[2.4,()=>{banner(1,'ギター');guide('黄色い光は はじけ！')}],[4.45,()=>{banner(2,'ボーカル');guide('紫の光は 長押し！')}],
 [6.45,()=>{banner(3,'3人 いっしょに！',1.3);guide(null)}],[14.5,()=>{banner(3,'ラストスパート！')}],
 [18.72,()=>{say('連打！！','#7fd4ff',.2,min(64,VW*.16),1.2);if(ac)hiss(T(),1.9,300,8000,.2)}],[18.9,()=>bandOn(M.s0+(END-2)*BAR,2)],[19.76,()=>{say('押したまま ためて…','#ffb8ff',.2,min(44,VW*.1),1.25)}],[20.5,()=>{say('上へ はなて！！','#ffe14d',.2,min(56,VW*.135),1)}]];
/* 手元の輪 */
const pad=()=>{const r=min(VW*.145,VH*.078);return{x:VW/2,y:min(VH-r*1.42-14,Y0+SH-r*1.5),r}};
const SRC=[[.245,.615],[.765,.6],[.5,.5]],CTL=[[.04,.83],[.96,.83],[.5,.7]],AP=1.15;
const lane=(k,u)=>{const q=pad(),e=cl(u,0,1.16)**1.45,v=1-e,s=SRC[k],m=CTL[k];return[v*v*fx(s[0])+2*v*e*fx(m[0])+e*e*q.x,v*v*fy(s[1])+2*v*e*min(fy(m[1]),q.y-q.r*.3)+e*e*q.y,lerp(.17,1,e)]};
/* その子が、いま画面のどこにいるか */
const at=k=>vw==='w'?MP[k]:vw==='byp'[k]?[[.45,.6],[.36,.56],[.55,.5]][k]:[[-.06,.5],[1.06,.5],[.5,-.03]][k];
const xn=()=>T()-LAT(),mashing=x=>x>FT-2*BAR-.13&&x<FT-BAR-.32,FW=x=>!fin&&x>FT-.18&&x<FT+.25;
function press(id,X,Y){const x=xn();padA=1;if(fin)return;if(mashing(x))return mashHit();if(x>FT-BAR-.32)return;let b=null,d=9;for(const n of NT){if(n.j||n.hd)continue;const e=n.k===2?(x<n.t?n.t-x:x<n.t+n.len*.6?(x-n.t)*.45:9):abs(n.t-x);if(e<=win_(n.k)&&e<d){b=n;d=e}}
 if(!b){sp('h',0,.45);return}if(b.k===0)return hit(b,d);if(b.k===1){arm={n:b,id,t:x,d};return}
 b.hd=1;b.hp=abs(b.t-x)<.1;const q=pad();boom(q.x,q.y,14,[MC[2],MW[2]],260,-PI,0);if(!CALM)FX.wave(q.x,q.y,12,700);bell(NOTE[4],T(),.06,.3);buzz(10)}
/* はじいた瞬間。dy=上下の向き */
function flick(id,dy){const x=xn();if(fin)return;if(x>FT-BAR-.3){if(FW(x)&&dy<0)finale();return}let b=null,d=9;for(const n of NT){if(n.j||n.k!==1)continue;const e=abs(n.t-x+.035);if(e<=win_(1)&&e<d){b=n;d=e}}arm=null;if(b){b.up=dy<0;hit(b,d)}}
function tally(n,p){ck[n.k]++;if(p>0){const v=p>1?1:.6;hk[n.k]+=v;hits+=v}}
function power(k,d){const a=pw[k],was=a<.2;pw[k]=cl(a+d,0,d>0&&xn()<M.s0+6.9*BAR?max(a,.8):1);const w=pw[k]<.2;if(was&&!w){bl[k]=1.4;TX.length=0;say(WHO[k]+'が もどった！',MC[k],.2,40,.8);[0,2,4].forEach((z,i)=>bell(NOTE[z+2],T()+i*.05,.12,.6))}else if(!was&&w){say(WHO[k]+'の光が 消えた！','#ff7a5a',.2,38,1);slide(300,60,T(),.5,.25,'sawtooth')}
 if(a<1&&pw[k]>=1){bl[k]=1.6;bell(NOTE[8],T(),.12,.9);const[X,Y]=at(k);boom(fx(X),fy(Y),26,[MC[k],'#fff'],380)}
 if(!fever&&pw.every(v=>v>=1)){fever=true;lz3=1;FX.u.exp=max(FX.u.exp,.35);FX.u.edge=1.4;FX.u.ec=[1,.72,.15];banner(3,'3人 全開！！',1.2);[4,6,8].forEach((z,i)=>bell(NOTE[z],T()+i*.05,.13,.9))}else if(fever&&pw.some(v=>v<.98))fever=false}
function hit(n,d,weak){const k=n.k,p=!weak&&d<[.062,.09,.1][k],q=pad(),m=at(k),X=fx(m[0]),Y=fy(m[1]);n.j=p?2:1;tally(n,n.j);tok[k]=1;combo++;const s=([100,130,0][k]*(p?1:.6))*(1+min(9,floor(combo/4))*.1)*(fever?1.5:1)|0;add(s);part.drum+=s;heat=min(1,heat+.045);
 const j=(round((n.t-M.s0)/(B/4))%16+16)%16,h=((n.b+1)%4+4)%4;if(k===0){sp(j%8===4?'s2':j%8===0?'k':'s',0,1.25);if(j%8===0)sp('o',0,.7);if(p)sp('c',0,.28);sh={k,j,b:n.b,t:T()}}else{sp((n.up?'cu':'cd')+h,0,weak?.4:p?1.15:.95);sh={k,j,b:n.b,t:T()};if(weak&&!fl){fl=1;guide('はじくと もっと鳴る！')}else if(!weak&&fl){fl=2;if(hint&&n.b>6)guide(null)}}
 power(k,(n.b<7?p?.08:.05:p?.09:.05)+(pw[k]<.2?.3:0));fly2(k,X,Y,p,q);
 const E=TX[0];if(!E||E.m<.7||E.l<.25){TX.length=0;TX.push({s:t(p?'ぴったり！':'いいね！'),col:p?'#ffe14d':'#7fe3ff',y:.2,sz:p?38:30,l:.4,m:.4})}bonus()}
function fly2(k,X,Y,p,q){zap(q.x,q.y-q.r*.6,X,Y,p?MW[k]:MC[k],.2,p?2:1);boom(X,Y,p?26:13,[MC[k],'#fff'],p?430:280);boom(q.x,q.y,p?14:7,[MC[k]],260,-PI,0);bl[k]=max(bl[k],p?.75:.45);if(!CALM)FX.wave(X,Y,p?17:10,800);FX.u.rays=max(FX.u.rays,p?.5:.25);FX.u.rx=(X-X0)/SW;FX.u.ry=(Y-Y0)/SH;zoom=max(zoom,p?.7:.4);shake=max(shake,CALM?0:p?5:3);FX.u.ec=EV[k];FX.u.edge=max(FX.u.edge,p?.42:.22);buzz(12)}
function bonus(){if(combo%10===0&&life<3){life++;bell(NOTE[8],T(),.18,1);boom(VW/2+(life-2)*30,33+SA,22,GOLD,220)}}
function holdEnd(n){const r=n.g/max(.05,n.len-.09),p=r>=.86,q=pad(),m=at(2),X=fx(m[0]),Y=fy(m[1]);if(r<.36)return missed(n);n.j=p?2:1;tally(n,n.j);tok[2]=1;combo++;const s=(p?220:120)*(1+min(9,floor(combo/4))*.1)*(fever?1.5:1)|0;add(s);part.drum+=s;heat=min(1,heat+.05);power(2,(n.b<7?p?.15:.09:p?.13:.08)+(pw[2]<.2?.3:0));fly2(2,X,Y,p,q);bell(NOTE[6],T(),.08,.5);
 const E=TX[0];if(!E||E.m<.7||E.l<.25){TX.length=0;TX.push({s:t(p?'のびた！':'いいね！'),col:p?'#ffe14d':'#7fe3ff',y:.2,sz:p?38:30,l:.45,m:.45})}bonus()}
function missed(n){n.j=-1;tally(n,0);combo=0;heat*=.5;padE=1;arm=arm&&arm.n===n?null:arm;const q=pad();if(n.b<7){power(n.k,-.14);FX.u.red=max(FX.u.red,.3);if(ac)slide(130,70,T(),.16,.16,'square');if(!tok[n.k]&&!hint)guide(['青い光は タップ！','黄色い光は はじけ！','紫の光は 長押し！'][n.k]);return}
 mis++;power(n.k,-(.34-ease*.05));if(mis%6===0){if(lose('ミス！',q.x,q.y))blackout()}else{FX.u.red=max(FX.u.red,.45);FX.u.glitch=max(FX.u.glitch,CALM?0:.35);if(ac)slide(130,70,T(),.18,.22,'square')}}
/* 連打：たたくたびに、青・黄・紫へ順に光が飛ぶ */
function mashHit(){mash++;const k=[0,2,1][mash%3],q=pad(),m=MP[k],X=fx(m[0]),Y=fy(m[1]),v=cl(mash/12),s=mash<=18?40:10;add(s);part.drum+=s;sp(['k','s','s2'][mash%3],0,.8+v*.35,1+v*.16);bell(NOTE[min(8,mash>>1)],T(),.05+.05*v,.22);zap(q.x,q.y-q.r*.5,X,Y,MC[k],.16);boom(X,Y,8+10*v,[MC[k],'#fff'],320);boom(q.x,q.y,6,[MC[k]],240,-PI,0);bl[k]=max(bl[k],.6+v*.5);zoom=max(zoom,.4+v*.9);shake=max(shake,CALM?0:3+v*6);FX.u.edge=max(FX.u.edge,.3+v*.5);FX.u.ec=EV[k];buzz(10);if(!CALM&&mash%3===0)FX.wave(X,Y,14+v*10,900)}
/* how: 0=本番 1=もう一度の機会で成功 2=三人が助ける */
function finale(how=0){const d=abs(xn()-FT),p=!how&&d<.1,s=how>1?0:how?500:(p?1500:1000)+round(chg*500);S='stage';guide(null);add(s);part.drum+=s;fin={t:T(),p,k:0,how,n:-1,at:how>1?1.6:.8};bandOff();M.on=false;pw=[1,1,1];sp('fin',0,1.1);sp('gtch',0,.9);sp('k',0,1.1);sp('c',0,.9);const X=fx(.5),Y=fy(.45);win(p,X,Y);flash=.75;fcol='#fff';TX.length=0;if(how>1)say('3人が たすけてくれた！','#9fe8ff',.2,46,1.5);else say(p?'ぴったり！':'いいね！','#ffe14d',.2,60,1);stop=.12;bl=[1.6,1.6,1.6];const q=pad();for(let i=0;i<3;i++)zap(q.x,q.y,fx(MP[i][0]),fy(MP[i][1]),MC[i],.5,2);for(let i=0;i<9;i++)zap(rnd(0,VW),0,rnd(.1,.9)*VW,fy(.6),MC[i%3],.5)}
const CONF=['#ffd83d','#39c6ff','#c46bff','#ff5d8f','#39ffb0'];
function finStep(){const k=T()-fin.t,z=((k-1.4)*11)%34;f=k<1.4?1446+k*18.5:1455+(z<17?z:34-z);FX.u.rays=max(FX.u.rays,.7);FX.u.rx=.5;FX.u.ry=.42;zoom=max(zoom,.2+min(.6,k*.4));if(k>fin.at&&!fin.a){fin.a=1;say('最高のライブ！','#ffe14d',.2,min(54,VW*.13),1.7);[4,6,8].forEach((z,i)=>bell(NOTE[z],T()+i*.07,.14,1.2))}
 const n=floor(k*6);if(n!==fin.n&&k<3.8){fin.n=n;boom(rnd(.08,.92)*VW,rnd(.05,.42)*VH,18,CONF,340,0,TAU,240)}if(k>4.1)finish()}
/* 絵：曲の時間から、映すコマを決める */
const BH={a:{0:[469,476],4:[498,503],2:[456,461]},b:{0:[483,488],4:[496,497],2:[489,492]}};
const VS=[[1137,1147,1136],[1122,1129,1121],[1129.5,1136,1129],[1200.5,1205,1199],[1205,1210,1199],[1210,1215,1199]],TN=[[],[[10,0],[12,1]],[[0,0],[4,1],[6,2],[10,0]],[[0,3],[3,4],[5,5],[8,3],[11,4],[13,5]]];
const segAt=u=>{const b=min(END-1,floor(u/BAR)),w=u/BAR-b,c0=CAM[b];return{b,w,v:c0[w>=.5&&c0[1]?1:0]}},bhit=(b,j)=>BH[b===1?'a':'b'][j%8===4?4:j%4===0?0:2],ytake=b=>b===4?[742,757]:[819,833];
function tone(b,w){const T4=TN[((b+1)%4+4)%4],x=w*16;let g=T4[0];for(const q of T4)if(q[0]<=x+.1)g=q;return{V:VS[g[1]],d:(x-g[0])*B/4}}
function view(u){if(u<0){vw='w';const z=(now*10)%12;return 1223+(z<6?z:12-z)}const{b,w,v}=segAt(u);if(v!==vw){vw=v;zoom=max(zoom,.8);FX.u.edge=max(FX.u.edge,.4);FX.u.exp=max(FX.u.exp,.16)}
 const s=sh&&sh.k==='byp'.indexOf(v)&&T()-sh.t<.62?sh:null,k=s?(T()-s.t)*30:0;
 if(v==='w'){let g=1230+(u-WB(b)*BAR)*30;if(!PK.has('p4'))while(g>=1284&&!(BL[floor(g)]&&BL[min(1445,floor(g)+6)]))g-=54;return g}
 if(v==='b'){const z=(u*14)%8;if(s&&k<15){const[a,e]=bhit(b,s.j);return min(e,a+k)}return 504+(z<4?z:8-z)}
 if(v==='y'){const[a,e]=ytake(b);if(s)return min(e,a+k*.95);const z=(now*5)%4,o=b===4?742:831;return o+(z<2?z:4-z)}
 const{V,d}=tone(b,w);return vOn>.4?min(V[1],V[0]+d*32):V[2]}
/* 次に映す絵と、次にたたく絵を、先に開いておく */
function ahead(u,x){if(u<0){for(let k=0;k<4;k++)need(1230+k);return}for(const d of[.12,.24,.36,.5]){const q=segAt(u+d);if(q.v===vw)continue;if(q.v==='w')for(let k=0;k<4;k++)need(floor(1230+(max(u+d,q.b*BAR+(q.w>=.5?.5:0)*BAR)-WB(q.b)*BAR)*30)+k);else if(q.v==='b')for(let k=504;k<509;k++)need(k);else if(q.v==='y'){const a=ytake(q.b);for(let k=0;k<3;k++){need(a[0]+k);need((q.b===4?742:831)+k)}}else{const g=tone(q.b,q.w).V;need(g[2]);for(let k=0;k<3;k++)need(floor(g[0])+k)}break}
 for(const n of NT){if(n.j||n.t<x-.2)continue;if(n.t>x+.55)break;const q=segAt(n.t-M.s0+.01);if(q.v==='b'&&!n.k){const h=bhit(q.b,round((n.t-M.s0)/(B/4))%16);for(let k=0;k<3;k++)need(h[0]+k)}else if(q.v==='y'&&n.k===1)for(let k=0;k<4;k++)need(ytake(q.b)[0]+k);else if(q.v==='p'&&n.k===2){const g=tone(q.b,q.w).V;need(g[2]);for(let k=0;k<4;k++)need(floor(g[0])+k)}}}
/* 楽器ごとの音量。光が消えた子の音は止まる */
function mixer(u){const b=floor(u/BAR),x=u+M.s0;let v=[.8,.62,1.5*lit(1),.55*lit(2),fever?.3:0];const own=NT.find(n=>n.k===2&&x>n.t-.06&&x<n.t+n.len+.02);
 if(b<0)v=[0];else if(b===0)v=[.8,.7,1.5,.75];else if(b<3)v=[.8,.22,0,0];else if(b<5)v=[.65,.3,0,0];else if(b<7)v=[.5,.5,0,0];else if(b===END-2)v=[.7,.35,.6,0];else if(b>=END-1)v=[.65,.6,.6,0,.25+.55*chg];
 if(own)v[3]=.05+1.05*vOn;else if(b===5||b===6)v[3]=0;else if(b>6&&b<END-2&&NT.some(n=>n.k===2&&n.t>x&&n.t<x+.35))v[3]*=.35;band(v,.02)}
function stageStep(dt){dirF=1;if(fin)return finStep();const x=xn(),u=x-M.s0,dx=cl(x-lx,0,.12),q=pad();lx=x;f=view(u);ahead(u,x);
 while(cue<CUE.length&&u/BAR>=CUE[cue][0])CUE[cue++][1]();
 const nb=floor((u+.7)/BAR);for(const k of CPS)if(k>cp&&nb>=k){cp=k;save()}
 /* 長押し */
 let on=false;for(const n of NT)if(n.k===2&&!n.j){if(x>=n.t+n.len){holdEnd(n);if(S!=='stage')return;continue}if(x>=n.t-.02){if(held()){on=true;n.g+=dx;n.hd=1}else if(!n.g&&x>n.t+max(.4,n.len*.62)){missed(n);if(S!=='stage')return}}}
 vOn+=((on?1:0)-vOn)*(1-Math.exp(-dt*24));if(on){padA=max(padA,.6);FX.u.rays=max(FX.u.rays,.45);FX.u.glow=max(FX.u.glow,.7);bl[2]=max(bl[2],.4);const m=at(2),X=fx(m[0]),Y=fy(m[1]),l=.4;if(!CALM&&random()<.7)P.push({x:X+rnd(-8,8),y:Y,vx:(q.x-X)/l+rnd(-60,60),vy:(q.y-Y)/l,l,m:l,g:0,r:rnd(1.6,3.4),col:random()<.5?MC[2]:'#fff'});hs+=dt*120;if(hs>=10){hs-=10;add(10);part.drum+=10}}
 /* はじかずに離した・止めた時は、弱い音で受けとめる */
 if(arm&&!arm.n.j&&(x-arm.t>.17||!FG.has(arm.id)&&!kd)&&x>arm.n.t-.12){const a=arm;arm=null;hit(a.n,max(.1,a.d),true)}
 for(const n of NT)if(!n.j&&n.k<2&&x>n.t+win_(n.k)+(arm&&arm.n===n?.1:.02)){missed(n);if(S!=='stage')return}
 mixer(u);
 /* 最後：押したまま光をためて、上へはなつ */
 if(x>FT-BAR-.2&&x<FT){if(held()){chg=min(1,chg+dt/1.45);FX.u.glow=max(FX.u.glow,.5+chg*1.2);FX.u.rays=max(FX.u.rays,chg*1.2);FX.u.rx=.5;FX.u.ry=.8;FX.u.edge=max(FX.u.edge,.25+chg*.7);FX.u.ec=[1,.7,.3];zoom=max(zoom,chg*.9);shake=max(shake,CALM?0:chg*chg*6);padA=max(padA,.5+chg*.5);if(!CALM&&random()<.4+chg*.6){const k=floor(rnd(0,3)),m=MP[k],l=.42,X=fx(m[0]),Y=fy(m[1]);P.push({x:X,y:Y,vx:(q.x-X)/l,vy:(q.y-Y)/l,l,m:l,g:0,r:rnd(1.8,4),col:MC[k]})}if(random()<chg*.3)zap(q.x,q.y,q.x+rnd(-120,120),q.y-rnd(40,200),MC[floor(rnd(0,3))],.12)}else chg=max(0,chg-dt*.5)}
 if(x>FT-1.2)for(let k=1446;k<1450;k++)need(k);
 if(x>FT+.25)return held()&&chg>.3?finale():encIn();
 const b=floor(u/B);if(u>=0&&b!==stT){stT=b;zoom=max(zoom,.2+heat*.35);FX.u.glow=max(FX.u.glow,.45+heat*.25)}
 if(hint&&nb>7&&fl!==1&&nb<19)guide(null)}
/* 逃した時：灯りの落ちた舞台で、もう一度 3・2・1。それも逃したら、三人が灯りをつけてくれる */
let et=0,ek=-1;function encIn(){M.on=false;bandOff();no();FX.u.red=.6;combo=0;S='enc';et=T()+1+3*B;ek=-1;pw=[0,0,0];vw='w';say('まだ 終わらない！','#ffb8ff',.2,46,1);guide('3・2・1で 上へ はじけ！')}
function encStep(){const x=xn()-et,k=floor((x+3*B)/B+.001),z=(now*9)%12;f=1223+(z<6?z:12-z);if(k!==ek&&k>=0&&k<4){ek=k;if(k<3)count(k)}if(x>-.8)for(let i=1446;i<1450;i++)need(i);if(x>.32)finale(2)}
function encGo(){if(xn()-et-.03>-.6)finale(1)}
function count(k){say(String(3-k),MW[k],.42,96,.42);sp('k',0,1.3);beep(520+k*110,0,.12,.16,'square');pw[[0,1,2][k]]=.6;bl[k]=1.2;FX.u.edge=.6+k*.25;FX.u.ec=EV[k];zoom=max(zoom,.4+k*.25)}
function finish(){if(S==='end')return;M.on=false;bandOff();S='end';FX.u.mem[3]=0;const sc=score,st=(sc>STAR[0]?1:0)+(sc>STAR[1]?1:0)+(sc>STAR[2]?1:0),pc=k=>round(hk[k]/max(1,ck[k])*100);$('#top').classList.remove('on');$('#rk').textContent=t(st>2?'最高のライブ！':st>0?'いいライブ！':'もう少し！');$('#sc').textContent=sc.toLocaleString()+t('点');$('#dt').textContent=`${t('ドラム')} ${pc(0)}%　${t('ギター')} ${pc(1)}%　${t('歌')} ${pc(2)}%`;const is=[...document.querySelectorAll('#st i')];is.forEach(e=>e.classList.remove('y'));$('#re').classList.add('on');EYt=cl(fy(.66)-$('#st').getBoundingClientRect().top-8,0,VH*.24);is.forEach((e,i)=>{if(i<st)setTimeout(()=>{e.classList.add('y');bell(NOTE[[4,6,8][i]],T(),.2,1);boom(VW/2+(i-1)*52,VH*.4,26,GOLD,300);FX.u.edge=1;FX.u.ec=[1,.7,.1]},250+i*260)});endT=now}
const STAR=[7000,12000,17500];
let endT=0,EY=0,EYt=0;function pads(){}
/* ---------- 操作 ---------- */
const deg=(dx,dy)=>Math.atan2(dx,-dy)*180/PI;
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){ }if(ac&&ac.state!=='running')ac.resume();const x=e.clientX,y=e.clientY;FG.set(e.pointerId,{sx:x,sy:y,x,y,tr:[[performance.now(),x,y]],ok:true});if(S==='stage')press(e.pointerId,x,y)});
function moved(p,id,x,y){p.x=x;p.y=y;const n=performance.now();p.tr.push([n,x,y]);while(p.tr.length>2&&n-p.tr[1][0]>110)p.tr.shift();
 if(S==='coin'){if(y<p.sy)p.sy=y;if(p.ok&&y-p.sy>38){p.ok=false;p.my=y;coinGo()}else if(!p.ok){p.my=max(p.my,y);if(p.my-y>22){p.ok=true;p.sy=y}}return}
 if(S==='send'||S==='enc'){const dx=x-p.sx,dy=y-p.sy;if(p.ok&&hypot(dx,dy)>32){p.ok=false;if(S==='send')sendGo(deg(dx,dy));else if(dy<-20)encGo()}return}
 if(S==='stage'){const o=p.tr[0],dx=x-o[1],dy=y-o[2],v=hypot(dx,dy);if(p.ok&&v>25){p.ok=false;flick(id,dy)}else if(!p.ok&&v<7)p.ok=true;else if(!p.ok&&FW(xn())&&dy<-30)flick(id,dy)}}
cv.addEventListener('pointermove',e=>{const p=FG.get(e.pointerId);if(!p)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];if(l.length>1)for(const q of l)moved(p,e.pointerId,q.clientX,q.clientY);else moved(p,e.pointerId,e.clientX,e.clientY)});
const up=e=>{const p=FG.get(e.pointerId);if(!p)return;FG.delete(e.pointerId);if(S==='stage'&&FW(xn())&&chg>.15)finale()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{const k=e.key;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(k)&&S!=='title'&&S!=='end')e.preventDefault();if(e.repeat)return;if(S==='coin'&&k==='ArrowDown')coinGo();else if(S==='send'){const a={ArrowLeft:-60,ArrowUp:0,ArrowRight:60}[k];if(a!==undefined)sendGo(a)}else if(S==='stage'){if(k===' '){kd=true;press('k',0,0)}else if(k.startsWith('Arrow'))flick('k',k==='ArrowDown'?1:-1)}else if(S==='enc'&&k==='ArrowUp')encGo()});
addEventListener('keyup',e=>{if(e.key===' '){kd=false;if(S==='stage'&&FW(xn())&&chg>.15)finale()}});
$('#mute').onclick=()=>{snd=!snd;if(mas)mas.gain.value=snd?.8:0;$('#mute').textContent=snd?'♪':'✕';$('#mute').setAttribute('aria-pressed',snd)};
document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else ac.resume()}});
/* ---------- 毎コマ ---------- */
function clipStep(){const g=clip,x=g.a+(now-g.t)*30*g.rate;f=min(x,g.b);if(g.nx&&x>g.b-14)for(const k of g.nx){KEEP.add(k);need(k)}if(g.run){const m=cl((x-g.a)/(g.b-g.a));humSet((g.m+m)/2.4,.9);FX.u.glow=max(FX.u.glow,1.2);FX.u.chroma=max(FX.u.chroma,CALM?0:.014);if(!CALM){const X=fx(.5),Y=fy(.5);for(let i=0;i<2;i++)P.push({x:X,y:Y,vx:rnd(-200,200),vy:rnd(-200,160),l:.4,m:.4,g:0,r:rnd(1.5,3.4),col:i?MC[g.m]:'#fff'})}}if(g.ev)for(const k in g.ev)if(x>=+k){const h=g.ev[k];delete g.ev[k];h()}if(x>=g.b+1&&clip===g&&S==='clip'){clip=null;g.then()}}
/* 三人の明るさを、映像の光へ渡す */
function lights(dt){const m=FX.u.mem;for(let k=0;k<3;k++){bl[k]*=Math.exp(-dt*5);const a=S==='send'?.1+.9*cl(pw[k]):.14+.86*lit(k),w=(vw==='w'||S!=='stage'?a:1)+bl[k]*.45+(S==='stage'&&pw[k]>=1?.1+.06*sin(now*14):0);m[k]+=(w-m[k])*(1-Math.exp(-dt*22))}const on=S==='send'||S==='wait'||S==='enc'||S==='dead'||S==='stage'&&vw==='w';if(!on)m[3]=0;else if(m[3]<1&&(S==='stage'||S==='send'||S==='enc'))m[3]=1}
const PERF={n:0,s:0};
function draw(dt=.016){const E=FX.u;let bx=[X0,Y0-EY,SW,SH];
 if(BX.k<.999||BX.go){let k=.66;if(BX.go){const u=cl((now-BX.go)/.75);k=lerp(.66,1,1-(1-u)**4);if(u>=1){BX.go=0;BX.k=1}}else k=BX.k;const cy=lerp(VH*.36,Y0+SH/2,cl((k-.66)/.34));bx=[VW/2-SW*k/2,cy-SH*k/2,SW*k,SH*k]}
 const q=shake>.3?shake:0;bx[0]+=q?rnd(-q,q)*.6:0;bx[1]+=q?rnd(-q,q)*.6:0;
 E.cx=E.cy=.5;E.punch=(CALM?0:.045*zoom);if(DV){const u=(now-DV.t)/DV.d;if(u>1)DV=null;else{E.punch+=u*u*1.5;E.cx=DV.x;E.cy=DV.y;E.rays=max(E.rays,u*2);E.rx=DV.x;E.ry=DV.y}}
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,VW,VH);if(!FX.draw(last,bx,now)&&last){c.fillStyle='#060a14';c.fillRect(0,0,VW,VH);c.drawImage(last,...bx);if(E.red>.05){c.fillStyle=`rgba(255,30,20,${E.red*.4})`;c.fillRect(0,0,VW,VH)}if(E.dark){c.fillStyle=`rgba(0,0,0,${E.dark})`;c.fillRect(0,0,VW,VH)}}
 if(BX.k<.999||BX.go){const a=BX.go?1-cl((now-BX.go)/.4):1;c.globalAlpha=a;c.strokeStyle='#bfefff';c.lineWidth=3;c.beginPath();c.roundRect(bx[0]-3,bx[1]-3,bx[2]+6,bx[3]+6,18);c.stroke();c.globalAlpha=a*.35;c.strokeStyle='#39c6ff';c.lineWidth=12;c.stroke();c.globalAlpha=1}
 const L2=(x,y,r,col,w,a)=>{c.globalCompositeOperation='lighter';ring(x,y,r,col,w*3.2,a*.22);ring(x,y,r,col,w*1.5,a*.7);ring(x,y,r,'#fff',w*.5,a);c.globalCompositeOperation='source-over'};
 if(S==='wait'&&wt&&wt.u!==undefined){const x=fx(.5),y=fy(.5),R=SW*.16;c.lineCap='round';ring(x,y,R,'#04102a',14,.7);c.strokeStyle='#39d0ff';c.lineWidth=8;c.beginPath();c.arc(x,y,R,-PI/2,-PI/2+TAU*max(.02,wt.u));c.stroke();const A=-PI/2+TAU*wt.u;lum(x+cos(A)*R,y+sin(A)*R,34,'#39d0ff',1);lum(x,y,40+30*wt.u+6*sin(now*7),'#39d0ff',.7)}
 const chev=(x,y,a,s=1,col='#fff',w=8,z=1,ro=0)=>{c.save();c.translate(x,y);c.rotate(ro);c.globalAlpha=cl(a);c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-21*z,-10*s*z);c.lineTo(0,9*s*z);c.lineTo(21*z,-10*s*z);c.stroke();c.restore();c.globalAlpha=1},dot=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,max(0,r),0,TAU);c.fill()},arc=(x,y,r,a,b,k,w,al=1)=>{c.globalAlpha=al;c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke();c.globalAlpha=1};
 const orb=(X,Y,R,k)=>{lum(X,Y,R*2.1,k,.85);dot(X,Y,R+3,'#04102a');const o=c.createRadialGradient(X-R*.3,Y-R*.35,R*.1,X,Y,R);o.addColorStop(0,'#fff');o.addColorStop(.42,k);o.addColorStop(1,k);c.fillStyle=o;c.beginPath();c.arc(X,Y,R,0,TAU);c.fill()};
 /* 手元の輪：左=青 上=紫 右=黄。弧の長さが、その子の光の強さ */
 const AC3=[PI,0,-PI/2],tri=(q,en,hi=-1)=>{const R=q.r*1.3;c.lineCap='round';for(let k=0;k<3;k++){const a=AC3[k],v=cl(pw[k]),k2=hi===k?1:0;arc(q.x,q.y,R,a-.6,a+.6,'#04081c',15,en*.75);arc(q.x,q.y,R,a-.6,a+.6,MC[k],6,en*(.3+.5*k2));if(v>.02){c.globalCompositeOperation='lighter';arc(q.x,q.y,R,a-.6*v,a+.6*v,MC[k],16,en*(.28+.3*min(1,bl[k])));c.globalCompositeOperation='source-over';arc(q.x,q.y,R,a-.6*v,a+.6*v,MC[k],8,en);arc(q.x,q.y,R,a-.6*v,a+.6*v,'#fff',2.5,en*(.6+.4*min(1,bl[k])));if(v>=1)lum(q.x+cos(a)*R,q.y+sin(a)*R,26+5*sin(now*12),MC[k],en*.9)}}};
 if(S==='coin'&&cn){const q=cn,x=xn();for(let i=0;i<3;i++){const X=fx(CX[i]),Y=fy(.425),r=SW*.128,d=ctime(i)-x,done=i<q.i;if(done||q.wt)continue;const g=abs(d)<.09,k=g?'#ffffff':MC[i];if(d<3*B+.1){const a=cl(1.25-d/(3*B));L2(X,Y,r+max(0,d)*SW*.27,k,5,a);L2(X,Y,r,MC[i],3,.55);lum(X,Y,r*1.7,MC[i],.15+.35*a)}if(i===q.i&&d<.7)for(let j=0;j<3;j++){const z=(now*2.4+j/3)%1;chev(X,Y-SH*.17+z*SH*.2,sin(z*PI)*cl(1.4-d*2),1,'#fff',8)}}
  for(let i=0;i<3;i++){const on=i<q.i;lum(VW/2+(i-1)*48,fy(.9),on?36:14,MC[i],on?1:.5);dot(VW/2+(i-1)*48,fy(.9),on?9:6,on?'#fff':MC[i]+'88')}
  if(q.i<3&&!q.wt){const d=ctime(q.i)-x,z=(now*1.5)%1,yy=fy(.72)+z*60;if(!q.i&&d>.3){dot(VW/2,yy,14,'#ffffff'+(z<.8?'cc':'55'));lum(VW/2,yy,40,'#ffffff',.5)}}}
 if(S==='send'&&sd){const q=pad(),s=sd,u=s.st==='ball'?cl((T()-s.tm)/s.lim):0,ap=s.st==='ball'?cl((now-s.t)/.12):0;dot(q.x,q.y,q.r*1.04,'#0b1226aa');tri(q,1,s.st==='ball'?s.c:-1);
  if(s.st==='ball'){const k=s.c>2?null:s.c,R=q.r*.66*lerp(.4,1,ap)*(1+.06*sin(now*12));if(k===null){for(let i=0;i<3;i++){const a=now*5+i*TAU/3;lum(q.x+cos(a)*R*.7,q.y+sin(a)*R*.7,R*1.7,MC[i],1)}dot(q.x,q.y,R*.62,'#fff');for(let i=0;i<3;i++){const z=(now*1.9+i/3)%1;chev(q.x,q.y-q.r*1.5-z*SH*.16,sin(z*PI),-1.3,'#fff',10)}}
   else{orb(q.x,q.y,R,MC[k]);if(s.r<3&&s.lim<9){c.lineCap='round';arc(q.x,q.y,q.r*.98,-PI/2,-PI/2+TAU*(1-u),u>.65?'#ff5a4a':'#fff',5,.95)}
    /* 1周目は、行き先を矢印と光の道で教える */
    const m=MP[k],X=fx(m[0]),Y=fy(m[1]),ro=[-PI/2.6,PI/2.6,0][k],nA=s.r?1:3;for(let i=0;i<nA;i++){const z=nA>1?(now*1.8+i/3)%1:.35,d=q.r*(1.75+z*1.1);chev(q.x+sin(ro)*d,q.y-cos(ro)*d,(nA>1?sin(z*PI):.85)*(s.r>1?.55:1),-1.2,MC[k],9,1,ro)}
    if(!s.r){L2(X,Y,SW*.13+6*sin(now*8),MC[k],4,.8)}}}
  if(s.st==='fly'){const[X,Y]=flyAt(cl((now-s.t)/.24));orb(X,Y,q.r*.42,MC[s.c]);lum(X,Y,q.r*1.5,MC[s.c],.8)}}
 if((S==='stage'&&!fin)||S==='enc'){const x=xn(),q=pad(),en=S==='enc'?0:cl((x-M.s0)*1.2),stg=S==='stage';
  if(stg&&(heat>.05||fever)){c.globalCompositeOperation='lighter';const n=fever?9:5;for(let i=0;i<n;i++){const A=PI/2+(i-(n-1)/2)*.13+(CALM?0:sin(now*1.9+i*1.3)*.2),l=VH*.55,X=VW*(i+.5)/n,g=c.createLinearGradient(X,0,X+cos(A)*l,sin(A)*l),k=['#2b8cff','#ffc933','#e05aff'][i%3];g.addColorStop(0,k+'aa');g.addColorStop(1,k+'00');c.globalAlpha=(fever?.36:heat*.2)*(.6+.4*min(1,zoom));c.fillStyle=g;c.beginPath();c.moveTo(X-5,0);c.lineTo(X+5,0);c.lineTo(X+cos(A-.07)*l,sin(A-.07)*l);c.lineTo(X+cos(A+.07)*l,sin(A+.07)*l);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  if(stg){const act=[0,1,2].map(k=>NT.some(n=>!n.j&&n.k===k&&n.t-x<AP+.5));c.lineCap='round';
   /* 床を走る3本の光の道 */
   for(let k=0;k<3;k++){const al=en*(act[k]?1:.35);for(const[w,a,cc]of[[15,.32,'#04102a'],[9,.2,MC[k]],[2,.75,MW[k]]]){let p=lane(k,0);for(let i=1;i<=14;i++){const z=lane(k,i/14*.93);c.globalAlpha=al*a;c.strokeStyle=cc;c.lineWidth=max(1,w*(p[2]+z[2])*.75);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(z[0],z[1]);c.stroke();p=z}}if(act[k])for(let i=0;i<4;i++){const z=((x/AP+i/4)%1+1)%1,p=lane(k,z*.92);c.globalAlpha=al*.8*z;dot(p[0],p[1],1+3*p[2],'#fff')}c.globalAlpha=1}
   dot(q.x,q.y,q.r*1.02,'#0b1226b8');tri(q,en);
   /* 飛んでくる光 */
   const last_=x>FT-2*BAR-1.2;for(let i=NT.length-1;i>=0;i--){const n=NT[i];if(n.j)continue;const u=1-(n.t-x)/AP,hold=n.k===2;if(u<0||!hold&&u>1.16)continue;const k=MC[n.k];
    if(hold){const ue=cl(1-(n.t+n.len-x)/AP),uh=min(1,u),on=n.g>0&&held();if(uh>ue)for(const[w,a,cc]of[[1.05,.32,k],[.72,.95,on?'#ff9cff':k],[.26,.95,'#fff']]){let p=lane(2,ue);for(let j=1;j<=10;j++){const z=lane(2,lerp(ue,uh,j/10));c.globalAlpha=a*(u>1.05&&!on?.45:1);c.strokeStyle=cc;c.lineWidth=q.r*w*(p[2]+z[2])*.5;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(z[0],z[1]);c.stroke();p=z}}c.globalAlpha=1;if(u>1){if(on){lum(q.x,q.y,q.r*2,'#ff9cff',.9)}continue}}
    const[X,Y,z]=lane(n.k,u),R=q.r*.6*z;orb(X,Y,R,k);if(n.k===1){chev(X,Y+R*.12,1,-1,'#3a1c00',max(2,R*.2),R/34);chev(X,Y-R*1.15,.95,-1,'#fff',max(2,R*.2),R/30)}else if(!n.k){ring(X,Y,R*.45,'#04306a',max(1.5,R*.16),.9)}else ring(X,Y,R*.5,'#fff',max(1.5,R*.2),.95)}
   const nx=NT.find(n=>!n.j&&!(n.k===2&&n.g>0)),d=nx?nx.t-x:9,k=padE>.1?'#ff3a2a':nx&&d<.9?MC[nx.k]:'#dfe9ff';if(d>0&&d<.55&&nx)L2(q.x,q.y,q.r+d*130,MC[nx.k],3.5,1-d*1.5);if(padA>.02||padE>.05)lum(q.x,q.y,q.r*2.1,k,max(padA,padE));L2(q.x,q.y,q.r*(1-.08*padA),k,4+4*padA,en*(.8+.2*padA));
   if(nx&&nx.k===1&&d<.5&&d>-.1)for(let i=0;i<2;i++){const z=(now*2.8+i/2)%1;chev(q.x,q.y-q.r*(1.55+z*.8),sin(z*PI),-1.1,'#fff',8)}
   /* 輪の中に、次の指の動かし方を出す */
   const hl=NT.find(n=>n.k===2&&!n.j&&n.g>0),lb=hl?'そのまま':nx&&d<1.1?DO[nx.k]:'';if(lb&&!last_)txt(t(lb),q.x,q.y,min(20,q.r*.4),hl?MC[2]:MC[nx.k]);if(hl){c.lineCap='round';arc(q.x,q.y,q.r*.86,-PI/2,-PI/2+TAU*cl((x-hl.t)/hl.len),'#fff',5,.95)}
   if(last_){const m=mashing(x),fl2=x>FT-BAR-.32;if(m){const a=.5+.5*sin(now*26);L2(q.x,q.y,q.r*(1.02+a*.14),'#fff',5,.9)}if(!fl2){const w=min(VW*.7,300),v=cl(mash/12),y=q.y-q.r*1.95;c.fillStyle='#000b';c.beginPath();c.roundRect((VW-w)/2-4,y-10,w+8,20,10);c.fill();c.fillStyle=v<1?'#ffd83d':'#fff';c.beginPath();c.roundRect((VW-w)/2,y-6,max(12,w*v),12,6);c.fill();if(mash)lum((VW-w)/2+w*v,y,30,'#ffd83d',1)}
    if(fl2){const v=chg,R=q.r*1.02;c.lineCap='round';arc(q.x,q.y,R,-PI/2,-PI/2+TAU*v,'#ffd83d',12);arc(q.x,q.y,R,-PI/2,-PI/2+TAU*v,'#fff',4);for(let i=0;i<3;i++){const a=now*(4+v*8)+i*TAU/3,r2=q.r*(1.6-.9*v);lum(q.x+cos(a)*r2,q.y+sin(a)*r2,q.r*(.7+v),MC[i],.6+.4*v)}const d2=FT-x;if(d2<1&&d2>-.25){const g=abs(d2)<.1;L2(q.x,q.y,q.r*1.1+max(0,d2)*170,g?'#ffd83d':'#fff',6,cl(1.2-d2));for(let i=0;i<3;i++){const z=(now*2.3+i/3)%1;chev(q.x,q.y-q.r*1.4-z*SH*.2,sin(z*PI),-1.4,g?'#ffd83d':'#fff',11)}}else if(!held()&&d2>=1)for(let i=0;i<2;i++){const z=(now*1.3+i/2)%1;L2(q.x,q.y,q.r*(.3+z*.8),'#ffb8ff',4,1-z)}}}}
  if(S==='enc'){const d=et-x,u=cl(1-d/(3*B));if(d<3*B+.2){const g=abs(d)<.1;L2(q.x,q.y,q.r+max(0,d)*110,g?'#ffd83d':'#ff9cff',6,cl(.35+u));for(let i=0;i<3;i++){const z=(now*1.9+i/3)%1;chev(q.x,q.y-q.r-z*SH*.2,sin(z*PI)*(.35+.65*u),-1.3,g?'#ffd83d':'#fff',10)}}}
  if(combo>3&&stg&&!hint&&x<FT-2*BAR&&!ban)txt(combo+' COMBO',VW/2,min(max(fy(.105),SA+72),fy(.2)-33),(30+min(12,combo*.4)+zoom*4)*min(1,SH/620),fever?'#ff9a1c':'#ffe14d','center',900,fever?'#ff5a1c':'#ff9a1c')}
 /* 名前の帯：色の帯が走り、コインの顔がすべりこむ */
 if(ban){const u=(now-ban.t)/ban.l;if(u>1)ban=null;else{const a=cl(u/.12)*cl((1-u)/.16),k=ban.k,y=fy(.31),h=min(74,SH*.105),X=lerp(VW*.75,0,1-(1-cl(u/.18))**3)-u*14,cs=k<3?[MC[k]]:MC;c.globalAlpha=a*.9;c.fillStyle='#04081ccc';c.beginPath();c.moveTo(0,y-h*.62);c.lineTo(VW,y-h*.78);c.lineTo(VW,y+h*.62);c.lineTo(0,y+h*.78);c.fill();cs.forEach((k,i)=>{c.strokeStyle=k;c.lineWidth=5;const o=(i-(cs.length-1)/2)*7;c.beginPath();c.moveTo(0,y-h*.62+o);c.lineTo(VW,y-h*.78+o);c.moveTo(0,y+h*.78+o);c.lineTo(VW,y+h*.62+o);c.stroke()});c.globalAlpha=a;if(k<3){const im=CI[k],z=h*1.35;lum(VW*.24+X,y,z*.95,MC[k],a*.8);c.globalAlpha=a;if(im.complete&&im.naturalWidth)c.drawImage(im,VW*.24+X-z/2,y-z/2,z,z);txt(ban.s,VW*.62+X,y,min(46,VW*.115),MC[k],'center',900,MC[k])}else{txt(ban.s,VW/2+X,y,min(46,VW*.115),'#ffe14d','center',900,'#ff9a1c')}c.globalAlpha=1}}
 c.globalCompositeOperation='lighter';for(const p of P){const a=cl(p.l/p.m*1.5);c.globalAlpha=a;c.strokeStyle=p.col;c.lineCap='round';c.lineWidth=p.r*.9;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);c.stroke();const r=p.r*3.6;c.drawImage(spr(p.col),p.x-r,p.y-r,r*2,r*2)}c.globalAlpha=1;for(const b of BO)drawBolt(b);c.globalCompositeOperation='source-over';
 if(flash>.02){c.globalAlpha=flash*(CALM?.25:.7);c.fillStyle=fcol;c.fillRect(0,0,VW,VH);c.globalAlpha=1}
 if(S!=='title'&&S!=='end')for(let i=0;i<3;i++){const x=VW/2+(i-1)*30,y=33+SA,on=i<life,p=i===life?lz:0;lum(x,y,on?24:12,on?'#ffd83d':'#ff3a2a',on?.75:.25+p);c.fillStyle=on?'#fff6c8':'#4a2430';c.beginPath();c.moveTo(x+3,y-12);c.lineTo(x-7,y+2);c.lineTo(x-1,y+2);c.lineTo(x-3,y+12);c.lineTo(x+7,y-3);c.lineTo(x+1,y-3);c.closePath();c.fill()}
 if(hint)txt(hint.s,VW/2,S==='stage'?fy(.13):fy(.13),min(31,VW*.072)*(1+.04*sin(now*6)),'#a8ecff','center',900,'#18a8ff');
 for(const x of TX){const u=1-x.l/x.m;c.globalAlpha=cl(x.l/x.m*2.4);txt(x.s,VW/2,fy(x.y),x.sz*min(1,SH/700)*(u<.12?lerp(1.9,1,u/.12):1+.05*sin(u*PI)),x.col,'center',900,x.col);c.globalAlpha=1}}
let SA=0;
let lt=0;function frame(ms){requestAnimationFrame(frame);const raw=(ms-lt)/1000,dt=min(.05,max(.001,raw));lt=ms;if(ac&&ac.state==='suspended'&&S!=='title')return draw();
 /* 遅い端末では、光の細かさを自動で下げる */
 if(raw<.2&&S!=='title'){PERF.n++;PERF.s+=raw;if(PERF.n>=75){if(PERF.s/PERF.n>.0235)FX.lower();PERF.n=PERF.s=0}}
 if(stop>0){stop-=raw;if(S==='clip'&&clip)clip.t+=dt;now+=dt;fade(dt);seq();return draw()}
 now+=dt;
 if(S==='title'){const u=(now*12)%50;f=1446+(u<25?u:50-u);dirF=1}else if(S==='clip')clipStep();else if(S==='wait')waitStep();else if(S==='coin')coinStep(dt);else if(S==='send')sendStep();else if(S==='hold')holdStep();else if(S==='stage')stageStep(dt);else if(S==='enc')encStep();else if(S==='end'){const z=((now-endT)*12)%34;f=1455+(z<17?z:34-z)}
 EY+=((S==='end'?EYt:0)-EY)*(1-Math.exp(-dt*(S==='end'?4:30)));if(L2T&&now>=L2T.t){const g=L2T;L2T=null;if(S===g.s)g.fn()}
 lights(dt);seq();show(f);
fade(dt);draw(dt)}
function fade(dt){const E=FX.u,k=(v,r)=>v*Math.exp(-dt*r);shake=k(shake,9);if(shake<.3)shake=0;flash=k(flash,9);zoom=k(zoom,6);lz=k(lz,2);lz3=k(lz3,2.5);E.rays=k(E.rays,4.5);E.chroma=k(E.chroma,7);E.red=k(E.red,3.6);if(E.red<.01)E.red=0;E.glitch=E.glitch>.03?k(E.glitch,5):0;E.edge=k(E.edge,3.4);E.exp=k(E.exp,6);E.glow=.45+(S==='stage'?heat*.08-.2:0)+k(E.glow-.45-(S==='stage'?heat*.08-.2:0),5);const D2=S==='dead'?.86:S==='end'?.25:S==='title'?.1:0;E.dark+=(D2-E.dark)*(1-Math.exp(-dt*(S==='dead'?3:8)));E.sat+=((S==='dead'?.15:1.08)-E.sat)*(1-Math.exp(-dt*5));FX.step(dt);
 padA=k(padA,9);padE=k(padE,5);for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.vy+=(p.g??420)*dt;p.vx*=1-dt*1.2;p.x+=p.vx*dt;p.y+=p.vy*dt}for(let i=BO.length-1;i>=0;i--)if((BO[i].l-=dt)<=0)BO.splice(i,1);for(let i=TX.length-1;i>=0;i--)if((TX[i].l-=dt)<=0)TX.splice(i,1)}
/* ---------- 読みこみ ---------- */
const go=$('#go');let ixs=null;const get1=async n=>{await pack(n,ixs[n]);PK.add(n)};
async function load(){go.disabled=true;go.textContent=t('準備中');LT0=LT0||performance.now();try{ixs=ixs||await(await fetch('assets/index.json?v=1')).json();if(!lt)requestAnimationFrame(frame);
  const tick=setInterval(()=>{if(PK.has('p1'))clearInterval(tick);else go.textContent=`${t('準備中')} ${min(99,floor(GOT/ixs.p1.size*100))}%`},80);
  try{await Promise.all([get1('p1'),...SN[0].map(n=>RAW[n]||grab(n))])}catch(e){clearInterval(tick);throw e}
  if(window.COIN_LOCK)return;/* まだ開いていない人には、題の画面の分だけ */
  go.textContent=t('スタート');go.disabled=false;go.onclick=begin;rest()}catch(e){console.error(e);go.textContent=t('読みこめませんでした。もう一度');go.disabled=false;go.onclick=load}}
/* 残りは、遊んでいるあいだに順番に取ってくる */
async function rest(){for(const[i,p]of PN.slice(1).entries()){await Promise.all(SN[i+1].map(n=>keep(()=>grab(n))));await keep(()=>get1(p))}}
let bg=false;async function begin(){if(bg)return;bg=true;try{audio();ac.resume();await Promise.all(Object.keys(RAW).map(dec))}catch(e){console.error(e)}bg=false;start()}
$('#ag').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();start()};
BX.k=.66;$('#rv').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();revive()};fit();SA=parseFloat(getComputedStyle($('#top')).paddingTop)-8||0;load();
window.__g={get s(){return S},get f(){return lastF},get want(){return curF},get score(){return score},get part(){return part},T,LAT,M,xn,get cn(){return cn},ctime,get sd(){return sd},NT:()=>NT,get FT(){return FT},get et(){return et},get life(){return life},get hits(){return hits},get hk(){return hk},get ck(){return ck},get pw(){return pw},get fin(){return fin},get chg(){return chg},get mash(){return mash},get vw(){return vw},get cp(){return cp},get mis(){return mis},get ease(){return ease},get fever(){return fever},get vOn(){return vOn},mashing,FX,DN,PK,fy,fx,BM,get BS(){return BS.length},get ac(){return ac}};
