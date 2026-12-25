'use strict';
/* 動画「赤いコインを入れたら、工場が踊りだした」の映像を、そのまま遊ぶ。番号 f は動画のコマ（1秒30コマ）。red/build.py が作る */
const $=q=>document.querySelector(q),{min,max,abs,floor,ceil,sin,cos,PI,random,hypot,round}=Math,TAU=PI*2;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,u)=>a+(b-a)*u,rnd=(a,b)=>a+random()*(b-a);
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,JA=(new URLSearchParams(location.search).get('lang')||navigator.language||'ja').startsWith('ja');
const L=JA?{}:{'準備中':'Loading','スタート':'START','もう一回':'PLAY AGAIN','チャンネル登録':'SUBSCRIBE','👍 いいね！':'👍 LIKE','元の動画へ':'The video','YouTubeが ひらきます':'Opens YouTube','光を ためています…':'Charging the light…','ぴったり！':'PERFECT!','いいね！':'GOOD!','ミス！':'MISS!','停電！':'BLACKOUT!','ここから もう一回':'RETRY FROM HERE','工場の電気が 落ちてしまった…':'The factory lost its power…','はやい！':'TOO EARLY!','おそい！':'TOO LATE!','ちがう！':'WRONG WAY!','点':'','読みこめませんでした。もう一度':'Could not load. Retry',
'輪が重なったら タップ！':'Tap when the rings meet!','コインに なった！':"YOU'RE A COIN!",'輪が 閉じたら 上へ はじけ！':'Flick UP as the ring closes!','連打で 工場を おこせ！':'TAP TAP TAP! Wake it up!','起動！！':'POWER ON!!','光を 矢印へ はじけ！':'Flick the light that way!','つぎは はやいぞ！':'Faster this time!','もっと はやく！':'EVEN FASTER!','ライト 点灯！':'LIGHTS ON!','スピーカー 起動！':'SPEAKERS ON!','ミラーボール 降下！':'MIRROR BALL!','フロア 点灯！':'DANCE FLOOR!',
'上へ はじいて 登場！':'Flick UP to rise!','輪が 閉じたら PLAY！':'Hit PLAY as the ring closes!','ビートに あわせて タップ！':'Tap with the beat!','お手本':'WATCH…','きみの番！':'YOUR TURN!','まきもどし！':'REWIND!',
'横に すべらせて 光を おいかけろ！':'Slide sideways! Chase the light!','左右に こすれ！':'Rub left and right!','輪に あわせて こすれ！':'Scratch as each ring closes!','光った パッドを たたけ！':'Hit the glowing pads!','左右を よく見ろ！':'Left or right? Watch!','輪が 閉じたら はじけ！':'Flick as the ring closes!','2回 はじけ！':'Flick TWICE!',
'つまみ':'KNOB','スクラッチ':'SCRATCH','パッド':'PADS','スピンバック':'SPINBACK','タップ':'TAP','ストップ':'STOP','つぎ':'NEXT','カンペキ！':'FLAWLESS!',
'プレス':'PRESS','ヨウセツ':'WELDER','ハコビ':'CARRIER','フタゴ':'TWINS','ソウジ':'CLEANER','が おどりだした！':' JOINS THE DANCE!','全員 集合！ リミックス！':'ALL HERE! REMIX!',
'とめろ！':'STOP IT!','タップ！':'TAP!','たたけ！':'HIT!','こすれ！':'RUB!','はじけ！':'FLICK!','まわせ！':'TURN!','さわるな！':"DON'T TOUCH!",'シーッ！':'SHHH!','がまん できた！':'NICE RESTRAINT!','もう一回 PLAY！':'PLAY IT AGAIN!','なんでも あり！ あばれろ！':'GO WILD! Tap, rub, flick!','さいごは 上へ！':'LAST ONE: UP!','最高潮！！':'MAX HYPE!!',
'最高の DJ！':'WORLD-CLASS DJ!','いい DJ！':'GREAT DJ!','もう少し！':'Almost there!','ノリ':'GROOVE','最大コンボ':'BEST COMBO'};
const t=s=>L[s]??s;
if(!JA){$('#de h1').textContent=t('停電！');$('#de p').textContent=t('工場の電気が 落ちてしまった…');$('#rv').textContent=t('ここから もう一回');document.documentElement.lang='en';document.title='Coin Factory DJ: Red | KEIKI LAB';$('#ti h1').textContent='COIN FACTORY DJ';$('#ti p').innerHTML='You are the red coin.<br>Make the whole factory dance!<br>Better with sound on.';$('#sb span').textContent=t('チャンネル登録');$('#sb small').textContent=t('YouTubeが ひらきます');$('#yt span').textContent=t('👍 いいね！');$('#yt small').textContent=t('元の動画へ');$('#ag').textContent=t('もう一回')}
/* ---------- 映像：場面ごとの短い動画（H.264）を、要るコマだけその場で開く。開けない端末では、半分のコマ数の静止画 ----------
   開いたコマは、すぐGPUの絵（テクスチャ）にしてためる。いったん普通の画像にすると、Safariでは1コマ40ミリ秒もかかって、かくつく */
const VA=1,BM=new Map(),AGE=new Map(),KEEP=new Set(),WANT=new Map(),VD=[],CL=[],CI=new Int16Array(1980).fill(-1),PB=[],ST=new Map(),ms_=()=>performance.now();
let last=null,lastF=-1,curF=0,dirF=1,ixs=null,HW=true,CFG=null,verr=0;
function indexFilm(){ixs.p.forEach((p,i)=>{let o=0;PB[i]={b:null,got:0,size:p.size};for(const[a,l]of p.c){const q=[];for(const x of l){q.push(o);o+=x}for(let k=0;k<l.length;k++)CI[a+k]=CL.length;CL.push({a,n:l.length,p:i,o:q,l})}});ixs.w.forEach((w,i)=>{let o=0;for(const[f,l]of w.f){ST.set(f,[i,o,l]);o+=l}})}
const snapF=f=>{f=round(f);if(HW||!(CI[f]>=0))return f;return f-((f-CL[CI[f]].a)&1)};
/* そのコマの分まで、もう届いているか */
const endOf=f=>{const c=CL[CI[f]];if(HW)return[c.p,c.o[f-c.a]+c.l[f-c.a]];const s=ST.get(snapF(f));return[s[0],s[1]+s[2]]},here=f=>{const[p,e]=endOf(f);return PB[p].got>=e};
function trim(){if(BM.size<=50)return;const a=[...AGE].filter(([k])=>k!==lastF&&!KEEP.has(k)).sort((x,y)=>x[1]-y[1]);for(const[k]of a){if(BM.size<=44)break;BM.get(k).close();BM.delete(k);AGE.delete(k)}}
const put=(f,b)=>{if(BM.has(f))b.close();else{BM.set(f,b);AGE.set(f,ms_());trim()}};
let OUT=0;async function shot(q){const f=round(q.timestamp/1000);OUT=ms_();verr=max(0,verr-.04);if(WANT.has(f)&&!BM.has(f))try{put(f,FX.mk(q)||await createImageBitmap(q))}catch(e){bad(e)}WANT.delete(f);q.close()}
/* 絵の部品が消えた時（端末の都合）は、ためたコマを捨てて開き直す */
FX.lost=()=>{BM.clear();AGE.clear();last=null;lastF=-1};
function mkD(){const v={d:null,c:-1,i:0,u:0,x:false};try{v.d=new VideoDecoder({output:shot,error:e=>{v.x=true;bad(e)}});v.d.configure(CFG)}catch(e){v.x=true;bad(e)}return v}
const closeD=()=>{for(const v of VD)try{v.d.close()}catch(e){}VD.length=0;WANT.clear()};
function bad(e){console.warn('film',String(e));WANT.clear();if(++verr>5)toStill()}
function need(f){if(!(CI[f]>=0)||!here(f)||HW&&!CFG)return;if(!HW)return needS(snapF(f));if(BM.has(f)){AGE.set(f,ms_());return}if(WANT.has(f))return;const k=CI[f],q=CL[k],j=f-q.a;let v=VD.find(v=>!v.x&&v.c===k&&v.i<=j);
 if(!v){const o=VD.length<3?null:VD.reduce((a,b)=>b.x||!a.x&&b.u<a.u?b:a);if(!o||o.x){v=mkD();if(o)VD[VD.indexOf(o)]=v;else VD.push(v);if(v.x)return}else v=o;v.c=k;v.i=0}
 if(v.d.decodeQueueSize>40)return;const n=ms_();WANT.set(f,n);v.u=n;try{while(v.i<=j){const i=v.i++;v.d.decode(new EncodedVideoChunk({type:i?'delta':'key',timestamp:(q.a+i)*1000,data:PB[q.p].b.subarray(q.o[i],q.o[i]+q.l[i])}))}}catch(e){v.x=true;bad(e)}}
function needS(f){if(BM.has(f)){AGE.set(f,ms_());return}const s=ST.get(f);if(!s||WANT.has(f)||WANT.size>7)return;WANT.set(f,ms_());createImageBitmap(new Blob([PB[s[0]].b.subarray(s[1],s[1]+s[2])],{type:'image/webp'})).then(b=>{WANT.delete(f);const m=FX.mk(b);if(m)b.close();put(f,m||b)}).catch(()=>WANT.delete(f))}
/* 場面の終わりで、解凍器の中に残ったコマを出し切る。出てこないコマは、もう一度たのむ */
function pump(){const n=ms_();for(const v of VD)if(!v.x&&v.c>=0&&v.i>=CL[v.c].n&&n-v.u>70){let w=false;for(const f of WANT.keys())if(CI[f]===v.c){w=true;break}if(w){v.c=-1;v.d.flush().catch(()=>{})}}let z=0;for(const[f,a]of WANT)if(n-a>1500){WANT.delete(f);z=1}
 /* 解凍器が、だまって止まっていたら作り直す */
 if(z&&HW&&n-OUT>1400){OUT=n;closeD();verr++;bad('stall')}}
/* 遅い端末では、2〜3コマに1枚だけ絵にする（SK）。ちょうどのコマがまだなら、同じ場面でいちばん近い、前のコマを見せる */
let SK=1,AV=.016,pq=-1;function pace(raw){if(raw<.3)AV+=(raw-AV)*.06;SK=AV>.062?3:AV>.041?2:1}
function show(x){const q=snapF(x),c=CI[q];curF=q;if(q===pq||SK<2)need(q);if(dirF>0)for(let i=0;i<10;i++){const z=q+i;if(!(CI[z]>=0))break;if(SK<2||(z-CL[CI[z]].a)%SK===0)need(z)}pq=q;let g=q;if(!BM.has(g))for(let i=1;i<30;i++){const z=q-i*dirF;if(CI[z]!==c)break;if(BM.has(z)){g=z;break}}if(BM.has(g)){last=BM.get(g);lastF=g;AGE.set(g,ms_())}}
const pre=(a,n=8)=>{for(let i=0;i<n;i++)need(a+i)},keepF=(a,b)=>{KEEP.clear();for(let k=a;k<=b;k++)KEEP.add(k)};
/* この端末で本当に開けるか。先に仕組みがあるかを聞き、1コマ目が届いたら、絵が合っているかを確かめる */
async function canHW(){if(/[?&]still/.test(location.search)||typeof VideoDecoder==='undefined'||typeof EncodedVideoChunk==='undefined')return false;try{const q={codec:ixs.codec,codedWidth:576,codedHeight:1024,description:Uint8Array.from(atob(ixs.desc),q=>q.charCodeAt(0)),optimizeForLatency:true};if(!(await VideoDecoder.isConfigSupported(q)).supported)return false;CFG=q;return true}catch(e){console.warn(e);return false}}
async function probe(){try{const f=CL[0].a;let t1=ms_();while(!BM.has(f)){if(document.hidden){t1=ms_();await nap(120);continue}if(ms_()-t1>3000||verr>2||!HW)return false;need(f);pump();await nap(16)}
 const im=BM.get(f);let d=FX.read(im),W=576,H=1024;if(!d){W=36;H=64;const k=document.createElement('canvas');k.width=W;k.height=H;const x=k.getContext('2d');x.drawImage(im,0,0,W,H);d=x.getImageData(0,0,W,H).data}
 let e=0;const w=W/4,h=H/4,p=max(1,floor(w/36));for(let r=0;r<4;r++)for(let s=0;s<4;s++)for(let q=0;q<3;q++){let m=0,n=0;for(let j=0;j<h;j+=p)for(let i=0;i<w;i+=p){m+=d[((r*h+j)*W+s*w+i)*4+q];n++}e+=abs(m/n-ixs.chk[(r*4+s)*3+q])}return e/48<26}catch(e){console.warn(e);return false}}
const AC=window.AudioContext||window.webkitAudioContext;let ac=null,out=null,lp=null,fxo=null,mas=null,snd=true;const SB={};
function audio(){if(ac)return;ac=new AC({latencyHint:'interactive'});mas=ac.createGain();mas.gain.value=.7;out=ac.createGain();lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;fxo=ac.createGain();out.connect(lp);lp.connect(mas);fxo.connect(mas);const k=ac.createDynamicsCompressor();k.threshold.value=-5;k.knee.value=0;k.ratio.value=20;k.attack.value=.002;k.release.value=.1;mas.connect(k);k.connect(ac.destination)}
const RAW={},DN=new Set(),OFS={};let SND=null;
/* MP3の頭のずれを、入れておいた目印（20ミリ秒の上がる音）で測る */
function lag(b){const r=b.sampleRate,x=b.getChannelData(0),[m0,ml,f0,f1]=SND.m,n=round(ml*r),q=new Float32Array(n);for(let i=0;i<n;i++){const u=i/r;q[i]=sin(TAU*(f0*u+.5*(f1-f0)/ml*u*u))*sin(PI*i/n)**.5}let best=-1,at=round(m0*r);for(let k=0;k<.09*r;k++){let s=0;for(let i=0;i<n;i++)s+=x[k+i]*q[i];if(s>best){best=s;at=k}}return at/r-m0}
const dec=n=>{const a=RAW[n];if(!a)return;delete RAW[n];return new Promise((y,x)=>{const p=ac.decodeAudioData(a,y,x);p&&p.catch&&p.catch(x)}).then(b=>{OFS[n]=n==='scrl'?0:lag(b);SB[n]=b}).catch(e=>console.error(n,e)).then(()=>DN.add(n))};
const nap=ms=>new Promise(r=>setTimeout(r,ms));
/* 途中で通信が切れても、間をあけて取り直す */
async function keep(fn){for(let i=0;;i++)try{return await fn()}catch(e){console.warn(e);await nap(min(6000,600*2**i))}}
/* 音を1つ鳴らす。o=途中から */
function sp(n,at=0,g=1,r=1,o=0){const q=SND&&SND.c[n];if(!ac||!q||!SB[q[0]])return null;const s=ac.createBufferSource(),v=ac.createGain();s.buffer=SB[q[0]];s.playbackRate.value=r;v.gain.value=g;s.connect(v);v.connect(out);s.start(at,OFS[q[0]]+q[1]+o,max(.01,q[2]-o));return{s,v}}
const hush=(q,d=.03)=>{if(!q||!ac)return;const n=T();try{q.v.gain.cancelScheduledValues(n);q.v.gain.setValueAtTime(q.v.gain.value,n);q.v.gain.linearRampToValueAtTime(0,n+d);q.s.stop(n+d+.02)}catch(e){}};
/* 取りに行く順番と、あと何秒で届くか */
const ORD=['v0','s1','v1','s2','a1','a2','a3','a4','s3','scrl','v2','v3','v4','s4','b1','b2','b3','v5'];let GOT=0,LT0=0,wt=null;const UPTO={};
const sizeOf=n=>n[0]==='v'?PB[+n[1]].size:SND.z[n];
function sums(){let a=0;for(const n of ORD){a+=sizeOf(n);UPTO[n]=a}}
const rate=()=>max(2e4,GOT/max(.4,(ms_()-LT0)/1000)),eta=n=>max(0,(typeof n==='number'?UPTO['v'+endOf(n)[0]]-sizeOf('v'+endOf(n)[0])+endOf(n)[1]:UPTO[n])-GOT)/rate()*1.25;
/* q=[何が（コマ番号か、音の名前）, 何秒後までに要るか] */
const has=([n,s])=>typeof n==='number'?here(n)||eta(n)<s:!ac||DN.has(n)||s>0&&eta(n)<s-.4,ready=q=>q.every(has);
function when(q,fn){if(ready(q))return fn();wt={q,fn,t:ms_(),m:max(.3,...q.map(([n,s])=>max(0,eta(n)-s)))};S='wait'}
function waitStep(){if(ready(wt.q)){const w=wt;wt=null;guide(null);return w.fn()}wt.u=max(wt.u||0,cl(1-max(0,...wt.q.filter(q=>!has(q)).map(([n,s])=>max(.05,eta(n)-s)))/wt.m));guide('光を ためています…')}
async function getV(i){const hw=HW,n=(hw?'p':'w')+(i+1),q=PB[i],r=await fetch('assets/'+n+'.bin?v='+VA);if(!r.ok||hw!==HW)throw Error(r.status);q.b=q.b&&q.b.length===q.size?q.b:new Uint8Array(q.size);let o=0;const add_=v=>{if(hw!==HW||o+v.length>q.size)throw Error('size');q.b.set(v,o);o+=v.length;if(o>q.got){GOT+=o-q.got;q.got=o}};
 if(r.body&&r.body.getReader){const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;add_(value)}}else add_(new Uint8Array(await r.arrayBuffer()));if(o!==q.size)throw Error('short')}
async function getS(n){const r=await fetch('assets/'+n+(n==='scrl'?'.wav':'.mp3')+'?v='+VA);if(!r.ok)throw Error(n);RAW[n]=await r.arrayBuffer();GOT+=SND.z[n];if(ac)await dec(n)}
const get1=n=>n[0]==='v'?getV(+n[1]):getS(n);
/* 遊んでいる途中で開けなくなったら、静止画に切りかえる */
let run_=0;function toStill(){if(!HW)return;HW=false;closeD();PB.forEach((p,i)=>{p.b=null;p.got=0;p.size=ixs.w[i].size});GOT=ORD.filter(n=>n[0]!=='v'&&(DN.has(n)||RAW[n])).reduce((a,n)=>a+SND.z[n],0);sums();if(run_)rest(true)}
function beep(f,at,d=.09,g=.16,ty='triangle'){if(!ac)return;at=at||ac.currentTime;const o=ac.createOscillator(),q=ac.createGain();o.type=ty;o.frequency.value=f;q.gain.setValueAtTime(g,at);q.gain.exponentialRampToValueAtTime(.001,at+d);o.connect(q);q.connect(out);o.start(at);o.stop(at+d+.02)}
const NOTE=[349.23,415.3,523.25,622.25,698.46,830.6,1046.5,1244.5,1396.9];/* 曲と同じ高さの音階 */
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
/* 曲：動画の曲を、楽器ごとの4小節の輪にした物。太鼓はそのまま、ほかは「つまみ」のフィルターを通す */
const B=60/128,BAR=4*B,M={on:false,t0:0},LA=['kc','ht','ba','sa'],LB=['kb','bb','lb'];let BS=[],mf=null,mg=null,kg=null;const vol={};
function bus(){if(mf||!ac)return;mf=ac.createBiquadFilter();mf.type='lowpass';mf.frequency.value=19000;mf.Q.value=.7;mg=ac.createGain();kg=ac.createGain();mf.connect(mg);mg.connect(out);kg.connect(out)}
function stem(n,at,o,loop){const q=SND.c[n];if(!SB[q[0]])return;const s=ac.createBufferSource(),v=ac.createGain(),b=OFS[q[0]]+q[1];s.buffer=SB[q[0]];v.gain.value=vol[n]??1;s.connect(v);v.connect(n[0]==='k'?kg:mf);if(loop){s.loop=true;s.loopStart=b;s.loopEnd=b+4*BAR;s.start(at,b+o%(4*BAR))}else s.start(at,b+o);BS.push({s,v,n})}
/* at の時刻に、曲の beat 拍めが鳴るように始める */
function songA(at,beat=0){if(!ac)return;bus();const n=max(T()+.012,at);bandOff(n);const o=(beat*B+n-at)%(4*BAR);for(const k of LA)stem(k,n,o,true)}
function songB(at,beat=0){if(!ac)return;bus();const n=max(T()+.012,at),o=beat*B+n-at;bandOff(n);if(o<8*BAR)for(const k of LB)stem(k,n,o,false)}
function bandOff(at=0){for(const b of BS)try{b.s.stop(at)}catch(e){}BS=[]}
function mix(v,k=.05,at=0){Object.assign(vol,v);if(!ac)return;const n=max(T(),at);for(const b of BS)if(b.n in v)b.v.gain.setTargetAtTime(v[b.n],n,k)}
const all1={kc:1,ht:1,ba:1,sa:1};
/* つまみ：0でこもり、1で全開 */
function cut(p,k=.02){if(!mf)return;mf.frequency.setTargetAtTime(230*82**cl(p),T(),k);mf.Q.setTargetAtTime(p>.985?.7:5.5,T(),k)}
/* 太鼓だけ残して引っこめる（こする時など） */
function duck(m,k=1,s=.04){if(!mg)return;const n=T();mg.gain.cancelScheduledValues(n);kg.gain.cancelScheduledValues(n);mg.gain.setTargetAtTime(m,n,s);kg.gain.setTargetAtTime(k,n,s)}
function stopTill(at){if(!mg)return;const n=T();for(const q of[mg,kg]){q.gain.cancelScheduledValues(n);q.gain.setTargetAtTime(0,n,.008);q.gain.setValueAtTime(1,max(n+.05,at))}}
const nextBeat=d=>M.t0+ceil((T()+d-M.t0)/B)*B;
/* 指でこする音：声と電子音の輪を、指の速さと向きで回す */
let sk=null;function scrOn(){if(!ac||sk||!SB.scrl)return;if(!SB.scrr){const a=SB.scrl,b=ac.createBuffer(1,a.length,a.sampleRate),x=a.getChannelData(0),y=b.getChannelData(0);for(let i=0;i<x.length;i++)y[i]=x[x.length-1-i];SB.scrr=b}const mk=(b,g)=>{const s=ac.createBufferSource(),q=ac.createGain();s.buffer=b;s.loop=true;q.gain.value=0;s.connect(q);q.connect(out);s.start();return{s,q,g}};sk={f:mk(SB.scrl,1),r:mk(SB.scrr,1),v:0}}
function scrSet(v){if(!sk)return;const a=abs(v),n=T(),r=cl(a*1.05,.12,3.4),g=cl((a-.12)/1.1)**.6*.95;for(const[q,on]of[[sk.f,v>0],[sk.r,v<=0]]){q.s.playbackRate.setTargetAtTime(r,n,.012);q.q.gain.setTargetAtTime(on?g:0,n,.01)}}
function scrOff(){if(!sk)return;const q=sk;sk=null;for(const k of[q.f,q.r]){k.q.gain.setTargetAtTime(0,T(),.02);k.s.stop(T()+.2)}}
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
/* 失敗：それぞれの遊びの最初の失敗は練習。電気は減らない */
let ds='',ease=0,free=false;
function blackout(){ds=S;if(S==='dj'){ease=min(3,ease+1);TX.length=0}dead=now;S='dead';guide(null);ban=null;M.on=false;bandOff();scrOff();hush(GO&&GO.s);duck(1,1);cut(1);FG.clear();if(ac)slide(420,30,T(),1.3,.3,'sawtooth');$('#de').classList.add('on')}
function revive(){$('#de').classList.remove('on');life=3;score=max(0,score-300);add(0);FX.u.dark=0;if(ac){hiss(T(),.6,200,6000,.3);bell(NOTE[0],T()+.25);bell(NOTE[3],T()+.35)}FX.u.exp=.8;back&&back()}
function slip(s,x,y){if(free){free=false;life++}if(lose(s,x,y)){blackout();return true}return false}
const say=(s,col='#fff',y=.3,sz=44,l=.95)=>{TX.length=0;TX.push({s:t(s),col,y,sz,l,m:l});$('#say').textContent=t(s)};
let hint=null;const guide=(s)=>{hint=s?{s:t(s),a:now}:null;if(s)$('#say').textContent=t(s)};
const FN=w=>w+' 40px "Hiragino Maru Gothic ProN","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif',TW=new Map(),TG=new Map(),txW=(s,w=900)=>{let m=TW.get(w+s);if(m===undefined){c.font=FN(w);m=c.measureText(s).width/40;if(TW.size>400)TW.clear();TW.set(w+s,m)}return m};
function txt(s,x,y,z,col,al='center',w=900,gw=null){const m=txW(s,w);if(m*z>VW-24)z=(VW-24)/m;c.save();c.translate(x,y);c.scale(z/40,z/40);c.font=FN(w);c.textAlign=al;c.textBaseline='middle';c.lineJoin='round';const A=c.globalAlpha;if(gw){c.globalAlpha=A*.28;c.strokeStyle=gw;c.lineWidth=24.8;c.strokeText(s,0,0);c.globalAlpha=A}c.lineWidth=9.6;c.strokeStyle='#04102aee';c.strokeText(s,0,0);let g=TG.get(col);if(!g){g=c.createLinearGradient(0,-20,0,20);g.addColorStop(0,'#fff');g.addColorStop(.42,'#fff');g.addColorStop(1,col);TG.set(col,g)}c.fillStyle=g;c.fillText(s,0,0);c.restore()}
const ring=(x,y,r,col,w,a=1)=>{c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,max(0,r),0,TAU);c.stroke();c.globalAlpha=1};
/* ---------- 遊び ---------- */
let now=0,S='title',sT=0,score=0,part={press:0,light:0,drum:0},f=0,tries=0,ptr={d:false,x:0,y:0,sx:0,sy:0};
let clip=null;/* 流すだけの場面 */
function play(a,b,then,rate=1){clip={a,b,then,t:now,rate};S='clip';dirF=1;f=a}
const add=n=>{score+=n;$('#pt').textContent=score.toLocaleString()};
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
/* 五台のロボ */
const RB=['press','weld','carry','twin','clean'],RN=['プレス','ヨウセツ','ハコビ','フタゴ','ソウジ'],RC=['#ffc62b','#39e0c8','#4aa8ff','#c07bff','#8dff4a'],REC=[[1,.72,.15],[.15,1,.85],[.2,.6,1],[.75,.4,1],[.5,1,.25]];
const FI=RB.map(n=>{const i=new Image();i.src='assets/f_'+n+'.webp';return i});
let joined=0,jz=[0,0,0,0,0],HOT=['#ff3b5c','#ffd83d','#ff8a5f'],PK=['#ff5fa2','#ffc1dd'],CONF=['#ffd83d','#39c6ff','#ff5fa2','#c46bff','#39ffb0'];
const FG=new Map(),KD=new Set();const held=()=>FG.size>0;
let ban=null;const banner=(k,s,l=1.3)=>{ban={k,s,t:now,l};$('#say').textContent=s};
const small=(p,s)=>{const E=TX[0];if(!E||E.m<.7||E.l<.25){TX.length=0;TX.push({s:t(s||(p?'ぴったり！':'いいね！')),col:p?'#ffe14d':'#7fe3ff',y:.2,sz:p?38:30,l:.42,m:.42})}};
/* 場所つきの手ごたえ。k=強さ */
function pow(x,y,k,col,ec,w=1){const E=FX.u;boom(x,y,8+26*k,col,240+240*k);if(!CALM&&w)FX.wave(x,y,(6+11*k)*w,820);E.rays=max(E.rays,1.1*k);E.rx=(x-X0)/SW;E.ry=(y-Y0)/SH;E.edge=max(E.edge,.75*k);if(ec)E.ec=ec;zoom=max(zoom,.75*k);shake=max(shake,CALM?0:7*k);buzz(10+8*k)}
/* 画面の一点へ、飛びこむように寄る */
let DV=null;function dive(x,y,d){if(!CALM)DV={x,y,t:now,d}}
let hits=0,cues=0,combo=0,best=0,mis=0,plays=0,shh=0;
function start(){KEEP.clear();FG.clear();life=3;score=0;add(0);part={press:0,light:0,drum:0};tries=0;heat=0;joined=0;jz.fill(0);hits=cues=combo=best=mis=shh=0;ease=0;J=null;GO=W=sc=fin=gag=ban=om=en=null;rb=0;CU=[];bandOff();scrOff();for(const k of[...LA,...LB])vol[k]=1;duck(1,1);cut(1);M.on=false;FX.u.dark=0;EYt=0;if(BX.k<.99){BX.go=now;hiss(T(),.7,300,7000,.35);slide(70,300,T(),.6,.25);FX.u.rays=2.5;FX.u.chroma=CALM?0:.08}$('#ti').classList.remove('on');$('#re').classList.remove('on');$('#top').classList.add('on');guide(null);plays++;emptyHit(pressIn)}
/* 1. プレス：3拍で閉じる輪に合わせてたたく */
function emptyHit(then,r=1){sp('empty',0,1,r);play(0,34,()=>when([[163,.4],[236,1.5]],then),r);clip.ev={11:()=>{shake=CALM?0:13;FX.u.exp=.25;boom(fx(.62),fy(.62),14,['#ffd83d','#fff'],260)}}}
let pk=-1;const PT=()=>sT+3*B,PW=()=>min(.27,.15+tries*.04);
function pressIn(){back=pressIn;S='press';sT=T()+.2;pk=-1;dirF=1;f=107;guide('輪が重なったら タップ！')}
function pressStep(){const x=xn()-PT();f=lerp(107,127,cl((x+3*B)/(3*B)));pre(137);const k=floor((x+3*B)/B+.001);if(k!==pk&&k>=0&&k<3){pk=k;beep(520+k*110,0,.12,.2,'square');slide(90,45,T(),.2,.45);FX.u.edge=.7+k*.25;FX.u.ec=[1,.1,.12];zoom=max(zoom,.4+k*.2)}if(x>PW()+.02)pressNG('おそい！')}
function pressNG(s){tries++;guide(null);const d=lose(s,fx(.5),fy(.55));if(tries===1){life++;if(d)life=3}if(life<=0)return blackout();emptyHit(pressIn,1.4)}
function pressHit(){const d=xn()-PT(),w=PW();if(d<-.9)return;if(abs(d)>w)return pressNG(d<0?'はやい！':'おそい！');const p=abs(d)<=.055,s=max(200,(p?800:500)-tries*100);part.press+=s;add(s);guide(null);sp('slam',0,1.15);play(137,163,()=>{sp('rise',0,.9);play(164,234,()=>when([[262,.6],[329,2.5]],slotIn),1.35);clip.ev={186:()=>{say('コインに なった！','#ff8a9a',.2,min(44,VW*.11),1.1);FX.u.rays=2;FX.u.rx=.5;FX.u.ry=.5;boom(fx(.5),fy(.5),30,HOT,320);if(ac)[4,6,8].forEach((z,i)=>bell(NOTE[z],T()+i*.06,.12,.8))}}},1.1);clip.ev={138:()=>{win(p,fx(.5),fy(.62));flash=.35;fcol='#fff';boom(fx(.5),fy(.64),60,['#ffd83d','#fff','#ff9a3d'],520,-PI*1.02,PI*.02)}}}
/* 2. 投入口：転がる自分を、輪が閉じた時に上へはじく */
function slotIn(){tries=0;free=true;play(237,262,rollIn,1.2);clip.ev={240:()=>{if(ac)[5,7].forEach((z,i)=>bell(NOTE[z],T()+i*.09,.1,.5))}}}
function rollIn(){back=rollIn;S='slot';sT=T()+.04;pk=-1;dirF=1;f=264;keepF(264,298);sp('roll',0,1,.97);guide('輪が 閉じたら 上へ はじけ！')}
function slotStep(){const x=xn()-PT();if(rb){const u=(now-rb)/.6;dirF=-1;f=max(268,296-u*30);if(u>=1.1){rb=0;rollIn()}return}f=min(296,264+32*(x+3*B)/(3*B));if(f<264)f=264;const k=floor((x+3*B)/B+.001);if(k!==pk&&k>=0&&k<3){pk=k;beep(620+k*110,0,.07,.13,'square');zoom=max(zoom,.3)}pre(297);if(x>PW()+.05)slotNG('おそい！')}
let rb=0;function slotNG(s){tries++;guide(null);if(slip(s,fx(.42),fy(.5)))return;rb=now;slide(500,140,T(),.5,.12)}
function slotGo(){if(rb)return;const d=xn()-PT()-.035,w=PW()+.03;if(d<-.85)return;if(abs(d)>w)return slotNG(d<0?'はやい！':'おそい！');const p=abs(d)<.075,s=max(150,(p?500:300)-tries*80);part.press+=s;add(s);guide(null);small(p);hiss(T(),.3,700,6000,.3);bell(NOTE[4],T(),.14,.4);bell(NOTE[6],T()+.07,.14,.5);boom(fx(.42),fy(.5),22,HOT,320,PI*.2,PI*.8);zoom=1;FX.u.rays=1.4;FX.u.rx=.42;FX.u.ry=.48;sp('hop',T()+.235);play(297,329,()=>when([[359,.3],[428,2.5]],darkIn),1);clip.ev={318:()=>{win(p,fx(.55),fy(.6));boom(fx(.55),fy(.62),36,['#7dff8a','#fff'],420,-PI,0)}}}
/* 3. 停電。連打で工場を起こす */
let sc=null;function darkIn(){KEEP.clear();sp('dark',0,1);FX.u.exp=-.4;play(330,357,scanIn,1.05)}
function scanIn(){back=scanIn;S='scan';dirF=1;f=360;sc={v:0,n:0,l:now,t:now};guide('連打で 工場を おこせ！')}
const SCN=13;function scanHit(x,y){const q=sc;if(!q||q.v>=1)return;q.n++;q.l=now;q.v=min(1,q.v+1/SCN);const v=q.v;beep(180+v*520,0,.09,.16,'square');bell(NOTE[min(8,floor(v*9))],T(),.05+.07*v,.25);slide(120+v*80,50,T(),.14,.4);const a=random()*TAU,X=fx(.5),Y=fy(.49),r=SW*.42;zap(X+cos(a)*r,Y+sin(a)*r,X,Y,'#39e0ff',.18,2);boom(X,Y,8+12*v,['#39e0ff','#fff','#ff5fa2'],330);zoom=max(zoom,.35+v*.7);shake=max(shake,CALM?0:2+v*6);FX.u.edge=max(FX.u.edge,.3+v*.6);FX.u.ec=[.2,.8,1];FX.u.exp=max(FX.u.exp,.1+.2*v);buzz(10);if(!CALM&&q.n%3===0)FX.wave(X,Y,12+v*14,900);add(15);part.light+=15}
function scanStep(dt){const q=sc;q.v=cl(q.v+dt*(now-q.l>3.5?.16:q.v<1?-.07:0));f=min(390,360+30*q.v**.85);pre(391,6);if(q.v>=1&&!q.d){q.d=1;const s=round(cl(1-(now-q.t-2)/5)*400/50)*50;add(s);part.light+=s;guide(null);sp('scanok',0,1);win(true,fx(.5),fy(.49));TX.length=0;say('起動！！','#ff8a9a',.2,56,1);FX.u.ec=[1,.15,.2];play(391,428,()=>when([[510,.8],[585,3],[659,6],[734,9],['s2',0],['a1',0],['a2',0],['a3',0],['a4',0]],()=>wireIn(0)),1.05)}}
/* 4. 4本の配線。光が出たがっている腕の方へはじく。設備が1つ動くたびに、曲の楽器が1つ増える */
const WR=[{a:435,h:450,e:510,d:-45,s:'lamp',m:{ht:1,kc:.34},w:'ライト 点灯！',p:[.5,.46],ec:[1,.35,.85]},{a:511,h:525,e:585,d:135,s:'spk',m:{kc:.8},w:'スピーカー 起動！',p:[.57,.5],ec:[.2,.8,1]},{a:586,h:600,e:659,d:45,s:'ball',m:{sa:.9},w:'ミラーボール 降下！',p:[.5,.42],ec:[.8,.5,1]},{a:660,h:675,e:734,d:-135,s:'floor',m:{ba:.75},w:'フロア 点灯！',p:[.45,.6],ec:[.2,.9,1]}],WL=[99,2.5,1.8,1.4];
let W=null;const AW=[[.17,.30],[.83,.69],[.83,.30],[.17,.69]];
function wireIn(i){back=()=>{M.on=false;wireIn(i)};S='wire';free=i<2;if(!M.on){M.on=true;M.t0=T()+.06;for(const k of LA)vol[k]=0;vol.kc=.26;for(let j=0;j<i;j++)Object.assign(vol,WR[j].m);cut(1);duck(1,1);songA(M.t0,0)}wireSet(i)}
function wireSet(i,sl=0){W={i,r:WR[i],st:'wait',t:T(),lim:WL[i]*(1+sl*.4),sl,bt:-1};KEEP.clear();for(let k=0;k<4;k++)KEEP.add(WR[i].a+k);dirF=1;f=WR[i].a;if(ac)bell(NOTE[[4,5,6,7][i]],T(),.13,.35);guide(['光を 矢印へ はじけ！','つぎは はやいぞ！','もっと はやく！','もっと はやく！'][i])}
function wireNG(s){const q=W;q.st='ng';q.t=T()+.75;const p=AW[q.i];slip(s,fx(p[0]),fy(p[1]))}
function wireGo(a){const q=W;if(!q||q.st!=='wait')return;const d=((a-q.r.d+540)%360+360)%360-180;if(abs(d)>52){const k=[-45,135,45,-135].map(z=>abs(((a-z+540)%360+360)%360-180));const w=AW[k.indexOf(min(...k))];zap(fx(.5),fy(.5),fx(w[0]),fy(w[1]),'#ff4a3a',.3,2);return wireNG('ちがう！')}
 const n=T();q.p=n-q.t<[1.6,1.05,.8,.68][q.i];q.st='run';q.f0=f;q.x0=xn();q.H=nextBeat(.3);guide(null);sp(q.r.s,q.H,[1.1,.95,1.2,1.1][q.i]);mix(q.r.m,.02,q.H);const l=q.H-n;sp('arc'+q.i,0,1.25,cl(B/l,.6,1.5));hiss(n,l,900,7000,.22,1.2);beep(700,0,.08,.08);buzz(14);const w=AW[q.i];zap(fx(.5),fy(.5),fx(w[0]),fy(w[1]),'#ff5a6a',.25,2);FX.u.rays=1;FX.u.rx=w[0];FX.u.ry=w[1]}
function wireStep(dt){const q=W,r=q.r,n=T(),x=xn();dirF=1;if(q.st==='ng'){f=r.a;if(n>q.t){if(S==='wire')wireSet(q.i,q.sl+1)}return}
 if(q.st==='wait'){const z=((now*9)%6);f=r.a+(z<3?z:6-z)*.95;for(let k=0;k<14;k++)need(r.a+k);if(n-q.t>q.lim)wireNG('おそい！');return}
 if(q.st==='run'){const u=cl((x-q.x0)/max(.05,q.H-q.x0));f=lerp(q.f0,r.h,u);FX.u.glow=max(FX.u.glow,1);if(!CALM){const w=AW[q.i],k=cl(u*1.1);P.push({x:lerp(fx(.5),fx(w[0]),k)+rnd(-6,6),y:lerp(fy(.5),fy(w[1]),k)+rnd(-6,6),vx:rnd(-70,70),vy:rnd(-70,70),l:.35,m:.35,g:0,r:rnd(1.6,3.4),col:random()<.5?'#ff4a5a':'#fff'})}if(u>=1){q.st='on';const s=(q.p?300:200)-q.sl*60;add(max(80,s));part.light+=max(80,s);const X=fx(r.p[0]),Y=fy(r.p[1]);FX.u.ec=r.ec;win(q.p,X,Y);FX.u.ec=r.ec;TX.length=0;say(r.w,'#ffe14d',.2,min(42,VW*.1),1.1);flash=.4;fcol='#fff'}return}
 const b=(x-q.H)/B;f=min(r.e,r.h+b*15);const k=floor(b+.02);if(k!==q.bt&&k>0&&k<4){q.bt=k;zoom=max(zoom,.5);FX.u.exp=max(FX.u.exp,.12);FX.u.ec=r.ec;FX.u.edge=max(FX.u.edge,.5);boom(fx(r.p[0])+rnd(-60,60),fy(r.p[1])+rnd(-60,60),10,CONF,280)}
 if(q.i<3)pre(WR[q.i+1].a,5);else pre(755,6);if(b>=3.94){if(q.i<3)wireIn(q.i+1);else when([[812,.5],[862,2],[959,5]],djDoor)}}
/* 設備が動いているあいだは、たたくほど光る（おまけ） */
function wireTap(x,y){const q=W;if(!q||q.st!=='on')return;const b=(xn()-q.H)/B,d=abs(b-round(b))*B,k=round(b);if(q.tp===k)return;q.tp=k;const p=d<.08;add(p?40:20);part.light+=p?40:20;bell(NOTE[(k*2+q.i)%9],T(),.09,.3);pow(x,y,p?.55:.3,CONF,q.r.ec)}
/* 5. 舞台へ。扉が開いたら、上へはじいて登場 */
function djDoor(){W=null;M.on=false;mix({kc:0,ht:0,ba:0,sa:0},.12);if(ac)setTimeout(()=>{if(S==='clip'||S==='rise')bandOff()},700);guide(null);slide(300,60,T(),.7,.12);play(755,812,riseIn,1.25);clip.ev={795:()=>{sp('door',0,1);shake=CALM?0:9;FX.u.exp=.2}}}
function riseIn(){back=riseIn;S='rise';sT=T();dirF=1;f=813;keepF(813,816);guide('上へ はじいて 登場！')}
function riseStep(){const z=(now*7)%6;f=813+(z<3?z:6-z)*.9;for(let k=0;k<12;k++)need(813+k);if(random()<.3&&!CALM)P.push({x:rnd(.05,.95)*VW,y:fy(.72)+rnd(-20,30),vx:rnd(-20,20),vy:rnd(-90,-30),l:.8,m:.8,g:-40,r:rnd(1.5,3.5),col:random()<.5?'#ffb8e0':'#a8dcff'})}
function riseGo(){const q=T()-sT<1.6;add(q?300:200);part.light+=q?300:200;guide(null);sp('risedj',0,1.05,1,.09);hiss(T(),.5,400,7000,.25);slide(110,420,T(),1.2,.1,'sawtooth');win(q,fx(.5),fy(.7));play(816,862,()=>when([[959,2],['s3',0],['scrl',0],[1072,4],[1184,9],[1297,17],[1409,24],[1522,31],['s4',35],['b1',33],['b2',34],['b3',35],[1606,40],[1784,50],[1952,58]],()=>{free=true;goIn(884)}),1);clip.ev={844:()=>{FX.u.rays=2;FX.u.rx=.5;FX.u.ry=.4},861:()=>{shake=CALM?0:12;flash=.25;fcol='#ff8ab0';boom(fx(.5),fy(.6),40,HOT,420)}}}
/* 6. PLAYボタン。輪が閉じた瞬間にたたくと、曲が始まる。[コマ, x, y, 大きさ] */
let GO=null;const BT={go:[[884,.86,.655,.14],[901,.83,.655,.145],[912,.82,.655,.145],[922,.85,.662,.15],[932.4,.84,.662,.15],[932.6,.56,.617,.19],[940,.572,.608,.2],[946,.548,.595,.25],[950,.52,.556,.32],[954,.5,.562,.33],[960,.5,.56,.33]],
 stop:[[1607,.588,.59,.18],[1614,.576,.586,.2],[1621,.54,.568,.26],[1628,.492,.55,.33],[1640,.496,.55,.33]],re:[[1710,.87,.60,.14],[1722,.87,.645,.14],[1740,.86,.65,.14],[1758,.87,.65,.14],[1765.4,.87,.65,.15],[1765.6,.78,.64,.18],[1772,.62,.626,.26],[1778,.492,.588,.33],[1785,.48,.57,.33]]};
function btn(k,f){const q=BT[k];if(f<=q[0][0])return q[0].slice(1);for(let i=1;i<q.length;i++)if(f<=q[i][0]){const u=(f-q[i-1][0])/(q[i][0]-q[i-1][0]);return[1,2,3].map(j=>lerp(q[i-1][j],q[i][j],u))}return q[q.length-1].slice(1)}
const GOF=957.5,goT=()=>GO.t0+(GOF-884)/30,GW=()=>min(.27,.15+tries*.04);
function goIn(f0){back=()=>goIn(900);S='go';if(f0===884)tries=0;dirF=1;f=f0;KEEP.clear();const at=T()+.06;GO={t0:at-(f0-884)/30,k:-1};GO.s=sp('lets',at,1.05,1,(f0-884)/30);guide('輪が 閉じたら PLAY！')}
function goStep(){const x=xn();if(GO.ng){const u=(now-GO.ng)/.75;dirF=-1;f=max(933,957-u*30);FX.u.glitch=max(FX.u.glitch,CALM?0:.4);if(u>=1)goIn(900);return}f=min(GOF,max(884,884+(x-GO.t0)*30));pre(958,10);const d=(x-goT())/B,k=floor(d+2.001);if(k!==GO.k&&k>=0&&k<2){GO.k=k;beep(520+k*130,0,.1,.14,'square');FX.u.edge=.6+k*.3;FX.u.ec=[1,.15,.25];zoom=max(zoom,.4+k*.3)}if(f>903&&!GO.v){GO.v=1;zoom=1;FX.u.rays=1.4;FX.u.rx=.5;FX.u.ry=.42}if(x>goT()+GW()+.02)goNG('おそい！')}
function goNG(s){tries++;guide(null);hush(GO.s);const q=btn('go',f);if(slip(s,fx(q[0]),fy(q[1])))return;GO.ng=now;sp('spb',0,.8,1.7)}
function goHit(){if(GO.ng)return;const d=xn()-goT();if(d<-.8)return;if(abs(d)>GW())return goNG(d<0?'はやい！':'おそい！');const p=abs(d)<=.06,s=max(300,(p?1000:600)-tries*100);add(s);part.drum+=s;guide(null);hush(GO.s,.012);sp('btn',0,1.2);sp('crash',0,1);win(p,fx(.5),fy(.56));flash=.8;fcol='#fff';FX.u.rays=3;zoom=1.4;for(let i=0;i<8;i++)zap(rnd(0,VW),0,rnd(.1,.9)*VW,fy(.7),CONF[i%5],.4);boom(fx(.5),fy(.56),70,CONF,560);mix(all1,.001);djAt(0,T()+.004)}
/* 7. DJ。b=始まる拍 l=長さ k=種類 w=わざの番号（0つまみ 1こする 2パッド 3はじく）。コマは1拍に14.0625 */
const FB=14.0625,TQ=[{n:'つまみ',d:1073,e:1101,g:1129,c:'#5fe8ff',p:[.504,.5]},{n:'スクラッチ',d:1185,e:1213,g:1241,c:'#ff6ab0',p:[.51,.52]},{n:'パッド',d:1298,e:1326,g:1354,c:'#7fe8ff',p:[.515,.54]},{n:'スピンバック',d:1410,e:1438,g:1466,c:'#a8ff6a',p:[.51,.52]}];
const SG=[{k:'K',b:0,l:8,w:-1,f:960,c:'K2 K3 K4 K5 K6 K7',need:3}],QC=[['',''],['','>1 <2 >3'],['L1 R2 L3','L1 L1.5 R2.5 R3'],['F3','F1 F3']],QN=[[0,0],[0,2],[2,2],[1,1]];
for(let w=0;w<4;w++){const b=8+16*w;SG.push({k:'demo',b,l:2,w},{k:'try',b:b+2,l:4,w,r:0,c:QC[w][0],need:QN[w][0]},{k:'come',b:b+6,l:2,w},{k:'try',b:b+8,l:4,w,r:1,c:QC[w][1],need:QN[w][1]},{k:'dance',b:b+12,l:4,w,c:'k1 k2 k3'})}
const RM=72,RX=[[0,4,'K',1523,'K1 K2 K3'],[4,4,'P',0,'L1 R2 L3'],[8,4,'K',1129,'K1 K1.5 K2 K3'],[12,4,'S',0,'>1 <2 >3'],[16,4,'B',0,'F2'],[20,4,'K',1241,'K1 K2 K2.5 K3'],[24,4,'N',0,''],[28,2,'K',1579,'K1 K1.5'],[30,4,'X',1607,'X2']];
for(const[b,l,x,g,c_]of RX)SG.push({k:'rx',b:RM+b,l,x,w:'NSPB'.indexOf(x),r:2,f:g,c:c_});
let J=null,CU=[];const CT={K:[.155,.062],k:[.17,.075],L:[.17,.07],R:[.17,.07],'>':[.2,.09],'<':[.2,.09],F:[.21,.085],X:[.33,.08]};
const parse=(g,s)=>s?s.split(' ').map(q=>({k:q[0],b:g.b+ +q.slice(1),j:0,r:g.k==='rx'})):[],cueT=n=>J.t0+n.b*B,wide=()=>1+.16*min(4,ease+(J.fl[J.i]||0));
const beat=()=>(xn()-J.t0)/B,typ=g=>g.k==='K'||g.k==='dance'||g.x==='K'?'K':g.k==='try'||g.k==='rx'?(g.x||'NSPB'[g.w]):'';
/* i番めの場面が、at の時刻から始まるように、曲と映像を合わせる */
function djAt(i,at){S='dj';back=()=>{const g=SG[J.i<0?0:J.i];djAt(g.k==='rx'?(g.b-RM>=16?SG.findIndex(q=>q.b===RM+16):SG.findIndex(q=>q.b===RM)):max(0,g.k==='try'?J.i-1:J.i),T()+.3)};const o=J;J={t0:at-SG[i].b*B,i:i-1,fr:1,fl:o?o.fl:{},tr:o?o.tr:{},rw:null,pos:0,on:0,tm:0,rub:0,ph:0,pv:0,pd:null,fk:-9,h:0,n:0,pf:0};CU=[];M.t0=at;M.on=true;duck(1,1);cut(1);if(SG[i].b>=RM&&LB.every(n=>SB[SND.c[n][0]]))songB(at,SG[i].b-RM);else songA(at,SG[i].b);dirF=1;f=frameOf(SG[i],0)}
function enter(i){const g=SG[i],w=g.w;J.i=i;J.h=J.n=J.pf=0;J.on=J.tm=0;J.rub=0;J.pd=null;J.fk=-9;J.st=0;CU=CU.filter(n=>!n.j&&g.k==='rx').concat(parse(g,g.c));if(g.k==='rx')cues+=CU.length;{const q=SG[i+1];J.nq=q&&q.c?parse(q,q.c):[]}
 const y=typ(g);if(y==='N'){J.pos=g.k==='rx'?0:.02;cut(J.pos,.05)}else if(g.k!=='demo'||w)cut(1,.03);if(y==='S'){scrOn();duck(.42,.85);J.ph=0;J.v=0}else{scrOff();if(y!=='B')duck(1,1)}
 if(y==='S')keepF(1185,1212);else if(y==='N')keepF(1073,1100);else if(y==='P')keepF(1298,1325);else if(y==='B')keepF(1410,1437);else if(g.k==='demo')keepF(TQ[w].d,TQ[w].d+27);else if(g.k!=='come')KEEP.clear();
 if(g.k==='K'){guide('ビートに あわせて タップ！');free=!J.fl[i]}
 if(g.k==='demo'){free=!J.fl[i+1];guide('お手本');if(w===0)cut(0,.02);if(w===1){sp('scr',0,1.15);duck(.35,.8)}if(w===3){sp('spb',0,1.2);stopTill(J.t0+(g.b+2)*B)}}
 if(g.k==='try')guide([['横に すべらせて 光を おいかけろ！','横に すべらせて 光を おいかけろ！'],['左右に こすれ！','輪に あわせて こすれ！'],['光った パッドを たたけ！','左右を よく見ろ！'],['輪が 閉じたら はじけ！','2回 はじけ！']][w][g.r]);
 if(g.k==='come'){guide(null);sp('crash',0,.55);if(w===3)sp('spin',0,1.1)}
 if(g.k==='dance'){guide(null);join(w+1)}
 if(g.k==='rx'){guide(null);if(g.b===RM){banner(5,t('全員 集合！ リミックス！'),1.6);sp('crash',0,1);flash=.6;fcol='#fff';FX.u.rays=2.4;boom(fx(.5),fy(.5),70,CONF,520)}else{zoom=max(zoom,.8);FX.u.exp=max(FX.u.exp,.18)}if(g.b!==RM)say({K:'タップ！',P:'たたけ！',S:'こすれ！',B:'はじけ！',N:'まわせ！',X:'とめろ！'}[g.x],XC(g.x),.2,min(60,VW*.15),g.x==='X'?.8:.6)}
 }
const XC=x=>x==='K'?'#ffd83d':x==='X'?'#ff5a4a':TQ['NSPB'.indexOf(x)].c;
function join(k){if(joined>k)return;joined=k+1;jz[k]=1;banner(k,JA?RN[k]+t('が おどりだした！'):t(RN[k])+t('が おどりだした！'),1.5);FX.u.ec=REC[k];FX.u.edge=1.1;boom(fx(.5),fy(.55),46,[RC[k],'#fff'],460);[4,6,8].forEach((z,i)=>ac&&bell(NOTE[z],T()+i*.055,.12,.8))}
/* 場面の終わりに、できたかどうかを決める。だめなら、まきもどし */
function leave(){const g=SG[J.i];if(!g)return true;if(g.k==='K'){if(J.h<g.need)return rew();join(0);return true}
 if(g.k==='try'){const w=g.w;let ok=J.h>=g.need,p=false,v=0;if(w===0){v=J.on/max(.1,J.tm);ok=v>=.36;p=v>=.72}else if(w===1&&!g.r){v=J.rub;ok=v>=.38;p=v>=1}else{p=J.pf===J.n&&J.n>0}
  if(!ok)return rew();const s=p?400:200;add(s);part.drum+=s;hits+=p?1:.65;cues++;const[X,Y]=TQ[w].p;win(p,fx(X),fy(Y));if(p){TX.length=0;say('カンペキ！','#ffe14d',.2,50,.9)}return true}
 if(g.k==='rx'&&g.x==='N'){const v=J.on/max(.1,J.tm),p=v>=.6;cues++;if(v>=.3){hits+=p?1:.6;const s=p?400:200;add(s);part.drum+=s;win(p,fx(.5),fy(.5))}else missRx()}
 return true}
/* まきもどし：曲が止まり、映像が逆に回る */
function rew(){J.fl[J.i]=(J.fl[J.i]||0)+1;const g=SG[J.i];guide(null);scrOff();CU=[];combo=0;if(slip('まきもどし！',fx(.5),fy(.5)))return false;M.on=false;bandOff();sp('spb',0,1.1,1.55);J.rw={t:now,f0:f,lo:CL[max(0,CI[round(f)])]?.a??0,i:g.k==='K'?0:J.i-1};return false}
/* つまみの、追いかける光の場所（u=拍） */
const tw=(u,q)=>{for(let i=1;i<q.length;i++)if(u<=q[i][0]){const v=cl((u-q[i-1][0])/(q[i][0]-q[i-1][0]));return lerp(q[i-1][1],q[i][1],v*v*(3-2*v))}return q[q.length-1][1]},NW=[[[.35,0],[3.7,1]],[[.4,0],[2,1],[3.7,.25]],[[.3,0],[1.6,.95],[2.6,.45],[3.7,1]]],tg=(g,u)=>tw(u,NW[g.r]),NZ=(g,u)=>{const a=tg(g,u),b=tg(g,u-.2/B),w=.155*wide();return[max(0,min(a,b)-w),min(1,max(a,b)+w)]};
function frameOf(g,u){const y=typ(g);if(g.k==='K')return min(1072,960+u*FB);if(g.k==='demo')return TQ[g.w].d+min(27,u*FB);if(g.k==='come')return TQ[g.w].e+min(27.6,u*FB);if(g.k==='dance')return TQ[g.w].g+min(55.6,u*FB);
 if(y==='K')return g.f+min(g.l===2?27:55.6,u*FB);if(y==='N')return 1073+22*J.pos;if(y==='S')return 1200+12*J.ph;if(y==='X')return min(1633,1607+u*FB);
 if(y==='P'){if(!J.pd)return 1310;const k=(T()-J.pd.t)*30;return J.pd.k==='L'?k<9?1301+k:1310:min(1323,1315+k)}
 const k=(T()-J.fk)*30;return k<24?1411+k:1410}
function djStep(dt){const x=xn(),b=(x-J.t0)/B;if(J.rw){const q=J.rw,u=now-q.t;dirF=-1;f=max(q.lo,q.f0-u*42);FX.u.glitch=max(FX.u.glitch,CALM?0:.5);FX.u.chroma=max(FX.u.chroma,CALM?0:.03);if(u>.55){const g=SG[q.i];dirF=1;pre(typ(g)==='N'?1073:round(frameOf(g,0)),8)}if(u>.8)djAt(q.i,T()+.2);return}
 dirF=1;while(J.i+1<SG.length&&b>=SG[J.i+1].b){if(!J.fr&&!leave())return;J.fr=0;enter(J.i+1)}
 if(!J.sb&&b>RM-.7&&b<RM&&LB.every(n=>SB[SND.c[n][0]])){J.sb=1;songB(J.t0+RM*B,0)}
 if(J.fr){f=frameOf(SG[J.i+1],0);pre(round(f),8);return}
 const g=SG[J.i],u=b-g.b,y=typ(g),nx=SG[J.i+1];if(nx&&nx.b-b<1.3){const a=typ(nx)==='N'?1073:round(frameOf(nx,0));pre(a,nx.k==='try'||nx.x&&nx.x!=='K'?4:9);if(nx.x==='P'){pre(1298,14);pre(1314,9)}if(nx.x==='S')pre(1185,28)}
 if(y==='P'||y==='B')for(const k of KEEP)need(k);
 /* つまみ：指を横にすべらせた分だけ回り、曲のこもり方が変わる */
 if(y==='N'){const a=tg(g,u),z=NZ(g,u);if(KD.has('ArrowRight'))J.pos=cl(J.pos+dt*1.3);if(KD.has('ArrowLeft'))J.pos=cl(J.pos-dt*1.3);cut(J.pos);if(u>.45&&u<g.l){J.tm+=dt;const ok=J.pos>=z[0]&&J.pos<=z[1];if(ok){J.on+=dt;J.st+=dt*60;FX.u.glow=max(FX.u.glow,1);FX.u.rays=max(FX.u.rays,.4+a*.6);FX.u.rx=.504;FX.u.ry=.5;zoom=max(zoom,.2+a*.5);if(J.st>6){J.st-=6;add(10);part.drum+=10}if(!CALM&&random()<.35){const[X,Y]=knob(a);boom(X,Y,2,['#5fe8ff','#fff','#ffd83d'],220)}}J.ok=ok}}
 else if(g.k==='demo'&&g.w===0)cut(cl(u/1.7),.02);
 /* こする：指の速さが、そのまま音とレコードの回り方になる */
 if(y==='S'){J.v*=Math.exp(-dt*(held()?14:26));scrSet(J.v);J.ph=cl(J.ph);if(!g.r&&g.k==='try')J.rub=min(1.6,J.rub)}
 if(g.k==='demo'&&g.w===2){const k=floor(u*FB);if(k>=3&&!J.d1){J.d1=1;sp('pdL',0,1.1)}if(k>=17&&!J.d2){J.d2=1;sp('pdR',0,1.1)}}else J.d1=J.d2=0;
 /* 仲間が踊っているあいだの音：ひとりずつ増えていく */
 const n=floor(b+.0001);if(n!==J.nb){J.nb=n;zoom=max(zoom,.16+heat*.3);FX.u.glow=max(FX.u.glow,.45+heat*.25);const w=g.k==='come'||g.k==='dance'?g.w:-1;if(w===0)sp('spark'+(n&1),0,.9);if(w===1)sp('moon',0,.8);if(w===2){sp(n&1?'pdR':'pdL',0,.6);sp('pdx',0,.8)}if(y==='K'&&g.k!=='dance'){if(joined>1&&n&1)sp('spark1',0,.4);if(joined>2&&n%4===3)sp('moon',0,.35)}}
 /* 逃した合図 */
 for(const q of CU)if(!q.j&&x>cueT(q)+CT[q.k][0]*wide()+.015){missed(q);if(S!=='dj'||J.rw)return}
 if(hint&&(g.k==='K'&&J.h>2))guide(null);
 f=frameOf(g,u)}
const knob=p=>{const a=(-90+100*p)*PI/180,r=SW*.3;return[fx(.504)+cos(a)*r,fy(.5)+sin(a)*r]};
/* 合図の場所と色 */
const spot=n=>{const k=n.k;if(k==='L')return[.32,.55,'#39e0ff',.15];if(k==='R')return[.71,.555,'#ff4be0',.15];if(k==='>'||k==='<')return[.51,.52,k==='>'?'#ff6ab0':'#5fe8ff',.2];if(k==='F')return[.51,.52,'#a8ff6a',.24];if(k==='X'){const q=btn('stop',f);return[q[0],q[1],'#ff5a4a',q[2]*.9]}return[.5,.57,k==='k'?'#8fd8ff':'#ffd83d',.19]};
function near(ks){const x=xn();let r=null,d=9;for(const n of CU){if(n.j||!ks.includes(n.k))continue;const e=abs(cueT(n)-x);if(e<CT[n.k][0]*wide()&&e<d){r=n;d=e}}return r?[r,d]:null}
function good(n,d,nope){const p=!nope&&d<CT[n.k][1],soft=n.k==='k',[X,Y,col]=spot(n),x=fx(X),y=fy(Y);n.j=p?2:1;if(!soft){J.h++;J.n++;if(p)J.pf++;combo++;best=max(best,combo);hits+=p?1:.6;if(!n.r)cues++}const s=soft?(p?50:30):(p?100:60)*(1+min(10,floor(combo/4))*.1)|0;add(s);part.drum+=s;heat=min(1,heat+.05);pow(x,y,soft?.45:p?.95:.6,[col,'#fff'],n.k==='K'?[1,.72,.15]:n.k==='L'?[.2,.85,1]:n.k==='R'?[1,.3,.85]:n.k==='F'?[.5,1,.3]:[1,.35,.6]);if(p)bell(NOTE[4+combo%5],T(),.05,.3);if(!soft)small(p);{const g=SG[J.i];if(g.k==='K'&&J.h>=g.need)join(0)}if(!soft&&combo%12===0&&life<3){life++;bell(NOTE[8],T(),.18,1);boom(VW/2+(life-2)*30,33+SA,22,GOLD,220)}return p}
function missed(n){n.j=-1;if(n.k==='k')return;J.n++;combo=0;heat*=.55;if(n.k==='X')return stopNow(false);if(!n.r)cues++;const g=SG[J.i];FX.u.red=max(FX.u.red,.42);if(ac)slide(130,70,T(),.18,.2,'square');if(n.r)return missRx();const rest=CU.filter(q=>!q.j).length;if(J.h+rest<(g.need||0)){rew()}else if(g.k==='try'||g.k==='K')small(false,'ミス！')}
function missRx(){mis++;combo=0;FX.u.glitch=max(FX.u.glitch,CALM?0:.35);if(mis%4===0){if(lose('ミス！',fx(.5),fy(.5)))blackout()}else{TX.length=0;TX.push({s:t('ミス！'),col:'#ff7a5a',y:.2,sz:32,l:.4,m:.4})}}
/* 指が触れた */
function djDown(id,x,y){const g=SG[J.i];if(!g||J.rw||J.fr)return;const k=typ(g);if(k==='K'){const q=near('Kk');if(q){good(q[0],q[1]);sp('stomp'+(floor(q[0].b)&1),0,q[0].k==='k'?.8:1.25)}else{sp('stomp1',0,.35);boom(x,y,5,['#ffd83d'],160)}return}
 if(k==='P'){const s=x<VW/2?'L':'R',q=near(s);J.pd={k:s,t:T()};sp('pd'+s,0,q?1.25:.75);if(q)good(q[0],q[1]);else{const c0=spot({k:s});boom(fx(c0[0]),fy(c0[1]),8,[c0[2]],220);zoom=max(zoom,.3)}return}
 if(k==='X'){const q=near('X');if(q)stopNow(true,q[1],q[0]);return}
 if(!k)boom(x,y,8,CONF,200)}
function djMove(p,x,y,dx,dy){const g=SG[J.i];if(!g||J.rw||J.fr)return;const k=typ(g),w=min(VW,460);if(k==='N')J.pos=cl(J.pos+(dx+dy*.3)/(w*.5));
 else if(k==='S'){const v=dx/w;J.rub+=abs(v)/2.3;J.ph=cl(J.ph+v*2.6);const n=ms_(),e=max(.004,(n-(p.lt||n-16))/1000);p.lt=n;J.v=lerp(J.v,cl(v/e,-4,4),.45);if(g.k==='try'&&!g.r&&random()<.5)boom(x,y,1,PK,200);
  /* 向きが変わった所を、1回のスクラッチと数える */
  const s=dx>0?1:-1;if(dx&&s!==p.dir){p.ac=(s===p.as?p.ac:0)+abs(dx);p.as=s;if(p.ac>13){p.dir=s;p.ac=0;stroke(s)}}}}
function stroke(s){const q=near('><');if(!q){return}const d=abs(cueT(q[0])-xn()+.03),ok=q[0].k===(s>0?'>':'<');good(q[0],d,!ok&&d>.05)}
function djFlick(dx,dy){const g=SG[J.i];if(!g||J.rw||J.fr||typ(g)!=='B')return;const q=near('F');if(T()-J.fk<.3)return;if(!q){const n=CU.find(n=>!n.j&&n.k==='F');if(n&&g.k==='try'&&cueT(n)-xn()<B*1.6){hiss(T(),.12,700,3000,.12);small(false,'はやい！')}return}J.fk=T();good(q[0],abs(cueT(q[0])-xn()+.035));sp('spb',0,1.25);stopTill(J.t0+(ceil(q[0].b+.6))*B);boom(fx(.51),fy(.52),30,['#a8ff6a','#fff','#ffd83d'],460);if(!CALM)FX.wave(fx(.51),fy(.52),34,900)}
/* 8. 止めるボタン。曲が切れて、だれも動けない */
let gag=null;function stopNow(ok,d=1,n){if(n)n.j=1;const p=ok&&d<.09;if(ok){J.h++;combo++;best=max(best,combo);hits+=p?1:.7;const s=p?500:300;add(s);part.drum+=s}else small(false,'おそい！');M.on=false;bandOff();scrOff();guide(null);ban=null;sp('btn',0,1.2);const q=btn('stop',1633);if(ok){win(p,fx(q[0]),fy(q[1]))}TX.length=0;heat=0;S='gag';back=null;KEEP.clear();gag={t0:T()+.07,bn:500,s:null,l:-9,at:T()};gag.s=sp('gag',gag.t0,1.15);dirF=1;f=1633}
function gagStep(){const k=(xn()-gag.t0)*30;f=k<0?1633.5:min(1709,1635+k);if(k>8&&!gag.g){gag.g=1;guide('さわるな！')}if(k>62)pre(1710,8);if(k>=74.6){guide(null);if(gag.bn>=500){add(500);part.drum+=500;small(true,'がまん できた！');[4,6,8].forEach((z,i)=>ac&&bell(NOTE[z],T()+i*.06,.1,.6))}else add(gag.bn);omtIn()}}
function gagTap(x,y){if((xn()-gag.t0)*30<9||now-gag.l<.35)return;gag.l=now;gag.bn=max(0,gag.bn-170);shh++;say('シーッ！','#ff8a9a',.3,54,.5);beep(240,0,.12,.12,'square');shake=max(shake,CALM?0:6);FX.u.red=max(FX.u.red,.25);boom(x,y,8,['#ff8a9a'],200)}
/* 9. もう一回！ 緑のボタンで再開 */
let om=null;const omT=()=>om.t0+(1779.6-1710)/30;
function omtIn(){S='omt';om={t0:T()+.02,k:-1};om.s=sp('omt',om.t0,1.15);dirF=1;f=1710}
function omtStep(){const x=xn();f=min(1779.4,max(1710,1710+(x-om.t0)*30));if(f>1722&&!om.v){om.v=1;zoom=.8;FX.u.rays=1;FX.u.rx=.5;FX.u.ry=.5}if(f>1752&&!om.g){om.g=1;guide('もう一回 PLAY！')}const d=(x-omT())/.4,k=floor(d+2.001);if(k!==om.k&&k>=0&&k<2){om.k=k;beep(560+k*140,0,.09,.13,'square');FX.u.edge=.5+k*.3;FX.u.ec=[.3,1,.45]}pre(1780,5);pre(1785,8);if(x>omT()+.55)omtGo(false)}
function omtHit(x,y){const d=xn()-omT();if(d<-.36){boom(x,y,5,['#7dff8a'],160);return}omtGo(true,abs(d))}
function omtGo(ok,d=1){const p=ok&&d<.075,s=p?500:ok?300:0;add(s);part.drum+=s;if(ok){hits+=p?1:.7}cues++;guide(null);hush(om.s);sp('btn2',0,1.6);const q=btn('re',1780);if(ok)win(p,fx(q[0]),fy(q[1]));else small(false,'おそい！');flash=.5;fcol='#b8ffc0';S='enc';en={t0:T()+.15,k:0,n:0,l:-9,v:0,go:false};en.s=sp('enc',en.t0,1.05);dirF=1;f=1780}
/* 10. アンコール（150 BPM・12拍）。何をしても花火。最後は上へ */
let en=null;const EB=.4,enT=()=>en.t0+12*EB;
function encStep(dt){const x=xn(),u=x-en.t0,b=u/EB;if(u<0){f=1784+u*20;pre(1785,10);return}f=min(1928,1785+u*30);if(f>1918)pre(1929,12);if(!en.g){en.g=1;en.cr=sp('crash',0,.9);say('なんでも あり！ あばれろ！','#ffe14d',.2,min(38,VW*.088),1.5);flash=.7;fcol='#fff';FX.u.rays=2.4;boom(fx(.5),fy(.5),80,CONF,560)}
 const k=floor(b);if(k!==en.k){en.k=k;zoom=max(zoom,.45+.4*en.v);FX.u.exp=max(FX.u.exp,.14);boom(rnd(.1,.9)*VW,rnd(.1,.5)*VH,12+14*en.v,CONF,320,0,TAU,240);if(k===8)say('さいごは 上へ！','#ffe14d',.2,min(50,VW*.12),1.2)}
 en.v=max(0,en.v-dt*.05);heat=max(heat,en.v);if(x>enT()+.34)final(false)}
function party(x,y,k=1){if(!en||fin||xn()<en.t0)return;const n=xn();if(n-en.l<.045)return;en.l=n;en.n++;const v=en.v=min(1,en.v+.045*k);if(en.n<=40){add(25);part.drum+=25}bell(NOTE[floor(rnd(2,9))]*1.1225,T(),.06+.05*v,.3);if(en.n%2)sp(['pdL','pdR','stomp0','spark0'][en.n>>1&3],0,.55,1.12);pow(x,y,.35+.4*v,CONF,REC[en.n%5],en.n%7===1?.8:0);zap(rnd(0,VW),0,x,y,CONF[en.n%5],.16);if(v>=1&&!en.mx){en.mx=1;say('最高潮！！','#ffe14d',.2,min(58,VW*.14),.9);flash=.5;fcol='#fff';add(300);part.drum+=300}}
let fin=null;function final(ok){if(fin)return;const d=abs(xn()-enT()),p=ok&&d<.09,s=ok?p?1500:1000:0;add(s);part.drum+=s;if(ok)hits+=p?1:.7;cues++;hush(en.s,.02);sp('fin',0,1.25);sp('crash',0,.9);fin={t:T(),p,n:-1};S='fin';win(p||!ok,fx(.5),fy(.45));TX.length=0;say(ok?p?'ぴったり！':'いいね！':'最高の DJ！','#ffe14d',.2,60,.9);flash=.85;fcol='#fff';stop=.1;for(let i=0;i<10;i++)zap(rnd(0,VW),0,rnd(.1,.9)*VW,fy(.6),CONF[i%5],.5);boom(fx(.5),fy(.5),110,CONF,640)}
function finStep(){const k=T()-fin.t;f=min(1951.6,1929+k*30);if(k>.8){const z=(k*8)%12;f=1945+(z<6?z:12-z)}FX.u.rays=max(FX.u.rays,.7);FX.u.rx=.5;FX.u.ry=.4;zoom=max(zoom,.2+min(.5,k*.3));const n=floor(k*6);if(n!==fin.n&&k<3){fin.n=n;boom(rnd(.08,.92)*VW,rnd(.05,.42)*VH,18,CONF,340,0,TAU,240)}if(k>2.7)finish()}
const STAR=[8000,13000,17200];let endT=0,EY=0,EYt=0;function pads(){}
function finish(){if(S==='end')return;M.on=false;bandOff();S='end';keepF(1945,1951);const q=score,st=STAR.filter(v=>q>=v).length;$('#top').classList.remove('on');$('#rk').textContent=t(st>2?'最高の DJ！':st>0?'いい DJ！':'もう少し！');$('#sc').textContent=q.toLocaleString()+t('点');$('#dt').textContent=`${t('ノリ')} ${min(100,round(hits/max(1,cues)*100))}%　${t('最大コンボ')} ${best}`;const is=[...document.querySelectorAll('#st i')];is.forEach(e=>e.classList.remove('y'));$('#re').classList.add('on');EYt=cl(fy(.62)-$('#st').getBoundingClientRect().top-8,0,VH*.24);is.forEach((e,i)=>{if(i<st)setTimeout(()=>{e.classList.add('y');bell(NOTE[[4,6,8][i]],T(),.2,1);boom(VW/2+(i-1)*52,VH*.4,26,GOLD,300);FX.u.edge=1;FX.u.ec=[1,.7,.1]},250+i*260)});endT=now}
/* ---------- 操作 ---------- */
const xn=()=>T()-LAT(),deg=(dx,dy)=>Math.atan2(dx,-dy)*180/PI;
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){ }if(ac&&ac.state!=='running')ac.resume();const x=e.clientX,y=e.clientY,id=e.pointerId;FG.set(id,{sx:x,sy:y,x,y,tr:[[ms_(),x,y]],ok:true,dir:0,ac:0,as:0});tapAt(id,x,y)});
function tapAt(id,x,y){if(S==='press')pressHit();else if(S==='scan')scanHit(x,y);else if(S==='wire')wireTap(x,y);else if(S==='go')goHit();else if(S==='dj')djDown(id,x,y);else if(S==='gag')gagTap(x,y);else if(S==='omt')omtHit(x,y);else if(S==='enc')party(x,y)}
function moved(p,id,x,y){const dx=x-p.x,dy=y-p.y;p.x=x;p.y=y;const n=ms_();p.tr.push([n,x,y]);while(p.tr.length>2&&n-p.tr[1][0]>110)p.tr.shift();
 if(S==='slot'){if(y>p.sy)p.sy=y;if(p.ok&&p.sy-y>34){p.ok=false;slotGo()}return}
 if(S==='wire'||S==='rise'){const X=x-p.sx,Y=y-p.sy;if(p.ok&&hypot(X,Y)>32){if(S==='wire'&&(!W||W.st!=='wait')){p.sx=x;p.sy=y;return}if(S==='rise'&&Y>-22)return;p.ok=false;if(S==='wire')wireGo(deg(X,Y));else riseGo()}return}
 if(S==='dj'){djMove(p,x,y,dx,dy);const o=p.tr[0],X=x-o[1],Y=y-o[2],v=hypot(X,Y);if(p.ok&&v>26){p.ok=false;djFlick(X,Y)}else if(!p.ok&&v<7)p.ok=true;return}
 if(S==='enc'){const o=p.tr[0],X=x-o[1],Y=y-o[2],v=hypot(X,Y);if(p.ok&&v>26){p.ok=false;const d=xn()-enT();if(d>-.3&&Y<-14)return final(true);party(x,y,1.2)}else if(!p.ok&&v<9)p.ok=true;else if(!p.ok&&v>40&&xn()>enT()-.3&&Y<-24)final(true);else if(!p.ok&&v>60){p.tr=[[n,x,y]];party(x,y,.8)}}}
cv.addEventListener('pointermove',e=>{const p=FG.get(e.pointerId);if(!p)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];if(l.length>1)for(const q of l)moved(p,e.pointerId,q.clientX,q.clientY);else moved(p,e.pointerId,e.clientX,e.clientY)});
const up=e=>{FG.delete(e.pointerId)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('keydown',e=>{const k=e.key;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(k)&&S!=='title'&&S!=='end')e.preventDefault();if(e.repeat)return;KD.add(k);const c0=VW/2,y0=VH*.7;if(k===' ')return tapAt('k',c0,y0);if(!k.startsWith('Arrow'))return;const U=k==='ArrowUp',R=k==='ArrowRight',Lf=k==='ArrowLeft';
 if(S==='slot'&&U)slotGo();else if(S==='rise'&&U)riseGo();else if(S==='wire'&&W&&W.st==='wait'){/* 斜めは、縦と横を続けて押す */const v=KD.has('ArrowUp')?1:KD.has('ArrowDown')?-1:0,h=KD.has('ArrowRight')?1:KD.has('ArrowLeft')?-1:0;if(v&&h)wireGo(deg(h,-v))}else if(S==='dj'&&J&&SG[J.i]){const y=typ(SG[J.i]);if(y==='P'&&(R||Lf))djDown('k',R?VW*.75:VW*.25,y0);else if(y==='S'&&(R||Lf)){J.rub+=.12;J.v=R?2:-2;J.ph=cl(J.ph+(R?.6:-.6));stroke(R?1:-1)}else if(y==='B')djFlick(0,-1)}else if(S==='enc'){if(U&&xn()>enT()-.3)final(true);else party(rnd(.2,.8)*VW,rnd(.3,.7)*VH)}});
addEventListener('keyup',e=>KD.delete(e.key));
$('#mute').onclick=()=>{snd=!snd;if(mas)mas.gain.value=snd?.7:0;$('#mute').textContent=snd?'♪':'✕';$('#mute').setAttribute('aria-pressed',snd)};
document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend();else ac.resume()}if(document.hidden&&HW)closeD()});
/* ---------- 毎コマ ---------- */
function clipStep(){const g=clip,x=g.a+(now-g.t)*30*g.rate;dirF=1;f=min(x,g.b);if(g.ev)for(const k in g.ev)if(x>=+k){const h=g.ev[k];delete g.ev[k];h()}if(x>=g.b+1&&clip===g&&S==='clip'){clip=null;g.then()}}
const PERF={n:0,s:0};
function draw(dt=.016){const E=FX.u;let bx=[X0,Y0-EY,SW,SH];
 if(BX.k<.999||BX.go){let k=.66;if(BX.go){const u=cl((now-BX.go)/.75);k=lerp(.66,1,1-(1-u)**4);if(u>=1){BX.go=0;BX.k=1}}else k=BX.k;const cy=lerp(VH*.36,Y0+SH/2,cl((k-.66)/.34));bx=[VW/2-SW*k/2,cy-SH*k/2,SW*k,SH*k]}
 const q=shake>.3?shake:0;bx[0]+=q?rnd(-q,q)*.6:0;bx[1]+=q?rnd(-q,q)*.6:0;
 E.cx=E.cy=.5;E.punch=(CALM?0:.045*zoom);if(DV){const u=(now-DV.t)/DV.d;if(u>1)DV=null;else{E.punch+=u*u*1.5;E.cx=DV.x;E.cy=DV.y;E.rays=max(E.rays,u*2);E.rx=DV.x;E.ry=DV.y}}
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,VW,VH);if(!FX.draw(last,bx,now)&&last){c.fillStyle='#060a14';c.fillRect(0,0,VW,VH);c.drawImage(last,...bx);if(E.red>.05){c.fillStyle=`rgba(255,30,20,${E.red*.4})`;c.fillRect(0,0,VW,VH)}if(E.dark){c.fillStyle=`rgba(0,0,0,${E.dark})`;c.fillRect(0,0,VW,VH)}}
 if(BX.k<.999||BX.go){const a=BX.go?1-cl((now-BX.go)/.4):1;c.globalAlpha=a;c.strokeStyle='#ffd0da';c.lineWidth=3;c.beginPath();c.roundRect(bx[0]-3,bx[1]-3,bx[2]+6,bx[3]+6,18);c.stroke();c.globalAlpha=a*.35;c.strokeStyle='#ff3b6c';c.lineWidth=12;c.stroke();c.globalAlpha=1}
 const L2=(x,y,r,col,w,a)=>{c.globalCompositeOperation='lighter';ring(x,y,r,col,w*3.2,a*.22);ring(x,y,r,col,w*1.5,a*.7);ring(x,y,r,'#fff',w*.5,a);c.globalCompositeOperation='source-over'};
 if(S==='wait'&&wt&&wt.u!==undefined){const x=fx(.5),y=fy(.5),R=SW*.16;c.lineCap='round';ring(x,y,R,'#04102a',14,.7);c.strokeStyle='#ff5a7a';c.lineWidth=8;c.beginPath();c.arc(x,y,R,-PI/2,-PI/2+TAU*max(.02,wt.u));c.stroke();const A=-PI/2+TAU*wt.u;lum(x+cos(A)*R,y+sin(A)*R,34,'#ff5a7a',1);lum(x,y,40+30*wt.u+6*sin(now*7),'#ff5a7a',.7)}
 const chev=(x,y,a,s=1,col='#fff',w=8,z=1,ro=0)=>{c.save();c.translate(x,y);c.rotate(ro);c.globalAlpha=cl(a);c.strokeStyle='#04102a';c.lineWidth=w+6;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(-21*z,-10*s*z);c.lineTo(0,9*s*z);c.lineTo(21*z,-10*s*z);c.globalAlpha=cl(a)*.5;c.stroke();c.globalAlpha=cl(a);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.restore();c.globalAlpha=1},dot=(x,y,r,k)=>{c.fillStyle=k;c.beginPath();c.arc(x,y,max(0,r),0,TAU);c.fill()},arc=(x,y,r,a,b,k,w,al=1)=>{c.globalAlpha=al;c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke();c.globalAlpha=1};
 const GY=min(VH-64,max(fy(.84),VH*.8)),ghost=(x,y,a=1)=>{lum(x,y,44,'#ffffff',.45*a);c.globalAlpha=.85*a;dot(x,y,15,'#fff');c.globalAlpha=a;ring(x,y,20,'#ffffff',2,.6*a);c.globalAlpha=1};
 /* わざの小さな絵 */
 const ico=(k,x,y,col)=>{c.strokeStyle=c.fillStyle=col;c.lineWidth=4;c.lineCap=c.lineJoin='round';const v=(X,s)=>{c.beginPath();c.moveTo(X+5*s,y-8);c.lineTo(X-4*s,y);c.lineTo(X+5*s,y+8);c.stroke()};if(k==='K'){dot(x,y,6,col);ring(x,y,12,col,2.5,.8)}else if(k==='P'){c.beginPath();c.roundRect(x-15,y-7,14,14,3);c.fill();c.fillStyle='#ff4be0';c.beginPath();c.roundRect(x+2,y-7,14,14,3);c.fill()}else if(k==='S'){v(x-10,1);v(x+10,-1)}else if(k==='B'){v(x-6,1);v(x+5,1)}else if(k==='N'){c.beginPath();c.arc(x,y+2,11,-PI,.1);c.stroke();dot(x+11,y+4,5,'#fff')}else{c.beginPath();c.roundRect(x-9,y-9,18,18,4);c.fill()}};
 /* 閉じていく輪。d=あと何拍 */
 const close=(X,Y,r,d,col,ld=2,w=5)=>{if(d>ld+.05||d<-.35)return;const g=abs(d)<.17,k=g?'#ffffff':col,a=cl(1.35-d/ld);if(d>-.02)L2(X,Y,r+max(0,d)*SW*.19,k,w,a);L2(X,Y,r*(g?1.04:1),k,3+(g?3:0),.55+.45*a);lum(X,Y,r*1.6,col,.1+.3*a)};
 if(S==='press'){const x=xn()-PT(),X=fx(.5),Y=fy(.47),r=SW*.27;close(X,Y,r,x/-B,'#ffb02e',3,7);for(let i=0;i<4;i++){const on=x>=(i-3)*B-.02;lum(VW/2+(i-1.5)*34,fy(.9),on?26:9,i===3?'#ffd83d':'#ff4a5a',on?1:.4)}const u=cl(1-x/-B);if(u>0&&x<.1)ghost(VW/2,GY-10*(1-u),.9)}
 if(S==='slot'&&!rb){const d=-(xn()-PT())/B,X=fx(lerp(.405,.425,cl(1-d/3))),Y=fy(.495),r=SW*.225;close(X,Y,r,d,'#ffd83d',3,6);if(d<1.6)for(let i=0;i<3;i++){const z=(now*2.2+i/3)%1;chev(X,Y-r-10-z*SH*.13,sin(z*PI)*cl(1.7-d),-1.2,'#fff',9)}const z=(now*1.4)%1;ghost(VW*.62,GY-z*76,1-z*.8)}
 if(S==='scan'&&sc){const X=fx(.5),Y=fy(.49),R=SW*.44,v=sc.v,k=v>.7?'#ff5a7a':'#39e0ff';c.lineCap='round';arc(X,Y,R,0,TAU,'#04102a',16,.6);c.globalCompositeOperation='lighter';arc(X,Y,R,-PI/2,-PI/2+TAU*max(.01,v),k,20,.35);c.globalCompositeOperation='source-over';arc(X,Y,R,-PI/2,-PI/2+TAU*max(.01,v),k,10);arc(X,Y,R,-PI/2,-PI/2+TAU*max(.01,v),'#fff',3,.9);const A=-PI/2+TAU*v;lum(X+cos(A)*R,Y+sin(A)*R,36,k,1);const z=.5+.5*sin(now*22);ghost(VW/2,GY+z*10,.55+.45*z)}
 if(S==='wire'&&W){const q=W,r=q.r;if(q.st==='wait'){const ro=r.d*PI/180,u=cl((T()-q.t)/q.lim),n=q.i?2:3,X=fx(.5),Y=fy(.5),w=AW[q.i];lum(fx(w[0]),fy(w[1]),SW*.2,'#ff5a6a',.35+.25*sin(now*9));for(let i=0;i<n;i++){const z=(now*1.7+i/n)%1,d=SW*(.2+z*.32);chev(X+sin(ro)*d,Y-cos(ro)*d,sin(z*PI),-1.3,'#fff',11,1.35,ro)}if(q.lim<9){c.lineCap='round';arc(X,Y,SW*.15,-PI/2,-PI/2+TAU*(1-u),u>.6?'#ff5a4a':'#ffd83d',6,.95)}if(!q.i){const z=(now*1.3)%1,L0=88;ghost(VW*.62+sin(ro)*z*L0,GY-10-cos(ro)*z*L0,1-z*.8)}}
  if(q.st==='on'){const b=(xn()-q.H)/B,X=fx(r.p[0]),Y=fy(r.p[1]);for(let k=1;k<4;k++)close(X,Y,SW*.2,k-b,'#8fd8ff',1.2,3)}}
 if(S==='rise'){for(let i=0;i<3;i++){const z=(now*1.7+i/3)%1;chev(VW/2,fy(.66)-z*SH*.3,sin(z*PI),-1.4,'#fff',11,1.5)}const z=(now*1.3)%1;ghost(VW/2,GY-z*90,1-z*.8)}
 if(S==='go'&&GO&&!GO.ng){const d=(goT()-xn())/B,q=btn('go',f);if(d<3.4)close(fx(q[0]),fy(q[1]),SW*q[2]*.92,d,'#ffd83d',3.4,6)}
 if(S==='omt'&&om){const d=(omT()-xn())/.4,q=btn('re',f);if(d<3.6)close(fx(q[0]),fy(q[1]),SW*q[2]*.92,d,'#7dff8a',3.6,6)}
 /* DJの場面 */
 if(S==='dj'&&J&&J.rw){const u=now-J.rw.t;for(let i=0;i<3;i++)chev(VW/2+(1-i)*44,fy(.5),(.35+.65*(floor(u*9)%3===2-i))*cl((.85-u)*8),1.5,'#ff8a9a',13,1.7,PI/2)}
 if(S==='dj'&&J&&!J.rw){const g=J.fr?null:SG[J.i],x=xn();if(heat>.05){c.globalCompositeOperation='lighter';const n=5;for(let i=0;i<n;i++){const A=PI/2+(i-(n-1)/2)*.13+(CALM?0:sin(now*1.9+i*1.3)*.2),l=VH*.55,X=VW*(i+.5)/n,h=c.createLinearGradient(X,0,X+cos(A)*l,sin(A)*l),k=['#ff3b8c','#39c6ff','#ffc933'][i%3];h.addColorStop(0,k+'aa');h.addColorStop(1,k+'00');c.globalAlpha=heat*.17*(.6+.4*min(1,zoom));c.fillStyle=h;c.beginPath();c.moveTo(X-5,0);c.lineTo(X+5,0);c.lineTo(X+cos(A-.07)*l,sin(A-.07)*l);c.lineTo(X+cos(A+.07)*l,sin(A+.07)*l);c.fill()}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  if(g){const u=(x-J.t0)/B-g.b,y=typ(g),en_=cl(u*4);
   if(y==='N'){const X=fx(.504),Y=fy(.5),R=SW*.3,a0=-PI/2,a1=(-90+100)*PI/180,a=tg(g,u),at=p=>a0+(a1-a0)*p,[tx_,ty_]=knob(a),[kx,ky]=knob(J.pos),ok=J.ok&&u>.45,k=ok?'#ffd83d':'#5fe8ff',nz=NZ(g,u);c.lineCap='round';arc(X,Y,R,a0-.12,a1+.12,'#04102a',30,.72*en_);arc(X,Y,R,at(nz[0]),at(nz[1]),k,22,(ok?.75:.4)*en_);c.globalCompositeOperation='lighter';arc(X,Y,R,a0,at(max(.001,J.pos)),k,9,.6*en_);c.globalCompositeOperation='source-over';lum(tx_,ty_,SW*.13,k,.9);dot(tx_,ty_,12,'#fff');L2(tx_,ty_,18+3*sin(now*12),k,3,.9);
    c.strokeStyle='#04102a';c.lineWidth=11;c.beginPath();c.moveTo(lerp(X,kx,.36),lerp(Y,ky,.36));c.lineTo(lerp(X,kx,.86),lerp(Y,ky,.86));c.stroke();c.strokeStyle=ok?'#ffe14d':'#fff';c.lineWidth=6;c.stroke();
    if(u<1.6||!J.on){const z=(sin(now*4)+1)/2;ghost(VW*(.3+.4*z),GY,.9);chev(VW*.18,GY,.7,1,'#fff',6,.7,PI/2);chev(VW*.82,GY,.7,1,'#fff',6,.7,-PI/2)}}
   if(y==='S'){const X=fx(.51),Y=fy(.52);if(g.k==='try'&&!g.r){const v=cl(J.rub),R=SW*.41;c.lineCap='round';arc(X,Y,R,0,TAU,'#04102a',16,.6*en_);arc(X,Y,R,-PI/2,-PI/2+TAU*max(.01,v),v>=1?'#ffd83d':v>=.38?'#ff8ac0':'#ff6ab0',10,en_);arc(X,Y,R,-PI/2,-PI/2+TAU*max(.01,v),'#fff',3,.9*en_);const A=-PI/2+TAU*v;lum(X+cos(A)*R,Y+sin(A)*R,36,'#ff6ab0',1);const z=sin(now*13);ghost(VW*(.5+.22*z),GY,.9);chev(VW*.17,GY,.5+.5*cl(-z),1,'#fff',8,.85,PI/2);chev(VW*.83,GY,.5+.5*cl(z),1,'#fff',8,.85,-PI/2)}}
   if(y==='P')for(const k of['L','R']){const q=spot({k}),z=CU.some(n=>!n.j&&n.k===k&&(cueT(n)-x)/B<1.7);L2(fx(q[0]),fy(q[1]),SW*q[3],q[2],2.5,z?.7:.22)}
   /* 合図の輪。閉じた瞬間に、その場所を、その向きへ */
   {const a=CU.filter(n=>!n.j);let i=0;for(const n of[...a,...(J.nq||[]).filter(n=>n.k!=='k')]){const d=(cueT(n)-x)/B,[qx,qy,col,qr]=spot(n),k=n.k,X=fx(qx),Y=fy(qy);if(d<-.4||d>2.3||n.r&&k==='X'&&g.x!=='X')continue;const first=i++===0;if((k==='L'||k==='R')&&d<1.8)lum(X,Y,SW*.24,col,.3+.3*cl(1-d));close(X,Y,SW*qr,d,col,k==='k'?1.3:k==='F'?2.2:1.8,k==='k'?3:k==='X'?7:5);
     if(first&&(k==='>'||k==='<')&&d<1.7){const s=k==='>'?1:-1;for(let i=0;i<2;i++){const z=(now*2.4+i/2)%1;chev(X+s*SW*(.1+z*.26),fy(.74),sin(z*PI),1.2,col,12,1.6,-s*PI/2)}}
     if(first&&k==='F'&&d<2.2)for(let i=0;i<3;i++){const z=(now*2.2+i/3)%1;chev(X-SW*(.1+z*.34),fy(.76),sin(z*PI),1.2,'#d8ffb0',12,1.6,PI/2)}}}
   if(g.k==='try'&&!g.r){const n=CU.find(n=>!n.j);if(n&&y==='P'){const d=(cueT(n)-x)/B,z=cl(1-d);if(d<1.2)ghost(VW*(n.k==='L'?.25:.75),GY-14*(1-z),.4+.6*z)}if(n&&y==='B'){const z=(now*1.6)%1;ghost(VW*(.66-z*.3),GY,1-z*.8)}}
   if(g.k==='K'&&J.h<2){const z=abs(((x-J.t0)/B)%1);ghost(VW/2,GY-12*sin(z*PI),.9)}
   /* リミックスでは、つぎのわざを少し前に知らせる */
   const nx=SG[J.i+1];if(g.k==='rx'&&nx&&nx.b-(x-J.t0)/B<1.9){const z=cl((1.9-(nx.b-(x-J.t0)/B))*3),nm=t(nx.x==='K'?'タップ':nx.x==='X'?'ストップ':TQ[nx.w].n),col=XC(nx.x),w=min(VW*.68,280),h=46,X=(VW-w)/2,Y=VH-h-22+(1-z)*70,cy=Y+h/2,ix=X+34;c.globalAlpha=z*.92;c.fillStyle='#060a18e6';c.beginPath();c.roundRect(X,Y,w,h,23);c.fill();c.strokeStyle=col;c.lineWidth=3;c.stroke();c.globalAlpha=z;ico(nx.x,ix+2,cy,col);fitTxt(t('つぎ')+'  '+nm,X+58+(w-78)/2,cy+1,19,col,w-78,null);c.globalAlpha=1}}
  if(combo>3&&!hint&&!ban)txt(combo+' COMBO',VW/2,HY(),(28+min(12,combo*.4)+zoom*4)*min(1,SH/620),'#ffe14d','center',900,'#ff3b6c')}
 if(S==='enc'&&en){const d=(enT()-xn())/EB,v=en.v,w=min(VW*.7,300),y=VH-34;c.fillStyle='#000b';c.beginPath();c.roundRect((VW-w)/2-4,y-10,w+8,20,10);c.fill();c.fillStyle=v<1?'#ff5fa2':'#ffd83d';c.beginPath();c.roundRect((VW-w)/2,y-6,max(12,w*v),12,6);c.fill();lum((VW-w)/2+w*v,y,30,'#ff5fa2',1);if(d<4.2){close(fx(.5),fy(.5),SW*.2,d,'#ffd83d',4,7);for(let i=0;i<3;i++){const z=(now*2.2+i/3)%1;chev(fx(.5),fy(.42)-z*SH*.2,sin(z*PI)*cl(4.4-d),-1.4,'#fff',11,1.4)}}}
 /* 仲間の顔：踊りだした子から、色がつく */
 if((S==='dj'||S==='gag'||S==='omt'||S==='enc')&&VH>420){const n=5,z0=30,gp=39,y=74+SA,b=J&&S==='dj'?(xn()-J.t0)/B:0;for(let i=0;i<n;i++){const on=i<joined,x=VW/2+(i-2)*gp,h=on&&!CALM&&S!=='gag'?abs(sin((b+i*.5)*PI/2))*4:0,z=z0*(1+jz[i]*.6);if(on)lum(x,y-h,z*(.9+jz[i]),RC[i],.45+jz[i]);c.save();c.beginPath();c.arc(x,y-h,z/2,0,TAU);c.fillStyle='#0b1226';c.fill();c.clip();const im=FI[i];if(im.complete&&im.naturalWidth){c.globalAlpha=on?1:.22;c.drawImage(im,x-z/2,y-h-z/2,z,z)}c.restore();c.globalAlpha=1;ring(x,y-h,z/2,on?RC[i]:'#3a4668',2,1)}}
 /* 名前の帯 */
 if(ban){const u=(now-ban.t)/ban.l;if(u>1)ban=null;else{const a=cl(u/.12)*cl((1-u)/.16),k=ban.k,y=fy(.3),h=min(74,SH*.105),W0=min(VW,SW),x0=(VW-W0)/2,X=x0+lerp(VW*.75,0,1-(1-cl(u/.18))**3)-u*14,cs=k<5?[RC[k]]:RC;c.globalAlpha=a*.9;c.fillStyle='#04081ccc';c.beginPath();c.moveTo(0,y-h*.62);c.lineTo(VW,y-h*.78);c.lineTo(VW,y+h*.62);c.lineTo(0,y+h*.78);c.fill();cs.forEach((k,i)=>{c.strokeStyle=k;c.lineWidth=cs.length>1?3:5;const o=(i-(cs.length-1)/2)*4;c.beginPath();c.moveTo(0,y-h*.62+o);c.lineTo(VW,y-h*.78+o);c.moveTo(0,y+h*.78+o);c.lineTo(VW,y+h*.62+o);c.stroke()});c.globalAlpha=a;if(k<5){const im=FI[k],z=h*1.05,px=W0*.15+X;lum(px,y,z*.95,RC[k],a*.8);c.save();c.globalAlpha=a;c.beginPath();c.arc(px,y,z/2,0,TAU);c.clip();if(im.complete&&im.naturalWidth)c.drawImage(im,px-z/2,y-z/2,z,z);c.restore();c.globalAlpha=a;ring(px,y,z/2,RC[k],3,a);c.globalAlpha=a;fitTxt(ban.s,W0*.61+X,y,min(30,W0*.075),RC[k],W0*.7)}else fitTxt(ban.s,W0/2+X,y,min(38,W0*.09),'#ffe14d',W0*.94);c.globalAlpha=1}}
 c.globalCompositeOperation='lighter';for(const p of P){const a=cl(p.l/p.m*1.5);c.globalAlpha=a;c.strokeStyle=p.col;c.lineCap='round';c.lineWidth=p.r*.9;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);c.stroke();const r=p.r*3.6;c.drawImage(spr(p.col),p.x-r,p.y-r,r*2,r*2)}c.globalAlpha=1;for(const b of BO)drawBolt(b);c.globalCompositeOperation='source-over';
 if(flash>.02){c.globalAlpha=flash*(CALM?.25:.7);c.fillStyle=fcol;c.fillRect(0,0,VW,VH);c.globalAlpha=1}
 if(S!=='title'&&S!=='end')for(let i=0;i<3;i++){const x=VW/2+(i-1)*30,y=33+SA,on=i<life,p=i===life?lz:0;lum(x,y,on?24:12,on?'#ffd83d':'#ff3a2a',on?.75:.25+p);c.fillStyle=on?'#fff6c8':'#4a2430';c.beginPath();c.moveTo(x+3,y-12);c.lineTo(x-7,y+2);c.lineTo(x-1,y+2);c.lineTo(x-3,y+12);c.lineTo(x+7,y-3);c.lineTo(x+1,y-3);c.closePath();c.fill()}
 if(hint)txt(hint.s,VW/2,HY(),min(31,VW*.072)*(1+.04*sin(now*6)),'#ffb9cc','center',900,'#ff2a55');
 for(const x of TX){const u=1-x.l/x.m;c.globalAlpha=cl(x.l/x.m*2.4);txt(x.s,VW/2,x.y>.19&&x.y<.21&&(hint||S==='dj')?ban&&!hint?max(fy(.165),HY()):max(fy(x.y),HY()+27+x.sz*.55*min(1,SH/700)):fy(x.y),x.sz*min(1,SH/700)*(u<.12?lerp(1.9,1,u/.12):1+.05*sin(u*PI)),x.col,'center',900,x.col);c.globalAlpha=1}}
let SA=0;
let lt=0;function frame(ms){requestAnimationFrame(frame);const raw=(ms-lt)/1000,dt=min(.1,max(.001,raw));lt=ms;if(ac&&ac.state==='suspended'&&S!=='title')return draw();
 /* 遅い端末では、光の細かさを自動で下げる */
 if(lt>0)pace(raw);if(raw<.2&&S!=='title'){PERF.n++;PERF.s+=raw;if(PERF.n>=75){if(PERF.s/PERF.n>.0235)FX.lower();PERF.n=PERF.s=0}}
 if(stop>0){stop-=raw;if(S==='clip'&&clip)clip.t+=dt;now+=dt;fade(dt);return draw()}
 now+=dt;
 if(S==='title'){f=1833+(now*30)%48;dirF=1}else if(S==='clip')clipStep();else if(S==='wait')waitStep();else if(S==='press')pressStep();else if(S==='slot')slotStep();else if(S==='scan')scanStep(dt);else if(S==='wire')wireStep(dt);else if(S==='rise')riseStep();else if(S==='go')goStep();else if(S==='dj')djStep(dt);else if(S==='gag')gagStep();else if(S==='omt')omtStep();else if(S==='enc')encStep(dt);else if(S==='fin')finStep();else if(S==='end'){const z=((now-endT)*8)%12;f=1945+(z<6?z:12-z);dirF=1}
 EY+=((S==='end'?EYt:0)-EY)*(1-Math.exp(-dt*(S==='end'?4:30)));for(let i=0;i<5;i++)jz[i]*=Math.exp(-dt*2.2);
 show(f);if(S==='title'&&f>1870)pre(1833,8);pump();
fade(dt);draw(dt)}
function fade(dt){const E=FX.u,k=(v,r)=>v*Math.exp(-dt*r);shake=k(shake,9);if(shake<.3)shake=0;flash=k(flash,9);zoom=k(zoom,6);lz=k(lz,2);E.rays=k(E.rays,4.5);E.chroma=k(E.chroma,7);E.red=k(E.red,3.6);if(E.red<.01)E.red=0;E.glitch=E.glitch>.03?k(E.glitch,5):0;E.edge=k(E.edge,3.4);E.exp=k(E.exp,6);E.glow=.45+(S==='dj'?heat*.08-.2:0)+k(E.glow-.45-(S==='dj'?heat*.08-.2:0),5);const D2=S==='dead'?.86:S==='end'?.25:S==='title'?.1:0;E.dark+=(D2-E.dark)*(1-Math.exp(-dt*(S==='dead'?3:8)));E.sat+=((S==='dead'?.15:1.08)-E.sat)*(1-Math.exp(-dt*5));FX.step(dt);
 for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.vy+=(p.g??420)*dt;p.vx*=1-dt*1.2;p.x+=p.vx*dt;p.y+=p.vy*dt}for(let i=BO.length-1;i>=0;i--)if((BO[i].l-=dt)<=0)BO.splice(i,1);for(let i=TX.length-1;i>=0;i--)if((TX[i].l-=dt)<=0)TX.splice(i,1)}
/* ---------- 読みこみ ---------- */
const HY=()=>max(fy(.135),SA+(S==='dj'||S==='gag'||S==='omt'||S==='enc'?116:78));
/* 決まった幅におさまる大きさで書く */
function fitTxt(s,x,y,z,col,w,gw=col){const m=txW(s)*z;txt(s,x,y,m>w?z*w/m:z,col,'center',900,gw)}
const go=$('#go');
async function load(){go.disabled=true;go.textContent=t('準備中');LT0=LT0||ms_();try{if(!ixs){const[a,b]=await Promise.all(['index.json','snd.json'].map(async n=>{const r=await fetch('assets/'+n+'?v='+VA);if(!r.ok)throw Error(n);return r.json()}));SND=b;ixs=a;indexFilm();sums()}if(!lt)requestAnimationFrame(frame);
  if(HW&&!CFG&&!(await canHW()))toStill();let ok_=false;
  const tick=setInterval(()=>{if(ok_)clearInterval(tick);else go.textContent=`${t('準備中')} ${min(99,floor(GOT/UPTO.s1*100))}%`},80);
  try{const s=RAW.s1||DN.has('s1')?0:getS('s1');s&&s.catch(()=>{});for(;;){const h=HW;try{if(PB[0].got<PB[0].size)await getV(0)}catch(e){if(h===HW)throw e;continue}if(h!==HW)continue;if(HW&&!(await probe())){toStill();continue}break}await s}catch(e){clearInterval(tick);throw e}
  ok_=true;run_=1;go.textContent=t('スタート');go.disabled=false;go.onclick=begin;rest()}catch(e){console.error(e);go.textContent=t('読みこめませんでした。もう一度');go.disabled=false;go.onclick=load}}
/* 残りは、遊んでいるあいだに順番に取ってくる */
let gen=0;async function rest(again){const me=++gen;for(const n of ORD){if(me!==gen)return;if(n[0]==='v'?PB[+n[1]].got>=PB[+n[1]].size:DN.has(n)||RAW[n])continue;await keep(()=>me===gen?get1(n):0)}}
let bg=false;async function begin(){if(bg)return;bg=true;try{audio();ac.resume();const a=Object.keys(RAW).filter(n=>n!=='s1');await dec('s1');(async()=>{for(const n of a)await dec(n)})()}catch(e){console.error(e)}bg=false;start()}
$('#ag').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();start()};
BX.k=.66;$('#rv').onclick=()=>{if(ac&&ac.state!=='running')ac.resume();revive()};fit();SA=parseFloat(getComputedStyle($('#top')).paddingTop)-8||0;load();
window.__g={get s(){return S},get f(){return lastF},get want(){return curF},get score(){return score},get part(){return part},T,LAT,xn,B,PT,get rb(){return rb},get sc(){return sc},get W(){return W},get GO(){return GO},goT,get J(){return J},SG,get CU(){return CU},cueT,beat,typ,tg,get gag(){return gag},get om(){return om},omT,get en(){return en},enT,get fin(){return fin},get life(){return life},get hits(){return hits},get cues(){return cues},get best(){return best},get mis(){return mis},get ease(){return ease},get joined(){return joined},FX,DN,PB,BM,WANT,VD,CI,get HW(){return HW},get GOT(){return GOT},UPTO,rate,OFS,SB,get BS(){return BS.length},get ac(){return ac},fx,fy,toStill,djAt,get verr(){return verr}};
