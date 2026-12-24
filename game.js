'use strict';
/* 動画「3枚のコインを入れたら、工場でライブが始まった」の映像を、そのまま遊ぶ。番号 f は動画のコマ（1秒30コマ） */
const $=q=>document.querySelector(q),{min,max,abs,floor,ceil,sin,cos,PI,random,hypot,round}=Math,TAU=PI*2;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+random()*(b-a);
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,JA=(new URLSearchParams(location.search).get('lang')||navigator.language||'ja').startsWith('ja');
const L=JA?{}:{'準備中':'Loading','スタート':'START','もう一回':'PLAY AGAIN','元の動画を見る':'Watch the original video','輪が重なったら タップ！':'Tap when the rings meet!','はやい！':'TOO EARLY!','おそい！':'TOO LATE!','ぴったり！':'PERFECT!','いいね！':'GOOD!','青く光ったら 下へはじけ！':'Flick down when it glows blue!','指でなぞって 光を運べ！':'Drag to guide the light!','赤い電気が 消えたら通れ！':'Pass when the red gate is off!','長押しで ためて はなせ！':'Hold to charge, then release!','ビリッ！':'ZAP!','ためすぎ！':'OVERLOAD!','まだ弱い！':'TOO WEAK!','はじかれた！':'BLOCKED!','電気切れ！':'OUT OF POWER!','ミス！':'MISS!','停電！':'BLACKOUT!','ここから もう一回':'RETRY FROM HERE','工場の電気が 落ちてしまった…':'The factory lost its power…','連打！！':'TAP TAP TAP!!','とどめの 一発！':'ONE BIG HIT!','ベースが きた！':'BASS IS IN!','鍵盤が きた！':'KEYS ARE IN!','歌が きた！':'VOCALS ARE IN!','ベース':'BASS','鍵盤':'KEYS','歌':'VOCALS','続けてたたくと 楽器がふえる！':'Keep the combo to add the band!','ドラムを たたけ！':'PLAY THE DRUMS!','点':'','読みこめませんでした。もう一度':'Could not load. Retry','最高の演奏！':'What a show!','いい演奏！':'Nice playing!','もう少し！':'Almost there!','プレス':'Press','光':'Light','ドラム':'Drums'};
const t=s=>L[s]??s;
if(!JA){$('#de h1').textContent=t('停電！');$('#de p').textContent=t('工場の電気が 落ちてしまった…');$('#rv').textContent=t('ここから もう一回');document.documentElement.lang='en';document.title='Coin Factory LIVE: Blue (trial) | KEIKI LAB';$('#ti h1').textContent='COIN FACTORY LIVE';$('#ti p').innerHTML='Bring the blue coin to the stage.<br>Better with sound on.';$('#yt').textContent=t('元の動画を見る');$('#ag').textContent=t('もう一回')}
/* ---------- 映像：コマを必要な分だけ先に開く ---------- */
const BL={},BM=new Map(),PD=new Set();let last=null,lastF=-1;
async function pack(n,ix,cb){const r=await fetch('assets/'+n+'.bin?v=5');if(!r.ok)throw Error(r.status);let u;if(r.body&&r.body.getReader){const rd=r.body.getReader(),b=new Uint8Array(ix.size);let o=0;for(;;){const{done,value}=await rd.read();if(done)break;if(o+value.length>b.length)throw Error('size');b.set(value,o);o+=value.length;cb&&cb(value.length)}if(o!==ix.size)throw Error('short');u=b}else{u=new Uint8Array(await r.arrayBuffer());cb&&cb(u.length)}
 for(const[f,o,l]of ix.f)BL[f]=new Blob([u.subarray(o,o+l)],{type:'image/webp'})}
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
const RAW={},SN=['cold.mp3','miss.mp3','press.mp3','slot.mp3','scan.mp3','open.mp3','rise.mp3','k.wav','k2.wav','s.wav','s2.wav','h.wav','o.wav','c.wav','l1.wav','l2.wav','l3.wav','fin.mp3'];
const dec=n=>new Promise((y,x)=>{const p=ac.decodeAudioData(RAW[n],y,x);p&&p.catch&&p.catch(x)}).then(b=>SB[n.split('.')[0]]=b);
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
/* 太鼓の進行。覚えた楽器から順に、自動で加わる */
const B=.45,BAR=1.8;const M={on:false,t0:0,next:0,k:0,s:0,h:0,phase:0,stage:false,auto:null};
let BS=[],lay=0,run=0;const LV=[.8,.9,.85],NEED=[4,6,8];
function bandOn(s0){bandOff();if(!ac)return;const at=max(T()+.03,s0);['l1','l2','l3'].forEach(n=>{if(!SB[n])return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=SB[n];s.loop=true;q.gain.value=0;s.connect(q);q.connect(out);s.start(at,(2*BAR+at-s0)%7.2);BS.push({s,q})})}
function bandOff(){for(const b of BS)try{b.s.stop()}catch(e){}BS=[]}
function band(k=1,t=.05){BS.forEach((b,i)=>b.q.gain.setTargetAtTime(i<lay?LV[i]*k:0,T(),t))}
function seq(){if(!M.on)return;const n=T();while(M.next<n+.14){const i=round((M.next-M.t0)/(B/4)),j=((i%16)+16)%16,at=max(n,M.next);
  if(M.stage){const bar=floor((M.next-M.s0+.01)/BAR);if(bar===MB){if(j<12&&j%4===0)sp('k',at,.9);if(j<12&&j%2)sp('h',at,.15+j*.03)}else if(bar<END){const a=(k,g,own)=>{if(!own)sp(k,at,g)};const c=CH[bar]||{};
     if([0,4,7,8,11,12].includes(j))a(j===7||j===11?'k2':'k',[7,11].includes(j)?.5:.9,c['k'+j]);if(j===4||j===12)a('s2',.85,c['s'+j]);if(j%2===0){if(!c['h'+j])a(j%4===2?'o':'h',.55)}else if([5,11,15].includes(j))a('h',.2)}}
  else{if(M.k&&j%4===0)sp('k',at,.85);if(M.s&&j%8===M.phase)sp('s',at,.7);if(M.h&&j%2===0&&M.next>=M.h)sp(j%4?'o':'h',at,.6)}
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
function blackout(){dead=now;S='dead';guide(null);humOff();M.on=false;bandOff();NT=[];if(ac){slide(420,30,T(),1.3,.3,'sawtooth')}$('#de').classList.add('on')}
function revive(){$('#de').classList.remove('on');life=3;score=max(0,score-500);add(0);FX.u.dark=0;tr=null;if(ac){hiss(T(),.6,200,6000,.3);bell(NOTE[0],T()+.25);bell(NOTE[4],T()+.35)}FX.u.exp=.8;back&&back()}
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
function start(){KEEP.clear();life=3;score=0;add(0);part={press:0,light:0,drum:0};tries=0;heat=0;bandOff();FX.u.dark=0;if(BX.k<.99){BX.go=now;hiss(T(),.7,300,7000,.35);slide(70,300,T(),.6,.25);FX.u.rays=2.5;FX.u.chroma=CALM?0:.08}M.on=false;M.stage=false;M.k=M.s=M.h=0;$('#ti').classList.remove('on');$('#re').classList.remove('on');$('#top').classList.add('on');guide(null);sp('cold',0,.9);play(0,70,pressIn)}
/* 1. プレス */
function pressIn(){back=pressIn;S='press';sT=T()+.25;f=71;dirF=1;pk=-1;guide('輪が重なったら タップ！')}
let pk=-1;const PT=()=>sT+3*B;
function pressStep(){const x=T()-LAT()-PT();f=lerp(71,80.6,cl((x+3*B)/(3*B)));const k=floor((x+3*B)/B+.001);if(k!==pk&&k>=0&&k<3){pk=k;beep(520+k*110,0,.12,.2,'square');slide(90,45,T(),.2,.45);FX.u.edge=.7+k*.25;FX.u.ec=[1,.1,.05];zoom=max(zoom,.45+k*.2)}if(x>min(.24,.14+tries*.035)+.02)miss(false)}
function pressHit(){const d=T()-LAT()-PT(),w=min(.24,.14+tries*.035);if(d<-.95)return;if(abs(d)<=w){const p=abs(d)<=.06,s=p?1000:600;part.press=max(200,s-tries*150);add(part.press);guide(null);sp('press',0,1);play(82,99,slotIn);clip.ev={84:()=>{win(p,fx(.5),fy(.66));flash=.3;fcol='#fff';boom(fx(.5),fy(.68),60,['#ffd83d','#fff','#ff9a3d'],520,-PI*1.02,PI*.02)},91:()=>{FX.u.rays=2;FX.u.rx=.5;FX.u.ry=.5;boom(fx(.5),fy(.5),24,BLUE,260);if(ac)bell(NOTE[7],T(),.12,1.2)}}}else miss(d<0)}
function miss(early){tries++;guide(null);sp('miss',0,.8);const x=lose(early?'はやい！':'おそい！',fx(.5),fy(.55));play(27,69,x?blackout:pressIn);clip.ev={30:()=>{shake=CALM?0:12}}}
/* 2. 投入口：青く光った時だけ開く */
const GP=1.05,GO=.5;let sk=0;function slotIn(){back=slotIn;S='slot';sT=T()+.15;f=191;sk=-1;guide('青く光ったら 下へはじけ！')}
const gate=()=>{const u=(((T()-LAT()-sT)%GP)+GP)%GP;return{open:u>GP-GO,u:cl((u-(GP-GO))/GO),r:u}};
function slotStep(){const u=(now*30)%14;f=191+(u<7?u:14-u);const g=gate(),k=floor((T()-LAT()-sT)/GP)*2+(g.open?1:0);if(k!==sk){sk=k;if(g.open){bell(NOTE[5],T(),.12,.4);FX.u.edge=.5;FX.u.ec=[.1,.7,1]}else beep(140,0,.07,.12,'square')}}
function slotGo(){const g=gate(),u=g.r-(GP-GO),good=g.open||u>-.07||g.r<.07;if(!good){ptr.d=false;if(lose('はじかれた！',fx(.18),fy(.53)))blackout();return}const p=u>.06&&u<.42;guide(null);add(p?500:300);part.press+=p?500:300;sp('slot',0,1);play(198,213,()=>{sp('scan',0,.8);flash=.5;fcol='#39c6ff';play(240,272,()=>trace(0));clip.ev={262:()=>{win(false,fx(.32),fy(.5))}};});dive(.18,.62,.42);clip.ev={202:()=>win(p,fx(.18),fy(.55))}}
/* 光の中へ飛びこむ寄り */
let DV=null;function dive(x,y,d){if(!CALM)DV={x,y,t:now,d}}
/* 3. 光を運ぶ。3回とも違う遊び。0=なぞる 1=電気の門をくぐる 2=ためて放つ */
const RT=[{a:273,b:293,d:[[279,-1,0],[291,0,1],[293,1,0]],h:307.5,e:326,s:'指でなぞって 光を運べ！',par:2.6,lim:9,pad:322,v:[.085,.062],orb:[275,277,279,281.5,284,286.5,289,291.5]},
 {a:328,b:347,d:[[336,-1,0],[345,0,1],[347,1,0]],h:361.5,e:380,s:'赤い電気が 消えたら通れ！',par:5,lim:16,pad:376,v:[.07,.045],gate:[[332,0],[337.5,.55],[342.5,.2]]},
 {a:382,b:402,d:[[395,-1,0],[400,0,1],[402,1,0]],h:415.5,e:440,s:'長押しで ためて はなせ！',par:9,lim:99,pad:436,v:[.04,.03]}];
/* 道の上の位置（画面の割合）。p から見た k の場所 */
const way=(r,p)=>{let x=0,y=0,l=r.a;for(const[e,dx,dy]of r.d){const n=max(0,min(p,e)-l);x+=dx*n*r.v[0];y+=dy*n*r.v[1];l=e;if(p<=e)break}return[x,y]};
const pin=(r,p,k)=>{const A=way(r,p),Z=way(r,k);return[fx(.5+Z[0]-A[0]),fy(.5+Z[1]-A[1])]};
let tr=null;function trace(i){back=()=>{if(i&&!M.on)relay(i);trace(i)};const r=RT[i];tr={i,r,p:r.a,q:r.a,idle:0,t:now,got:0,ch:0,hold:false,sp:0};S='trace';f=r.a;guide(r.s);humOn()}
function relay(i){M.on=true;M.stage=false;M.t0=T()+.1;M.next=M.t0;M.k=1;M.s=i>1?1:0;M.h=0;M.phase=4}
const dirAt=()=>{const{r,p}=tr;return r.d.find(d=>p<d[0]-.3)||r.d[r.d.length-1]};
const shut=o=>((now+o*1.7)%1.7)<.95;
function traceMove(dx,dy){if(!tr||tr.i===2||tr.st>0)return;const D=tr.r.d,i=max(0,D.findIndex(d=>tr.q<d[0]-.05)),d=D[i]||D[D.length-1],n=D[i+1],o=D[i-1],g=max(320,min(VW,460))/390*11;let k=dx*d[1]+dy*d[2];
 if(n&&tr.q>d[0]-3)k=max(k,dx*n[1]+dy*n[2]);if(o&&tr.q<o[0]+2)k=max(k,dx*o[1]+dy*o[2]);
 const w=hypot(dx,dy);if(k>w*.25){k=k*.6+w*.4;tr.q=min(tr.r.b,tr.p+(tr.i===1?2:9),tr.q+k/g);tr.idle=0}else if(k<-w*.8)tr.q=max(tr.r.a,tr.q+k/g*.5)}
function traceStep(dt){const r=tr.r,x0=fx(.5),y0=fy(.5);
 if(tr.i===2)return chargeStep(dt);
 tr.idle+=dt;tr.st=max(0,(tr.st||0)-dt);if(!ptr.d&&tr.idle>.7)tr.q=max(r.a,tr.q-dt*6);const gp=tr.q-tr.p,o=tr.p;let v=cl(gp>0?min(gp,max(gp*(1-Math.exp(-dt*16)),dt*9)):gp*(1-Math.exp(-dt*16)),-dt*30,dt*46);
 if(r.gate)for(const[g,ph]of r.gate)if(o<g&&o+v>=g-.05&&shut(ph)){v=0;tr.q=max(r.a,g-4);tr.st=.5;tr.idle=0;const dead=lose('ビリッ！',x0,y0);if(dead)return blackout()}
  else if(o<g&&o+v>=g){bell(NOTE[4+r.gate.findIndex(z=>z[0]===g)*2],T(),.16,.6);FX.u.edge=.8;FX.u.ec=[.1,.8,1];FX.u.rays=1.2;FX.u.rx=FX.u.ry=.5;boom(x0,y0,18,BLUE,260);if(!CALM)FX.wave(x0,y0,18,700)}
 tr.p+=v;tr.sp=lerp(tr.sp,abs(v)/dt,.25);dirF=v<0?-1:1;f=tr.p;const m=v/dt/22;humSet((tr.p-r.a)/(r.b-r.a),cl(abs(m)*.9+.15));FX.u.glow=max(FX.u.glow,.35+cl(abs(m))*.9);FX.u.chroma=max(FX.u.chroma,CALM?0:cl(abs(m))*.014);
 if(r.orb)while(tr.got<r.orb.length&&tr.p>=r.orb[tr.got]){bell(NOTE[tr.got],T(),.15,.55);boom(x0,y0,16,GOLD,250);FX.u.exp=max(FX.u.exp,.12);add(50);part.light+=50;tr.got++;zoom=max(zoom,.35);if(!CALM)FX.wave(x0,y0,12,600)}
 if(m>.1&&!CALM){const d=dirAt();for(let i=0;i<2;i++)if(random()<.7){const l=rnd(.25,.6);P.push({x:x0,y:y0,vx:-d[1]*190+rnd(-90,90),vy:-d[2]*190+rnd(-90,90),l,m:l,g:0,r:rnd(1.5,3.4),col:random()<.6?'#39d8ff':'#c8f6ff'})}if(random()<.16)zap(x0,y0,x0+rnd(-80,80),y0+rnd(-80,80),'#39d8ff',.13)}
 if(tr.p>=r.b-.12)return arrive();if(now-tr.t>r.lim&&!tr.late){tr.late=1;if(lose('電気切れ！',x0,y0))return blackout();trace(tr.i)}}
function chargeStep(dt){const r=tr.r,x0=fx(.5),y0=fy(.5);if(tr.go){const u=(now-tr.go)/.42;tr.p=lerp(r.a,r.b,cl(u*u*.4+u*.6));f=tr.p;dirF=1;tr.sp=40;FX.u.chroma=CALM?0:.05;FX.u.glow=2;FX.u.rays=1.5;const d=dirAt();if(!CALM)for(let i=0;i<4;i++)P.push({x:x0,y:y0,vx:-d[1]*620+rnd(-120,120),vy:-d[2]*620+rnd(-120,120),l:.35,m:.35,g:0,r:rnd(2,4),col:tr.pf?'#ffd83d':'#39d8ff'});if(u>=1)arrive();return}
 f=r.a;tr.st=max(0,(tr.st||0)-dt);if(tr.hold){tr.ch+=dt/1.3;humSet(cl(tr.ch)*1.4,.4+tr.ch);const k=cl(tr.ch);FX.u.glow=max(FX.u.glow,.4+k*1.6);FX.u.rays=max(FX.u.rays,k*1.3);FX.u.rx=FX.u.ry=.5;zoom=max(zoom,k*.9);shake=max(shake,CALM?0:k*k*5);if(!CALM&&random()<.3+k*.6){const a=rnd(0,TAU),R=rnd(120,220),l=.4;P.push({x:x0+cos(a)*R,y:y0+sin(a)*R,vx:-cos(a)*R/l,vy:-sin(a)*R/l,l,m:l,g:0,r:rnd(1.5,3.5),col:k>.8?'#ffd83d':'#39d8ff'})}if(random()<k*.35)zap(x0,y0,x0+rnd(-130,130)*k,y0+rnd(-130,130)*k,k>.8?'#ffc933':'#39d8ff',.12);
   if(tr.ch>=.8&&!tr.dg){tr.dg=1;bell(NOTE[6],T(),.16,.4)}if(tr.ch>1.16){tr.hold=false;tr.ch=0;tr.dg=0;tr.st=.5;if(lose('ためすぎ！',x0,y0))blackout()}}else{humSet(0,.12);tr.ch=max(0,tr.ch-dt*2)}}
function letGo(){if(!tr||!tr.hold)return;tr.hold=false;const k=tr.ch;tr.dg=0;if(k<.12)return;if(k<.62){tr.ch=0;tr.st=.35;if(lose('まだ弱い！',fx(.5),fy(.5)))blackout();return}tr.pf=k>=.8&&k<=1.08;tr.go=now;guide(null);hiss(T(),.5,400,9000,.5);slide(90,900,T(),.4,.22,'sawtooth');flash=.5;fcol=tr.pf?'#ffd83d':'#39d0ff'}
function arrive(){const{r,i}=tr,s=now-tr.t,p=i===2?tr.pf:s<=r.par,pts=p?700:450;humOff();guide(null);part.light+=pts;add(pts);sp('open',0,.7);tr=null;win(p,fx(.5),fy(.5));flash=.35;fcol='#2bc4ff';
 /* 動画の一打目が、曲の拍に重なるように流す */
 const n=T(),need=(r.h-r.b)/30;let hit;if(!M.on){hit=n+need;M.on=true;M.t0=hit;M.next=hit;M.k=1;M.s=M.h=0;M.phase=4;M.stage=false}else hit=M.t0+ceil((n+.3-M.t0)/B)*B;
 S='beat';bt={r,i,n,hit}}
let bt=null;const hitFx=(x,y,col,k=1)=>{if(!CALM)FX.wave(x,y,20*k,800);const st=S==='stage'?.32:1;FX.u.rays=max(FX.u.rays,1.1*k*st);FX.u.rx=(x-X0)/SW;FX.u.ry=(y-Y0)/SH;FX.u.exp=max(FX.u.exp,.14*k*st);zoom=max(zoom,.7*k);shake=max(shake,CALM?0:6*k);boom(x,y,22*k,col,340)};
function beatStep(){const{r,i,n,hit}=bt,x=T()-LAT();if(x<hit)f=lerp(r.b,r.h,cl((x-n)/(hit-n)));else{f=r.h+(x-hit)*30;
  if(!bt.k){bt.k=1;if(i===1){M.s=1;M.phase=((round((hit-M.t0)/(B/4))%8)+8)%8}if(i===2)M.h=T()}
  const nb=floor((x-hit)/(i===2?B/2:B));if(nb!==bt.nb){bt.nb=nb;hitFx(fx(.5),fy(.48),[BLUE,['#fff','#39e0ff'],['#ffb02e','#ffe08a']][i],i===2?.6:1)}}
 dirF=1;if(f>=r.e){if(i<2)trace(i+1);else stageIn(hit+3*B)}}
/* 4. ドラム。たたいた太鼓を、映像の青が本当に打つ */
const END=10,MB=9,CB='k0 s4 k8 s12|k0 s4 k8 s12|k0 s4 k8 h12|k0 s4 k8 k10|h0 h2 h4 k8 s12|k0 s4 s6 k10 k12|h0 h2 h4 k8 s12|k0 s4 s6 k10 k12'.split('|').map(b=>Object.fromEntries(b.split(' ').map(k=>[k,1]))),CH=[null,...CB];
/* 打つ瞬間のコマ。[広い絵, 寄った絵] と、太鼓が写っている場所 */
const HITS={0:[[469,476,.45,.68],[483,488,.55,.66],[456,461,.43,.68]],1:[[498,503,.27,.62],[496,497,.21,.57]],2:[[462,467,.84,.5],[489,492,.93,.4]]};
let NT=[],PD3=[],combo=0,stT=0,hits=0,mis=0,fever=false,sh=null,mash=0,msS=0,fin=null,lz3=0;const LN=['ベース','鍵盤','歌'],LC=['#39ffb0','#ffd83d','#c46bff'];
const PC=['#ffd83d','#39d8ff','#ff9a3d'];
function stageIn(s0){back=()=>{relay(2);M.h=T();stageIn(T()+B*2)};M.stage=true;M.s0=s0;M.t0=s0;const n=T();M.next=s0+ceil((max(M.next,n)-s0)/(B/4)-1e-6)*(B/4);NT=[];CH.forEach((b,i)=>{for(const k in b||{})NT.push({p:'ksh'.indexOf(k[0]),t:s0+i*BAR+ +k.slice(1)*B/4,j:0})});NT.push({p:0,t:s0+END*BAR,j:0,fin:1});NT.sort((a,b)=>a.t-b.t);combo=0;hits=0;mis=0;fever=false;sh=null;mash=0;msS=0;fin=null;lay=0;run=0;KEEP.clear();for(let k=0;k<3;k+=.25)KEEP.add(456+k);for(const i of[0,1,2])for(const h of HITS[i])for(let k=0;k<4;k++)KEEP.add(h[0]+k);S='stage';sp('rise',0,.7);bandOn(s0);guide('続けてたたくと 楽器がふえる！')}
function pads(){const r=min(VW*.15,VH*.078),y=min(VH-r-26,Y0+SH-r*.7);PD3=[[.205,y],[.5,y-r*.28],[.795,y]].map(([x,y],i)=>({x:VW/2+(x-.5)*min(VW,480),y,r,p:[1,0,2][i],a:0,e:0}))}
function strike(i,big){const v=HITS[i],w=big?v[2]:v[(floor((T()-M.s0)/BAR)+(fever?1:0))%2]||v[0];sh={a:w[0],b:w[1],t:T(),x:w[2],y:w[3]};return[fx(w[2]),fy(w[3])]}
const mashing=x=>x>M.s0+MB*BAR-.14&&x<M.s0+MB*BAR+3*B-.05;
function drum(i){const pd=PD3.find(q=>q.p===i),x=T()-LAT();if(fin)return;if(mashing(x))return mashHit(pd,i);let b=null;for(const n of NT)if(!n.j&&(n.p===i||n.fin)&&abs(n.t-x)<(n.fin?.2:.13)&&(!b||abs(n.t-x)<abs(b.t-x)))b=n;
 const big=b&&b.fin;pd.a=1;sp(['k','s2','o'][i],0,b?1.15:.35);if(!b)return;if(big)return finale(b,abs(b.t-x)<.07);
 const p=abs(b.t-x)<.055,[X,Y]=strike(i,big);b.j=p?2:1;combo++;run++;hits+=p?1:.6;const s=(p?100:60)*(1+min(9,floor(combo/4))*.1)|0;add(s);part.drum+=s;heat=min(1,heat+.05);
 zap(pd.x,pd.y-pd.r*.6,X,Y,PC[i],.2,p?2:1);boom(X,Y,p?30:14,[PC[i],'#fff'],p?430:280);boom(pd.x,pd.y,p?14:7,[PC[i]],260,-PI,0);hitFx(X,Y,[PC[i]],p?1:.55);FX.u.ec=i===0?[1,.7,.12]:i===1?[.1,.75,1]:[1,.45,.1];FX.u.edge=max(FX.u.edge,p?.38:.2);if(p)bell(NOTE[4+(combo%5)],T(),.06,.3);buzz(12);if(combo%10===0&&life<3){life++;bell(NOTE[8],T(),.18,1);boom(VW/2+(life-2)*30,33+SA,22,GOLD,220)}
 TX.length=0;TX.push({s:t(p?'ぴったり！':'いいね！'),col:p?'#ffe14d':'#7fe3ff',y:.2,sz:p?38:30,l:.4,m:.4});
 if(lay<3&&run>=NEED[lay]){run=0;lz3=1;lay++;fever=lay===3;band();const k=LC[lay-1];FX.u.exp=max(FX.u.exp,.3);FX.u.edge=1.1;FX.u.ec=[[.1,1,.6],[1,.75,.1],[.7,.3,1]][lay-1];say(LN[lay-1]+'が きた！',k,.2,42,1.1);[0,2,4].forEach((q,z)=>bell(NOTE[min(8,lay+1+q)],T()+z*.05,.13,.7));zap(34,100+lay*34,X,Y,k,.4,2);boom(38,100+(lay-1)*36+SA,26,[k,'#fff'],300)}}
/* 連打：どの太鼓でも、たたいた数だけ青も打ち、光がたまる */
function mashHit(pd,i){mash++;pd.a=1;const k=cl(mash/14);sp(i===2?'o':i?'s2':'k',0,.75+k*.4,1+k*.18);bell(NOTE[min(8,mash>>1)],T(),.05+.05*k,.22);const w=[HITS[1][1],HITS[2][1],HITS[1][0],HITS[2][0]][mash%4],X=fx(w[2]),Y=fy(w[3]);sh={a:w[0],b:w[1],t:T(),x:w[2],y:w[3]};const s=mash<=20?40:10;add(s);part.drum+=s;zap(pd.x,pd.y-pd.r*.6,X,Y,PC[i],.16);boom(X,Y,8+10*k,[PC[i],'#fff'],320);boom(pd.x,pd.y,6,[PC[i]],240,-PI,0);zoom=max(zoom,.4+k*.9);shake=max(shake,CALM?0:3+k*6);buzz(10);if(!CALM&&mash%3===0)FX.wave(X,Y,14+k*10,900)}
/* とどめ：ゆっくりになって、煙とシンバル。最後に青が笑う */
function finale(b,p){b.j=p?2:1;hits+=1;const s=(p?1500:1000)+min(mash,20)*20;add(s);part.drum+=s;fin={t:T(),p,k:0};bandOff();M.on=false;sp('fin',0,1.15);sp('k',0,1.1);sp('c',0,.9);PD3.forEach(q=>q.a=1);const X=fx(.45),Y=fy(.66);flash=.45;fcol='#fff';win(p,X,Y);TX.length=0;say(p?'ぴったり！':'いいね！','#ffe14d',.2,60,1.5);stop=.12;for(const q of PD3)zap(q.x,q.y,X,Y,PC[q.p],.5,2);for(let q=0;q<5;q++)zap(rnd(0,VW),0,X,Y,LC[q%3],.45)}
const CONF=['#ffd83d','#39c6ff','#c46bff','#ff5d8f','#39ffb0'];
function finStep(){const k=T()-fin.t;if(k<2){f=456+11.9*(k/2)**.8;FX.u.rays=max(FX.u.rays,.5);FX.u.rx=.45;FX.u.ry=.6;zoom=max(zoom,.2+k*.6)}else{f=k<2.12?495:496;if(!fin.k){fin.k=1;zoom=1.6;FX.u.edge=1.2;FX.u.ec=[.15,.75,1];bell(NOTE[8],T(),.16,1.4);bell(NOTE[6],T()+.09,.12,1.2);boom(fx(.45),fy(.33),50,GOLD,420)}zoom=max(zoom,.5+(k-2)*.7)}
 const n=floor(k*5);if(n!==fin.n&&k<3.2){fin.n=n;boom(rnd(.1,.9)*VW,rnd(.05,.4)*VH,18,CONF,330,0,TAU,260)}if(k>3.9)finish()}
function stageStep(){dirF=1;if(fin)return finStep();const n0=T(),x=n0-LAT(),u=x-M.s0,ms=u-MB*BAR;
 if(u<0)f=max(440,456+u*30);else if(u<BAR&&!sh)f=456+u*30;else if(sh){const k=(n0-sh.t)*30;f=min(sh.b,sh.a+k);if(k>16){const z=((k-16)*.5)%10;f=504+(z<5?z:10-z)}}else{const z=(u*14)%10;f=504+(z<5?z:10-z)}
 for(const k of KEEP)need(k);
 if(u>1.5&&hint)guide(null);
 if(ms>-.6&&msS<1){msS=1;say('連打！！','#ffe14d',.25,min(62,VW*.15),1.3);hiss(T(),1.6,400,9000,.22)}
 if(ms>0&&ms<3*B){const k=cl(mash/14);FX.u.glow=max(FX.u.glow,.5+k*.9);FX.u.edge=max(FX.u.edge,.25+k*.6);FX.u.ec=[1,.7,.15];if(!CALM&&random()<.2+k*.5){const a=rnd(0,TAU),R=rnd(150,240),X=fx(.47),Y=fy(.66),l=.45;P.push({x:X+cos(a)*R,y:Y+sin(a)*R,vx:-cos(a)*R/l,vy:-sin(a)*R/l,l,m:l,g:0,r:rnd(1.5,3.5),col:'#ffd83d'})}}
 if(ms>3*B-.08&&msS<2){msS=2;band(0,.03);say('とどめの 一発！','#ff9a3d',.25,min(48,VW*.115),.9);PD3.forEach(q=>q.a=0)}
 for(const n of NT)if(!n.j&&x>n.t+(n.fin?.2:.13)){n.j=-1;combo=0;run=0;heat*=.5;if(n.fin){M.on=false;bandOff();no();FX.u.red=.8;say('ミス！','#ff5a4a',.24,54);continue}mis++;const pd=PD3.find(q=>q.p===n.p);pd.e=1;fever=false;if(lay){lay--;band();boom(38,100+lay*36+SA,12,['#ff4a3a'],200)}if(mis%4===0){if(lose('ミス！',pd.x,pd.y))return blackout()}else{FX.u.red=max(FX.u.red,.45);FX.u.glitch=max(FX.u.glitch,CALM?0:.35);if(ac){slide(130,70,T(),.18,.22,'square')}}}
 const b=floor(u/B);if(u>=0&&b!==stT){stT=b;zoom=max(zoom,.2+heat*.35);FX.u.glow=max(FX.u.glow,.45+heat*.25)}
 if(u>END*BAR+1.9)finish()}
function finish(){if(S==='end')return;M.on=false;bandOff();S='end';const mx=NT.length,ac1=hits/mx,sc=score,st=(sc>3800?1:0)+(sc>6200?1:0)+(sc>8200?1:0);$('#top').classList.remove('on');$('#rk').textContent=t(st>2?'最高の演奏！':st>0?'いい演奏！':'もう少し！');$('#sc').textContent=sc.toLocaleString()+t('点');$('#dt').textContent=`${t('プレス')} ${part.press}　${t('光')} ${part.light}　${t('ドラム')} ${round(ac1*100)}%`;const is=[...document.querySelectorAll('#st i')];is.forEach(e=>e.classList.remove('y'));$('#re').classList.add('on');is.forEach((e,i)=>{if(i<st)setTimeout(()=>{e.classList.add('y');bell(NOTE[[4,6,8][i]],T(),.2,1);boom(VW/2+(i-1)*52,VH*.5,26,GOLD,300);FX.u.edge=1;FX.u.ec=[1,.7,.1]},250+i*260)});endT=now}
let endT=0;
/* ---------- 操作 ---------- */
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){ }if(ac&&ac.state!=='running')ac.resume();
 if(S==='press')return pressHit();if(S==='trace'&&tr&&tr.i===2&&!tr.go&&!(tr.st>0)){tr.hold=true;tr.ch=0;ptr={d:true,id:e.pointerId,x:e.clientX,y:e.clientY,sx:0,sy:0,t:0};return}if(S==='stage'){let b=null;for(const q of PD3){const d=hypot(e.clientX-q.x,e.clientY-q.y);if(!b||d<b.d)b={d,q}}if(e.clientY>PD3[0].y-PD3[0].r*2.6)drum(b.q.p);return}
 if(ptr.d)return;ptr={d:true,id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()}});
cv.addEventListener('pointermove',e=>{if(!ptr.d||e.pointerId!==ptr.id)return;const dx=e.clientX-ptr.x,dy=e.clientY-ptr.y;ptr.x=e.clientX;ptr.y=e.clientY;if(S==='trace')traceMove(dx,dy);if(S==='slot'){const d=e.clientY-ptr.sy;if(d>40){ptr.d=false;slotGo()}}});
const up=e=>{if(e.pointerId===ptr.id){ptr.d=false;letGo()}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keyup',e=>{if(e.key===' ')letGo()});addEventListener('keydown',e=>{if(e.repeat&&S!=='trace')return;const k=e.key;if(S==='trace'&&tr&&tr.i===2){if(k===' '&&!tr.hold&&!tr.go&&!(tr.st>0)){tr.hold=true;tr.ch=0}return}if(S==='press'&&(k===' '||k==='Enter')){e.preventDefault();pressHit()}else if(S==='slot'&&k==='ArrowDown')slotGo();else if(S==='trace'){const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[k];if(m)traceMove(m[0]*34,m[1]*34)}else if(S==='stage'){const i={f:1,ArrowLeft:1,' ':0,ArrowDown:0,j:2,ArrowRight:2}[k];if(i!==undefined)drum(i)}});
$('#mute').onclick=()=>{snd=!snd;if(mas)mas.gain.value=snd?.8:0;$('#mute').textContent=snd?'♪':'✕';$('#mute').setAttribute('aria-pressed',snd)};
document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else ac.resume()}});
/* ---------- 毎コマ ---------- */
function clipStep(){const g=clip,x=g.a+(now-g.t)*30*g.rate;f=min(x,g.b);if(g.ev)for(const k in g.ev)if(x>=+k){const h=g.ev[k];delete g.ev[k];h()}if(x>=g.b+1&&clip===g&&S==='clip'){clip=null;g.then()}}
const PERF={n:0,s:0};
function draw(dt=.016){const E=FX.u;let bx=[X0,Y0,SW,SH];
 if(BX.k<.999||BX.go){let k=.66;if(BX.go){const u=cl((now-BX.go)/.75);k=lerp(.66,1,1-(1-u)**4);if(u>=1){BX.go=0;BX.k=1}}else k=BX.k;const cy=lerp(VH*.36,Y0+SH/2,cl((k-.66)/.34));bx=[VW/2-SW*k/2,cy-SH*k/2,SW*k,SH*k]}
 const q=shake>.3?shake:0;bx[0]+=q?rnd(-q,q)*.6:0;bx[1]+=q?rnd(-q,q)*.6:0;
 E.cx=E.cy=.5;E.punch=(CALM?0:.045*zoom);if(DV){const u=(now-DV.t)/DV.d;if(u>1)DV=null;else{E.punch+=u*u*1.5;E.cx=DV.x;E.cy=DV.y;E.rays=max(E.rays,u*2);E.rx=DV.x;E.ry=DV.y}}
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,VW,VH);if(!FX.draw(last,bx,now)&&last){c.fillStyle='#060a14';c.fillRect(0,0,VW,VH);c.drawImage(last,...bx);if(E.red>.05){c.fillStyle=`rgba(255,30,20,${E.red*.4})`;c.fillRect(0,0,VW,VH)}if(E.dark){c.fillStyle=`rgba(0,0,0,${E.dark})`;c.fillRect(0,0,VW,VH)}}
 if(BX.k<.999||BX.go){const a=BX.go?1-cl((now-BX.go)/.4):1;c.globalAlpha=a;c.strokeStyle='#bfefff';c.lineWidth=3;c.beginPath();c.roundRect(bx[0]-3,bx[1]-3,bx[2]+6,bx[3]+6,18);c.stroke();c.globalAlpha=a*.35;c.strokeStyle='#39c6ff';c.lineWidth=12;c.stroke();c.globalAlpha=1}
 const L2=(x,y,r,col,w,a)=>{c.globalCompositeOperation='lighter';ring(x,y,r,col,w*3.2,a*.22);ring(x,y,r,col,w*1.5,a*.7);ring(x,y,r,'#fff',w*.5,a);c.globalCompositeOperation='source-over'};
 if(S==='press'){const x=T()-LAT()-PT(),u=cl((x+3*B)/(3*B)),bx=fx(lerp(.34,.505,u)),by=fy(lerp(.55,.558,u)),r=SW*lerp(.125,.165,u),g=abs(x)<.07,col=g?'#ffd83d':x>-.45?'#ffb02e':'#39d0ff';L2(bx,by,r,col,4,.9);if(x>-3*B-.2){L2(bx,by,r+max(0,-x)*SW*.42,col,6,cl(.3+u));lum(bx,by,r*1.7,col,.12+.25*u)}
  for(let i=0;i<4;i++){const on=x>=(i-3)*B-.02;lum(VW/2+(i-1.5)*34,fy(.88),on?26:9,i===3?'#ffd83d':'#ff4a3a',on?1:.4)}}
 if(S==='slot'){const g=gate(),x=fx(.18),y=fy(.535),w=SW*.145;if(g.open){const a=sin(cl(g.u)*PI)**.5;c.globalCompositeOperation='lighter';const q=c.createLinearGradient(0,y-SH*.34,0,y);q.addColorStop(0,'#2bb8ff00');q.addColorStop(1,'#2bb8ffcc');c.globalAlpha=a*.75;c.fillStyle=q;c.fillRect(x-w,y-SH*.34,w*2,SH*.34);c.globalCompositeOperation='source-over';lum(x,y,w*1.9,'#39d0ff',a);for(let i=0;i<3;i++){const k=(now*2.4+i/3)%1,Y=y-SH*.22+k*SH*.24;c.globalAlpha=sin(k*PI)*a;c.strokeStyle='#fff';c.lineWidth=8;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(x-22,Y-11);c.lineTo(x,Y+9);c.lineTo(x+22,Y-11);c.stroke()}c.globalAlpha=1}
  else{for(let i=0;i<2;i++)drawBolt({x:x-w,y:y-4,X:x+w,Y:y-4,col:'#ff3a2a',l:1,m:1,s:i*31});lum(x,y,w*1.3,'#ff3a2a',.5)}}
 if(S==='trace'&&tr){const r=tr.r,d=dirAt(),x=fx(.5),y=fy(.5);
  if(r.orb)for(let i=tr.got;i<r.orb.length;i++){const[X,Y]=pin(r,tr.p,r.orb[i]);if(X<-40||X>VW+40||Y<-40||Y>VH)continue;lum(X,Y,24+5*sin(now*8+i),'#ffc933',.95)}
  if(r.gate)for(const[g,ph]of r.gate){if(tr.p>=g)continue;const[X,Y]=pin(r,tr.p,g),dd=r.d.find(z=>g<z[0]),v=dd[2]!==0,on=shut(ph),L=48;if(X<-60||X>VW+60||Y<-60||Y>VH+60)continue;const a=[X-(v?L:0),Y-(v?0:L),X+(v?L:0),Y+(v?0:L)];if(on){for(let i=0;i<3;i++)drawBolt({x:a[0],y:a[1],X:a[2],Y:a[3],col:'#ff3a2a',l:1,m:1,s:i*17+g});lum(X,Y,70,'#ff3a2a',.55);const z=((now+ph*1.7)%1.7)/.95;c.strokeStyle='#39ffb0';c.lineWidth=5;c.lineCap='butt';c.beginPath();c.arc(X,Y,30,-PI/2,-PI/2+TAU*cl(z));c.stroke()}else lum(X,Y,34,'#39ffb0',.4);lum(a[0],a[1],22,on?'#ff3a2a':'#39ffb0',1);lum(a[2],a[3],22,on?'#ff3a2a':'#39ffb0',1)}
  lum(x,y,54+8*sin(now*11)+min(40,tr.sp*2),'#39d0ff',.8);
  if(tr.i<2){for(let i=0;i<3;i++){const a=((now*1.7)%1+i/3)%1,q=46+a*80;c.save();c.translate(x+d[1]*q,y+d[2]*q);c.rotate(Math.atan2(d[2],d[1]));c.globalAlpha=sin(a*PI)*(tr.idle>.15?1:.35);c.globalCompositeOperation='lighter';c.lineCap=c.lineJoin='round';for(const[w,k]of[[16,'#ff9a1c55'],[6,'#ffe98a']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-10,-17);c.lineTo(8,0);c.lineTo(-10,17);c.stroke()}c.restore()}
   const w=min(VW*.74,320),lf=cl(1-(now-tr.t)/r.lim),Y=fy(.9),k=lf<.35?'#ff4a3a':'#39d0ff';c.fillStyle='#000a';c.beginPath();c.roundRect((VW-w)/2-4,Y-8,w+8,16,8);c.fill();c.fillStyle=k;c.beginPath();c.roundRect((VW-w)/2,Y-4.5,max(9,w*lf),9,4.5);c.fill();lum((VW-w)/2+w*lf,Y,22,k,1)}
  else if(!tr.go){const k=cl(tr.ch,0,1.16),R=SW*.2,g=tr.ch>=.8&&tr.ch<=1.08,col=tr.ch>1.08?'#ff3a2a':g?'#ffd83d':'#39d0ff';c.lineCap='butt';const arc=(a,b,co,w,al)=>{c.globalAlpha=al;c.strokeStyle=co;c.lineWidth=w;c.beginPath();c.arc(x,y,R,-PI/2+a/1.16*TAU,-PI/2+b/1.16*TAU);c.stroke();c.globalAlpha=1};arc(0,1.16,'#04102a',18,.7);arc(.62,.8,'#39d0ff',12,.4);arc(.8,1.08,'#ffd83d',14,.6+.3*sin(now*10));arc(1.08,1.16,'#ff3a2a',14,.8);if(k>0){c.globalCompositeOperation='lighter';arc(0,k,col,20,.35);arc(0,k,'#fff',6,1);c.globalCompositeOperation='source-over';const A=-PI/2+k/1.16*TAU;lum(x+cos(A)*R,y+sin(A)*R,30,col,1)}lum(x,y,60+k*90,col,.5+k*.4);if(!tr.hold){const a=.5+.5*sin(now*6);L2(x,y,40+a*14,'#ffd83d',4,.9-.5*a)}}}
 if(S==='stage'){const x=T()-LAT(),en=cl((x-M.s0+.5)*2);if(heat>.05||fever){c.globalCompositeOperation='lighter';const n=fever?8:5;for(let i=0;i<n;i++){const A=PI/2+(i-(n-1)/2)*.13+(CALM?0:sin(now*1.9+i*1.3)*.2),l=VH*.5,X=VW*(i+.5)/n,g=c.createLinearGradient(X,0,X+cos(A)*l,sin(A)*l),k=['#2b8cff','#ffc933','#ff4fa0','#39ffd0'][i%4];g.addColorStop(0,k+'aa');g.addColorStop(1,k+'00');c.globalAlpha=(fever?.34:heat*.22)*(.6+.4*min(1,zoom));c.fillStyle=g;c.beginPath();c.moveTo(X-5,0);c.lineTo(X+5,0);c.lineTo(X+cos(A-.07)*l,sin(A-.07)*l);c.lineTo(X+cos(A+.07)*l,sin(A+.07)*l);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  const SRC={0:[.47,.67],1:[.25,.6],2:[.84,.5]};
  /* 音の玉が、映像の太鼓から手前へ飛んでくる */
  for(const n of NT){const dt=n.t-x;if(n.j||dt>1.05||dt<-.13)continue;const pd=PD3.find(k=>k.p===n.p),u=cl(1-dt/1.05,0,1.12),e=u*u*.75+u*.25,s=SRC[n.p],X=lerp(fx(s[0]),pd.x,e),Y=lerp(fy(s[1]),pd.y,e)-sin(cl(u)*PI)*26,R=lerp(9,pd.r*.98,e*e*.8+e*.2)*(n.fin?1.5:1),k=n.fin?'#ff5ad0':PC[n.p];
   const u2=max(0,u-.12),e2=u2*u2*.75+u2*.25,X2=lerp(fx(s[0]),pd.x,e2),Y2=lerp(fy(s[1]),pd.y,e2)-sin(cl(u2)*PI)*26;c.globalCompositeOperation='lighter';const g=c.createLinearGradient(X2,Y2,X,Y);g.addColorStop(0,k+'00');g.addColorStop(1,k+'cc');c.strokeStyle=g;c.lineWidth=R*.7;c.lineCap='round';c.beginPath();c.moveTo(X2,Y2);c.lineTo(X,Y);c.stroke();c.globalCompositeOperation='source-over';lum(X,Y,R*1.9,k,cl(.4+u*.5));c.globalAlpha=cl(u*1.8);c.fillStyle='#04102a';c.beginPath();c.arc(X,Y,R*1.08+3,0,TAU);c.fill();const o=c.createRadialGradient(X-R*.3,Y-R*.35,R*.1,X,Y,R);o.addColorStop(0,'#fff');o.addColorStop(.35,k);o.addColorStop(1,k);c.fillStyle=o;c.beginPath();c.arc(X,Y,R,0,TAU);c.fill();c.globalAlpha=1}
  if(!fin||T()-fin.t<.5)PD3.forEach(q=>{const im=PIM[q.p],r=q.r*(1-.12*q.a),k=q.e>.1?'#ff3a2a':PC[q.p];c.save();c.globalAlpha=en;c.beginPath();c.arc(q.x,q.y,r*.86,0,TAU);c.fillStyle='#0b1226';c.fill();c.clip();if(im)c.drawImage(im,q.x-r,q.y-r,r*2,r*2);if(q.e>.05){c.globalAlpha=q.e*.6;c.fillStyle='#ff2010';c.fillRect(q.x-r,q.y-r,r*2,r*2)}c.restore();if(q.a>.02)lum(q.x,q.y,r*2.1,k,q.a);L2(q.x,q.y,r*.9,k,4+4*q.a,en*(.75+.25*q.a))});
  const mm=mashing(x);if(mm){const a=.5+.5*sin(now*26);PD3.forEach(q=>L2(q.x,q.y,q.r*(1.05+a*.12),'#fff',4,.8))}
  if(mash&&!fin&&x<M.s0+END*BAR){const w=min(VW*.7,300),k=cl(mash/14),Y=PD3[1].y-PD3[1].r*1.55;c.fillStyle='#000b';c.beginPath();c.roundRect((VW-w)/2-4,Y-10,w+8,20,10);c.fill();c.fillStyle=k<1?'#ffd83d':'#fff';c.beginPath();c.roundRect((VW-w)/2,Y-6,max(12,w*k),12,6);c.fill();lum((VW-w)/2+w*k,Y,30,'#ffd83d',1);txt(String(mash),VW/2,fy(.115),50+min(22,mash*1.2)+zoom*8,'#ffd83d','center',900,'#ff7a1c')}
  /* 楽器の札：続けてたたくほど、上から順に灯る */
  if(!fin&&!hint)LN.forEach((nm,i)=>{const Y=100+i*36+SA,on=i<lay,pr=i===lay?cl(run/NEED[i]):0,k=LC[i],w=66;if(on)lum(12+w/2,Y,46+(i===lay-1?lz3*40:0),k,.35+.25*min(1,zoom));c.globalAlpha=en;c.fillStyle=on?k:'#0a1020cc';c.beginPath();c.roundRect(10,Y-13,w,26,13);c.fill();if(pr>0){c.save();c.clip();c.fillStyle=k+'88';c.fillRect(10,Y-13,w*pr,26);c.restore()}c.strokeStyle=k;c.globalAlpha=en*(on?1:.55);c.lineWidth=2;c.stroke();c.font='900 13px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=on?'#0a1020':'#dfe9ff';c.fillText(t(nm),10+w/2,Y+1);c.globalAlpha=1});
  if(combo>3&&!mm&&!mash&&!fin)txt(combo+' COMBO',VW/2,fy(.105),30+min(12,combo*.4)+zoom*4,fever?'#ff9a1c':'#ffe14d','center',900,fever?'#ff5a1c':'#ff9a1c')}
 c.globalCompositeOperation='lighter';for(const p of P){const a=cl(p.l/p.m*1.5);c.globalAlpha=a;c.strokeStyle=p.col;c.lineCap='round';c.lineWidth=p.r*.9;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);c.stroke();const r=p.r*3.6;c.drawImage(spr(p.col),p.x-r,p.y-r,r*2,r*2)}c.globalAlpha=1;for(const b of BO)drawBolt(b);c.globalCompositeOperation='source-over';
 if(flash>.02){c.globalAlpha=flash*(CALM?.25:.7);c.fillStyle=fcol;c.fillRect(0,0,VW,VH);c.globalAlpha=1}
 if(S!=='title'&&S!=='end')for(let i=0;i<3;i++){const x=VW/2+(i-1)*30,y=33+SA,on=i<life,p=i===life?lz:0;lum(x,y,on?24:12,on?'#ffd83d':'#ff3a2a',on?.75:.25+p);c.fillStyle=on?'#fff6c8':'#4a2430';c.beginPath();c.moveTo(x+3,y-12);c.lineTo(x-7,y+2);c.lineTo(x-1,y+2);c.lineTo(x-3,y+12);c.lineTo(x+7,y-3);c.lineTo(x+1,y-3);c.closePath();c.fill()}
 if(hint)txt(hint.s,VW/2,S==='stage'?fy(.13):fy(.13),min(31,VW*.072)*(1+.04*sin(now*6)),'#a8ecff','center',900,'#18a8ff');
 for(const x of TX){const u=1-x.l/x.m;c.globalAlpha=cl(x.l/x.m*2.4);txt(x.s,VW/2,fy(x.y),x.sz*(u<.12?lerp(1.9,1,u/.12):1+.05*sin(u*PI)),x.col,'center',900,x.col);c.globalAlpha=1}}
let SA=0;
const PIM=[];async function padPics(){for(const[i,r]of RT.entries()){const b=await createImageBitmap(BL[r.pad]),k=document.createElement('canvas');k.width=k.height=220;const s=576*.86;k.getContext('2d').drawImage(b,576*.505-s/2,1024*.492-s/2,s,s,0,0,220,220);b.close();PIM[i]=k}}
let lt=0;function frame(ms){requestAnimationFrame(frame);const raw=(ms-lt)/1000,dt=min(.05,max(.001,raw));lt=ms;if(ac&&ac.state==='suspended'&&S!=='title')return draw();
 /* 遅い端末では、光の細かさを自動で下げる */
 if(raw<.2&&S!=='title'){PERF.n++;PERF.s+=raw;if(PERF.n>=75){if(PERF.s/PERF.n>.0235)FX.lower();PERF.n=PERF.s=0}}
 if(stop>0){stop-=raw;if(S==='clip'&&clip)clip.t+=dt;now+=dt;fade(dt);seq();return draw()}
 now+=dt;
 if(S==='title'){const u=(now*30)%130;f=u<65?u:130-u;f=min(66,f);dirF=u<65?1:-1}else if(S==='clip')clipStep();else if(S==='press')pressStep();else if(S==='slot')slotStep();else if(S==='trace')traceStep(dt);else if(S==='beat')beatStep();else if(S==='stage')stageStep();else if(S==='end'){const z=((now-endT)*14)%10;f=504+(z<5?z:10-z)}
 seq();if(S==='trace'&&tr)fine(f,tr.sp||0);else if(S==='stage'&&fin&&f<468)fine(f,5);else if(S==='press'||S==='slot')fine(f,8);else show(f);fade(dt);draw(dt)}
function fade(dt){const E=FX.u,k=(v,r)=>v*Math.exp(-dt*r);shake=k(shake,9);if(shake<.3)shake=0;flash=k(flash,9);zoom=k(zoom,6);lz=k(lz,2);lz3=k(lz3,2.5);E.rays=k(E.rays,4.5);E.chroma=k(E.chroma,7);E.red=k(E.red,3.6);if(E.red<.01)E.red=0;E.glitch=E.glitch>.03?k(E.glitch,5):0;E.edge=k(E.edge,3.4);E.exp=k(E.exp,6);E.glow=.45+(S==='stage'?heat*.08-.2:0)+k(E.glow-.45-(S==='stage'?heat*.08-.2:0),5);const D2=S==='dead'?.86:S==='end'?.25:S==='title'?.1:0;E.dark+=(D2-E.dark)*(1-Math.exp(-dt*(S==='dead'?3:8)));E.sat+=((S==='dead'?.15:1.08)-E.sat)*(1-Math.exp(-dt*5));FX.step(dt);
 PD3.forEach(q=>{q.a=k(q.a,11);q.e=k(q.e,5)});for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.vy+=(p.g??420)*dt;p.vx*=1-dt*1.2;p.x+=p.vx*dt;p.y+=p.vy*dt}for(let i=BO.length-1;i>=0;i--)if((BO[i].l-=dt)<=0)BO.splice(i,1);for(let i=TX.length-1;i>=0;i--)if((TX[i].l-=dt)<=0)TX.splice(i,1)}
/* ---------- 読みこみ ---------- */
const go=$('#go');async function load(){go.disabled=true;try{const ix=await(await fetch('assets/index.json?v=5')).json(),tot=ix.a.size+ix.b.size+ix.c.size+ix.m.size;let g=0;const cb=n=>{g+=n;go.textContent=`${t('準備中')} ${min(99,floor(g/tot*100))}%`};const a=pack('a',ix.a,cb);a.then(()=>{if(!lt)requestAnimationFrame(frame)}).catch(()=>{});await Promise.all([a,pack('b',ix.b,cb),pack('c',ix.c,cb),pack('m',ix.m,cb).catch(()=>{}),...SN.map(async n=>{const r=await fetch('assets/'+n);if(!r.ok)throw Error(n);RAW[n]=await r.arrayBuffer()})]);await padPics();go.textContent=t('スタート');go.disabled=false;go.onclick=begin}catch(e){console.error(e);go.textContent=t('読みこめませんでした。もう一度');go.disabled=false;go.onclick=load}}
let bg=false;async function begin(){if(bg)return;bg=true;try{audio();ac.resume();if(!SB.k)await Promise.all(SN.map(dec))}catch(e){console.error(e)}bg=false;start()}
$('#ag').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();start()};
BX.k=.66;$('#rv').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();revive()};fit();SA=parseFloat(getComputedStyle($('#top')).paddingTop)-8||0;load();
window.__g={get s(){return S},get f(){return lastF},get want(){return curF},get score(){return score},get part(){return part},get tr(){return tr},NT:()=>NT,T,LAT,PT,M,drum,PD3:()=>PD3,get ac(){return ac},BM,dirAt,get hits(){return hits},gate,shut,get life(){return life},FX,get fever(){return fever},get lay(){return lay},get mash(){return mash},mashing,get fin(){return fin},M,get BO(){return BO.length},RT};
