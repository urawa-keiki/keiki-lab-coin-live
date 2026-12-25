'use strict';
/* 動画の光そのものを反応させる層。映像をGPUに渡し、にじむ光・衝撃波・色ずれ・放射の光を、操作に合わせてかける */
const FX=(()=>{const el=document.getElementById('gl');let g=null,pr,U={},tex,bm=null,ok=false,q=1.5;
const u={punch:0,cx:.5,cy:.5,chroma:0,glow:.35,rays:0,rx:.5,ry:.5,red:0,glitch:0,dark:0,edge:0,ec:[.2,.8,1],sat:1,exp:0};const sw=[];
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;uniform sampler2D t;uniform vec2 R;uniform vec4 B;uniform float D,T,punch,chroma,glow,rays,red,glitch,dark,edge,sat,expo;uniform vec2 zc,rc;uniform vec3 ec;uniform vec4 S[4];
float h(float n){return fract(sin(n*91.7)*43758.5);}
vec3 tx(vec2 u){vec2 m=1.-abs(1.-mod(u,2.));return texture2D(t,m).rgb;}
vec3 br(vec3 c){float l=max(c.r,max(c.g,c.b));return c*smoothstep(.55,1.,l);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D;
 for(int i=0;i<4;i++){if(S[i].w==0.)continue;vec2 d=p-S[i].xy;float l=length(d),b=exp(-pow((l-S[i].z)/26.,2.));p-=d/max(l,1.)*b*S[i].w;}
 vec2 u=(p-B.xy)/B.zw;u=(u-zc)/(1.+punch)+zc;
 if(glitch>0.){float r=floor(u.y*38.);float k=step(.62,h(r+floor(T*22.)));u.x+=(h(r*1.7+floor(T*31.))-.5)*.16*glitch*k;}
 vec2 o=max(abs(u-.5)-.5,0.);float out_=max(o.x,o.y);vec2 ca=(u-.5)*chroma+vec2(red*.008,0.);
 vec3 c;if(out_>0.){float s=.006+out_*.10;c=(tx(u+vec2(s,0.))+tx(u-vec2(s,0.))+tx(u+vec2(0.,s))+tx(u-vec2(0.,s))+tx(u+vec2(s,s)*.7)+tx(u-vec2(s,s)*.7))/6.;c*=mix(.62,.18,smoothstep(0.,.3,out_));}
 else c=vec3(tx(u+ca).r,tx(u).g,tx(u-ca).b);
 vec3 b=vec3(0.);float a=h(dot(gl_FragCoord.xy,vec2(.013,.071)))*.8;vec2 as=vec2(1.,B.z/B.w);
 for(int i=0;i<10;i++){float k=float(i),A=k*2.39996+a,r=.010+.0085*k;b+=br(tx(u+vec2(cos(A),sin(A))*r*as))*(1.-k*.07);}
 vec3 ad=b*.16*glow;
 if(rays>.01){vec2 d=(rc-u);vec3 y=vec3(0.);for(int i=1;i<9;i++){float k=float(i)/9.;y+=br(tx(u+d*(k+a*.06)*.55))*(1.-k);}ad+=y*.22*rays;}
 ad=ad/(1.+ad*.9);c+=ad*(1.-clamp(c,0.,1.)*.82);
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=mix(c,vec3(l*1.5+.05,l*.22,l*.26),red);
 vec2 e=p/(R/D);float v=pow(abs(e.x-.5)*2.,4.)+pow(abs(e.y-.5)*2.,6.);c+=ec*edge*v*(1.-clamp(c,0.,1.)*.7);
 c=mix(c,c*(1.+expo)/(1.+max(expo,0.)*c),step(0.,expo));if(expo<0.)c*=1.+expo;c*=1.-dark;gl_FragColor=vec4(c,1.);}`;
/* 使い終わった絵は、次のコマに使い回す */
const pool=[];let gen=0;const mkT=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,k,v);return t};
function mk(src){if(!ok)return null;const t=pool.pop()||mkT(),n=gen;g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);bm=null;return{t,close(){if(n===gen)pool.push(t)}}}
function read(im){if(!ok||!im||!im.t)return null;const f=g.createFramebuffer(),d=new Uint8Array(576*1024*4);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,im.t,0);if(g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE)g.readPixels(0,0,576,1024,g.RGBA,g.UNSIGNED_BYTE,d);g.bindFramebuffer(g.FRAMEBUFFER,null);g.deleteFramebuffer(f);return d}
function init(){try{g=el.getContext('webgl',{alpha:false,antialias:false,powerPreference:'default'});if(!g)return;const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x};pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,VS));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error('link');g.useProgram(pr);
 const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
 tex=mkT();pool.length=0;gen++;
 for(const n of['R','B','D','T','punch','chroma','glow','rays','red','glitch','dark','edge','sat','expo','zc','rc','ec'])U[n]=g.getUniformLocation(pr,n);U.S=g.getUniformLocation(pr,'S[0]');ok=true;bm=null}catch(e){console.error(e);ok=false;FX.err=String(e)}}
el.addEventListener('webglcontextlost',e=>{e.preventDefault();ok=false;gen++;API.lost&&API.lost()});el.addEventListener('webglcontextrestored',init);init();
let W=1,H=1,dp=1;const size=(w,h)=>{W=w;H=h;dp=Math.min(devicePixelRatio||1,q);el.width=Math.round(w*dp);el.height=Math.round(h*dp)};
const API={u,mk,read,lost:null,get ok(){return ok},get q(){return q},size,lower(){if(q>.8){q=q>1?1:.75;size(W,H);return true}return false},
 wave(x,y,s=26,v=900){sw.push({x,y,r:0,s,v,s0:s});if(sw.length>4)sw.shift()},clear(){sw.length=0},
 step(dt){for(let i=sw.length-1;i>=0;i--){const w=sw[i];w.r+=w.v*dt;w.s=w.s0*Math.exp(-w.r/300);if(w.s<.5)sw.splice(i,1)}},
 draw(im,box,t){if(!ok||!im)return false;g.viewport(0,0,el.width,el.height);if(im.t){g.bindTexture(g.TEXTURE_2D,im.t);bm=null}else if(im!==bm){g.bindTexture(g.TEXTURE_2D,tex);try{g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im);bm=im}catch(e){return true}}
  g.uniform2f(U.R,el.width,el.height);g.uniform4f(U.B,box[0],box[1],box[2],box[3]);g.uniform1f(U.D,dp);g.uniform1f(U.T,t%100);for(const k of['punch','chroma','glow','rays','red','glitch','dark','edge','sat'])g.uniform1f(U[k],u[k]);g.uniform1f(U.expo,u.exp);g.uniform2f(U.zc,u.cx,u.cy);g.uniform2f(U.rc,u.rx,u.ry);g.uniform3f(U.ec,...u.ec);
  const a=new Float32Array(16);sw.forEach((w,i)=>a.set([w.x,w.y,w.r,w.s],i*4));g.uniform4fv(U.S,a);g.drawArrays(g.TRIANGLES,0,3);return true}};return API})();
