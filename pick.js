/* 最初の画面で、遊ぶコインを選ぶ（青・黄・紫・3人ライブで共通）。
   三つとも最後まで遊ぶと「3人のライブ」が開く。記録は、このブラウザの中だけに残す */
(()=>{const U=new URLSearchParams(location.search),ja=(U.get('lang')||navigator.language||'ja').startsWith('ja'),me=document.currentScript.dataset.me,B=new URL('.',document.currentScript.src).href,q=U.get('lang')?'?lang='+U.get('lang'):'';
const C=[['blue','','青','ドラム','BLUE','Drums','#39b8ff'],['yellow','yellow/','黄','ギター','YELLOW','Guitar','#ffd23a'],['purple','purple/','紫','歌','PURPLE','Vocals','#c07bff']];
const KEY='keiki-coinlive';const rd=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}};let D=rd();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
if(U.get('open')==='live3'){D.key=1;save()}else if(U.get('open')==='0'){D={};save()}
const left=()=>C.filter(c=>!D[c[0]]),open=()=>!!D.key||!left().length;
const st=document.createElement('style');st.textContent=`#pk{display:flex;gap:clamp(8px,3.5vw,18px);margin-top:12px;justify-content:center}
#pk>*{position:relative;width:88px;padding:6px 0 7px;border-radius:18px;border:2px solid #ffffff2e;background:#0a1430b8;color:#fff;text-decoration:none;font-size:15px;font-weight:900;line-height:1.25;touch-action:manipulation}
#pk img{display:block;width:58px;height:58px;margin:0 auto 4px;pointer-events:none}#pk small{display:block;font-size:12px;font-weight:700;color:#cfe0f5}
#pk .me{border-color:var(--k);background:#12224cd9;box-shadow:0 0 20px var(--k)}#pk .me img{animation:pk 1.1s ease-in-out infinite}#pk a:active{transform:scale(.95)}
#pk .ok::after{content:'✓';position:absolute;right:-6px;top:-7px;width:24px;height:24px;border-radius:12px;background:#ffd83d;color:#3a1c00;font-size:16px;line-height:24px;box-shadow:0 2px 6px #000a}
#lv{display:flex;align-items:center;justify-content:center;gap:10px;width:min(300px,84vw);min-height:46px;margin-top:10px;padding:4px 14px;border-radius:16px;border:2px dashed #ffffff4d;background:#0a1430b8;color:#c3cfe4;text-decoration:none;font-size:16px;font-weight:900;line-height:1.25;touch-action:manipulation}
#lv small{display:block;font-size:12px;font-weight:700;color:#a9b9d6}#lv i{flex:none;width:15px;height:12px;border-radius:3px;background:#a9b9d6;position:relative;margin-top:7px}#lv i::before{content:'';position:absolute;left:2px;top:-9px;width:7px;height:9px;border:2.5px solid #a9b9d6;border-bottom:0;border-radius:6px 6px 0 0}
#lv.on,.lvb{border:2px solid transparent;background:linear-gradient(#142048,#0d1636) padding-box,linear-gradient(90deg,#39b8ff,#dd6bff,#ffd23a) border-box;color:#fff;box-shadow:0 0 22px #dd6bff88}#lv.on small{color:#ffe48a}#lv.on:active{transform:scale(.97)}#lv.on.go{animation:pl 1.3s ease-in-out infinite}
@keyframes pl{50%{box-shadow:0 0 34px #ffd23acc}}@keyframes pk{50%{transform:translateY(-4px)}}@media(prefers-reduced-motion:reduce){#pk .me img,#lv.on.go,#bl.lvb,#bl.nw img{animation:none!important}}
#ti .bt{margin-top:14px}#ti{padding-bottom:calc(4.5vh + env(safe-area-inset-bottom))!important;background:linear-gradient(#060a1400 38%,#060a14e6 68%)!important}
#bl{display:block;margin-top:12px;padding:8px 14px;color:#8fdcff;font-size:15px;font-weight:700;line-height:1.5;text-underline-offset:3px;touch-action:manipulation}
#bl.cd{display:flex;align-items:center;justify-content:center;gap:12px;min-width:220px;max-width:100%;min-height:52px;margin-top:14px;padding:7px 16px 7px 12px;border-radius:18px;color:#fff;font-size:16px;font-weight:900;line-height:1.3;text-align:left;text-decoration:none}#bl.cd small{display:block;font-size:13px;color:#ffe48a}#bl.cd:active{transform:scale(.97)}
#bl.cd:not(.lvb){border:2px dashed #ffffff4d;background:#0a1430b8}#bl s{flex:none;display:flex;text-decoration:none}#bl img{width:32px;height:32px;margin-left:-9px;filter:grayscale(1) brightness(.42);pointer-events:none}#bl img:first-child{margin-left:0}#bl img.y{filter:drop-shadow(0 0 5px #ffffff88)}
#bl.lvb{animation:pl 1.3s ease-in-out infinite}#bl.nw{animation:uk .7s 1.15s both,pl 1.3s 1.9s ease-in-out infinite}#bl.nw img{animation:pk .5s 1.5s ease-in-out 3}@keyframes uk{0%{transform:scale(0) rotate(-8deg);opacity:0}55%{transform:scale(1.18) rotate(2deg);opacity:1}100%{transform:none;opacity:1}}
#ti.lk #go{display:none}#nx{display:flex;align-items:center;justify-content:center;text-decoration:none}
@media(max-width:340px){#bl.cd{gap:8px;padding:7px 11px 7px 9px;font-size:15px}#bl.cd small{font-size:12px}#bl img{width:26px;height:26px}}@media(max-height:600px){#ti p{display:none}#pk img{width:48px;height:48px}#re .bt{margin-top:12px;min-height:50px}}@media(max-height:520px){#pk{margin-top:8px}#pk img{width:40px;height:40px}#lv{min-height:36px;margin-top:6px}#lv small{display:none}#ti .bt{margin-top:8px;min-height:46px}}@media(max-height:400px){#st{font-size:30px;line-height:1.2}#re p{margin-top:1px;line-height:1.35}#sc{font-size:24px;line-height:1.2}#re .bt{margin-top:8px;min-height:44px}#bl.cd{margin-top:9px;min-height:44px;padding:3px 14px 3px 10px}}`;document.head.append(st);
const $=s=>document.querySelector(s),mk=(t,h,c)=>{const e=document.createElement(t);if(c)e.className=c;e.innerHTML=h;return e},ti=$('#ti'),n=mk('div','');n.id='pk';n.setAttribute('role','group');n.setAttribute('aria-label',ja?'コインを えらぶ':'Pick a coin');
for(const[id,to,j,js,e,es,k]of C){const on=id===me,x=mk(on?'div':'a',`<img src="${B}assets/c_${id}.webp" alt="">${ja?j:e}<small>${ja?js:es}</small>`,(on?'me ':'')+(D[id]?'ok':''));x.style.setProperty('--k',k);if(!on)x.href=B+to+q;else x.setAttribute('aria-current','true');if(D[id])x.setAttribute('aria-label',(ja?j:e)+(ja?' クリア済み':' cleared'));n.append(x)}
$('#go').before(n);
/* 3人のライブの札。あと何枚で開くかを見せる */
const w=left().length,lv=mk(open()&&me!=='live'?'a':'div',open()?`<span>${ja?'3人のライブ':'3-COIN LIVE'}${me==='live'?'':' ▶'}<small>${me==='live'?ja?'いま ここ！':'You are here!':ja?'ひらいてるよ！':'It’s open!'}</small></span>`:`<i></i><span>${ja?'3人のライブ':'3-COIN LIVE'}<small>${ja?`あと${w}枚 クリアすると ひらく`:`Clear ${w} more coin${w>1?'s':''} to open`}</small></span>`,open()?me==='live'?'on':'on go':'');lv.id='lv';if(lv.tagName==='A')lv.href=B+'live/'+q;n.after(lv);
const p=$('#ti p');if(me!=='live')p.innerHTML=ja?'コインを えらんで、動画の中へ飛びこもう。<br>音を出すと、もっと楽しいよ。':'Pick a coin and jump into the video.<br>Better with sound on.';
else if(open())p.innerHTML=ja?'3枚のコインを入れて、3人でライブだ！<br>音を出すと、もっと楽しいよ。':'Drop in all 3 coins and start the show!<br>Better with sound on.';
else{window.COIN_LOCK=true;ti.classList.add('lk');p.innerHTML=ja?'青・黄・紫を 最後まで遊ぶと、<br>3人のライブが ひらくよ。':'Finish BLUE, YELLOW and PURPLE<br>to open the 3-COIN LIVE.';const c=left()[0],a=mk('a',ja?c[2]+'のコインを 遊ぶ':`PLAY ${c[4]}`,'bt');a.id='nx';a.href=B+c[1]+q;$('#go').before(a)}
/* 最後まで遊んだら記録して、次に遊ぶものへ案内する */
let l=$('#bl');if(!l){l=mk('a','');l.id='bl';$('#re').append(l)}
const face=()=>'<s>'+C.map(c=>`<img src="${B}assets/c_${c[0]}.webp" alt=""${D[c[0]]||D.key?' class="y"':''}>`).join('')+'</s>';
const guide=nw=>{const r=left();l.className='';if(me==='live'){l.textContent=ja?'コインを えらびなおす':'Pick a coin again ▶';l.href=B+q;return}
 if(open()){l.className='cd lvb'+(nw?' nw':'');l.innerHTML=face()+`<span>${ja?'3人のライブ':'3-COIN LIVE'} ▶<small>${ja?'ひらいた！':'It’s open!'}</small></span>`;l.href=B+'live/'+q;return}
 const i=C.findIndex(c=>c[0]===me),c=[1,2].map(k=>C[(i+k)%3]).find(c=>!D[c[0]])||r[0];l.className='cd';l.innerHTML=face()+`<span>${ja?c[2]+'のコインも 遊ぶ':`Play ${c[4]} too`} ▶<small>${ja?`3人のライブまで あと${r.length}枚`:`${r.length} more for the 3-COIN LIVE`}</small></span>`;l.href=B+c[1]+q};guide();
/* 三つそろった瞬間：星のあとに、札が飛び出して、鐘と紙ふぶき（音と粒は、それぞれのゲームの物を借りる） */
const fan=()=>setTimeout(()=>{try{const n=T(),r=l.getBoundingClientRect();hiss(n,.8,300,9000,.25);[2,4,6,8].forEach((z,i)=>bell(NOTE[z],n+.08+i*.08,.2,1.2));C.forEach((c,i)=>boom(r.left+r.width*(i+.5)/3,r.top-20,30,[c[6],'#fff'],420))}catch(e){}},1250);
const re=$('#re');new MutationObserver(()=>{if(!re.classList.contains('on')||me==='live')return;const was=open();if(!D[me]){D={...rd(),...D,[me]:1};save()}const nw=!was&&open();guide(nw);if(nw)fan()}).observe(re,{attributes:true,attributeFilter:['class']});
addEventListener('pageshow',e=>{if(e.persisted)location.reload()})})();
