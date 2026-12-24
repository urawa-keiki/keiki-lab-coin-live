/* 最初の画面で、遊ぶコインを選ぶ（青・黄・紫で共通） */
(()=>{const ja=(new URLSearchParams(location.search).get('lang')||navigator.language||'ja').startsWith('ja'),B=new URL('.',document.currentScript.src).href,me=document.currentScript.dataset.me,q=location.search;
const C=[['blue','','青','ドラム','BLUE','Drums','#39b8ff'],['yellow','yellow/','黄','ギター','YELLOW','Guitar','#ffd23a'],['purple','purple/','紫','歌','PURPLE','Vocals','#c07bff']];
const st=document.createElement('style');st.textContent=`#pk{display:flex;gap:clamp(8px,3.5vw,18px);margin-top:14px;justify-content:center}
#pk>*{width:88px;padding:6px 0 7px;border-radius:18px;border:2px solid #ffffff2e;background:#0a1430b8;color:#fff;text-decoration:none;font-size:15px;font-weight:900;line-height:1.25;touch-action:manipulation}
#pk img{display:block;width:62px;height:62px;margin:0 auto 4px;pointer-events:none}#pk small{display:block;font-size:12px;font-weight:700;color:#cfe0f5}
#pk .me{border-color:var(--k);background:#12224cd9;box-shadow:0 0 20px var(--k)}#pk .me img{animation:pk 1.1s ease-in-out infinite}
#pk .no img{filter:grayscale(1) brightness(.5)}#pk .no{color:#a9b6ca}#pk .no small{color:#a9b6ca}#pk a:active{transform:scale(.95)}
@keyframes pk{50%{transform:translateY(-4px)}}@media(prefers-reduced-motion:reduce){#pk .me img{animation:none}}
#ti .bt{margin-top:16px}#ti{padding-bottom:calc(5vh + env(safe-area-inset-bottom))!important;background:linear-gradient(#060a1400 42%,#060a14e6 72%)!important}
#bl{margin-top:12px;padding:8px 14px;color:#8fdcff;font-size:15px;font-weight:700;text-underline-offset:3px}
@media(max-height:520px){#ti p{display:none}#pk{margin-top:8px}#pk img{width:46px;height:46px}}`;document.head.append(st);
const $=s=>document.querySelector(s),n=document.createElement('div');n.id='pk';n.setAttribute('role','group');n.setAttribute('aria-label',ja?'コインを えらぶ':'Pick a coin');
for(const[id,to,j,js,e,es,k]of C){const on=id===me,x=document.createElement(!on&&to!==null?'a':'div');x.className=on?'me':to===null?'no':'';x.style.setProperty('--k',k);if(x.tagName==='A')x.href=B+to+q;if(on)x.setAttribute('aria-current','true');x.innerHTML=`<img src="${B}assets/c_${id}.webp" alt="">${ja?j:e}<small>${ja?js:es}</small>`;n.append(x)}
$('#go').before(n);$('#ti p').innerHTML=ja?'コインを えらんで、動画の中へ飛びこもう。<br>音を出すと、もっと楽しいよ。':'Pick a coin and jump into the video.<br>Better with sound on.';
/* 結果の画面では、次のコインへ案内する（青→黄→紫→青） */
let N=C[(C.findIndex(c=>c[0]===me)+1)%3],l=$('#bl');if(N[1]===null)N=C[0];if(!l){l=document.createElement('a');l.id='bl';$('#re').append(l)}l.textContent=ja?N[2]+'のコイン編も 遊ぶ':`Play the ${N[4]} coin too ▶`;l.href=B+N[1]+q})();
