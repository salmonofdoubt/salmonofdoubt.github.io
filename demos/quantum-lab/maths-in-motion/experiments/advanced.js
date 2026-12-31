// Numerical experiments, independent of the UI.
export function createAdvanced(id,{canvas:cv,status}) {
const cx=cv.getContext('2d'),small=document.createElement('canvas'),sc=small.getContext('2d');
const TAU=2*Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let w=1,h=1,param,state=null,clock=0,frameN=0,dirty=true,seed=13;
const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
const T=(s,k='hi')=>'<span class="'+k+'">'+s+'</span>';
const C={
morph:{lab:'Life / nonlinear PDE',title:'Matter becomes pattern',param:'Feed rate F',value:.036,min:.022,max:.069,step:.001,digits:3,formula:p=>T('∂u/∂t = Dᵤ∇²u')+' − '+T('uv²','alt')+' + '+T(p.toFixed(3)+'(1−u)','violet')+' &nbsp; · &nbsp; '+T('∂v/∂t = Dᵥ∇²v')+' + uv² − (F+k)v',desc:'Gray–Scott reaction–diffusion, solved on a periodic 2D lattice. Colour and relief show the concentration field; this is a mathematical morphogenesis model, not biological tissue.'},
fluid:{lab:'Water and air / nonlinear PDE',title:'The anatomy of a vortex',param:'Forcing amplitude',value:1.25,min:.2,max:2.4,step:.05,digits:2,formula:p=>T('∂𝐮/∂t + (𝐮·∇)𝐮')+' = '+T('−∇p','alt')+' + ν∇²𝐮 + '+T('𝐟 × '+p.toFixed(2),'violet')+' &nbsp; ; &nbsp; ∇·𝐮 ≈ 0',desc:'A 2D periodic incompressible flow approximation using semi-Lagrangian advection, explicit viscosity and a pressure projection. Cyan and amber are injected passive dyes.'},
chaos:{lab:'Climate and chaos / nonlinear ODE',title:'The geometry of unpredictability',param:'Rayleigh parameter ρ',value:28,min:18,max:44,step:.5,digits:1,formula:p=>T('ẋ = 10(y−x)')+' &nbsp; '+T('ẏ = x('+p.toFixed(1)+'−z)−y','alt')+' &nbsp; '+T('ż = xy − 8z/3','violet'),desc:'Lorenz equations integrated numerically by fourth-order Runge–Kutta. The glowing curves are two distinct trajectories beginning almost at the same state.'},
julia:{lab:'Art / complex dynamics',title:'Infinity in a finite frame',param:'Radius of parameter c',value:.815,min:.60,max:.92,step:.004,digits:3,formula:()=>T('zₙ₊₁ = zₙ² + c')+' &nbsp; · &nbsp; '+T('c = reⁱᶿ','alt')+' &nbsp; · &nbsp; '+T('escape when |zₙ| > 2','violet'),desc:'A quadratic Julia set rendered directly by complex iteration. The moving complex parameter changes the boundary; colour combines smoothed escape iteration with an orbit-distance trap.'},
neural:{lab:'AI / optimisation and learning',title:'Watch a neural network learn',param:'Adam learning rate η',value:.015,min:.002,max:.035,step:.001,digits:3,formula:p=>T('L = −𝔼[y log ŷ +(1−y)log(1−ŷ)]')+' &nbsp; · &nbsp; '+T('𝐰 ← 𝐰 − '+p.toFixed(3)+' m̂ / (√v̂ + ε)','alt'),desc:'A small multilayer perceptron learns to classify two interleaved spirals by backpropagation and Adam. The coloured terrain is its computed probability, not a prerecorded transition.'}
};
function setSmall(a,b){if(small.width!==a||small.height!==b){small.width=a;small.height=b}return sc.createImageData(a,b)}
function fillImage(img){sc.putImageData(img,0,0);cx.imageSmoothingEnabled=true;cx.drawImage(small,0,0,w,h)}
function erase(){cx.fillStyle='#050914';cx.fillRect(0,0,w,h)}
function lattice(W,H){let N=W*H,L=new Int32Array(N),R=new Int32Array(N),U=new Int32Array(N),D=new Int32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let i=x+y*W;L[i]=(x+W-1)%W+y*W;R[i]=(x+1)%W+y*W;U[i]=x+((y+H-1)%H)*W;D[i]=x+((y+1)%H)*W}return {W,H,N,L,R,U,D,arr:()=>new Float32Array(N)}}
function morphInit(){const g=lattice(200,120),a=g.arr(),b=g.arr(),aa=g.arr(),bb=g.arr();a.fill(1);
 for(let s=0;s<28;s++){const x=Math.floor(rnd()*g.W),y=Math.floor(rnd()*g.H),r=2+Math.floor(rnd()*5);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(dx*dx+dy*dy<=r*r){const i=(x+dx+g.W)%g.W+((y+dy+g.H)%g.H)*g.W;a[i]=.46+.08*rnd();b[i]=.2+.08*rnd()}}
 const obj={...g,a,b,aa,bb,steps:0};for(let k=0;k<470;k++)morphStep(obj);return obj}
function morphStep(s){const {N,L,R,U,D,a,b,aa,bb}=s,F=param,K=.0605;for(let i=0;i<N;i++){const u=a[i],v=b[i],react=u*v*v,lu=a[L[i]]+a[R[i]]+a[U[i]]+a[D[i]]-4*u,lv=b[L[i]]+b[R[i]]+b[U[i]]+b[D[i]]-4*v;aa[i]=clamp(u+.18*lu-react+F*(1-u),0,1.3);bb[i]=clamp(v+.09*lv+react-(F+K)*v,0,1.3)}s.a=aa;s.aa=a;s.b=bb;s.bb=b;s.steps++}
function morphDraw(s,advance){if(advance)for(let k=0;k<9;k++)morphStep(s);const img=setSmall(s.W,s.H),d=img.data,b=s.b;let avg=0;for(let i=0;i<s.N;i++){let v=clamp(b[i]*3.35,0,1),shade=clamp(.65+(b[s.L[i]]-b[s.R[i]])*2.7+(b[s.U[i]]-b[s.D[i]])*2.2,.35,1.25),edge=Math.abs(b[s.L[i]]-b[s.R[i]])+Math.abs(b[s.U[i]]-b[s.D[i]]),j=i*4;
  const a=Math.pow(v,.72),gold=Math.pow(clamp((v-.52)*2.1,0,1),1.5);d[j]=clamp((8+38*a+170*gold)*shade+edge*80,0,255);d[j+1]=clamp((16+160*a+46*gold)*shade+edge*75,0,255);d[j+2]=clamp((29+136*a-66*gold)*shade+edge*75,0,255);d[j+3]=255;avg+=b[i]}
 fillImage(img);status('200 × 120 lattice  ·  step '+s.steps+'  ·  mean v '+(avg/s.N).toFixed(3))}
function fluidInit(){const g=lattice(146,92),s={...g,u:g.arr(),v:g.arr(),u0:g.arr(),v0:g.arr(),p:g.arr(),p1:g.arr(),div:g.arr(),a:g.arr(),b:g.arr(),a0:g.arr(),b0:g.arr(),steps:0};for(let i=0;i<165;i++)fluidStep(s);s.tracers=Array.from({length:1900},()=>({x:rnd()*g.W,y:rnd()*g.H}));return s}
function project(s){const {W,N,L,R,U,D,u,v,div}=s;let p=s.p,p1=s.p1;p.fill(0);for(let i=0;i<N;i++)div[i]=.5*(u[R[i]]-u[L[i]]+v[D[i]]-v[U[i]]);
 for(let k=0;k<15;k++){for(let i=0;i<N;i++)p1[i]=(p[L[i]]+p[R[i]]+p[U[i]]+p[D[i]]-div[i])*.25;let temp=p;p=p1;p1=temp}
 for(let i=0;i<N;i++){u[i]-=.5*(p[R[i]]-p[L[i]]);v[i]-=.5*(p[D[i]]-p[U[i]])}s.p=p;s.p1=p1}
function advect(s,out,a,u,v,dt,damp){const {W,H}=s;for(let y=0;y<H;y++)for(let x=0;x<W;x++){let i=x+y*W,xx=x-dt*u[i],yy=y-dt*v[i];xx=((xx%W)+W)%W;yy=((yy%H)+H)%H;const X=Math.floor(xx),Y=Math.floor(yy),fx=xx-X,fy=yy-Y,X1=(X+1)%W,Y1=(Y+1)%H;out[i]=damp*((1-fy)*((1-fx)*a[X+Y*W]+fx*a[X1+Y*W])+fy*((1-fx)*a[X+Y1*W]+fx*a[X1+Y1*W]))}}
function force(s,x,y,sign){const {W,H,u,v,a,b}=s;const r=11,ix=Math.round(x),iy=Math.round(y);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const rr=dx*dx+dy*dy;if(rr>r*r)continue;const i=(ix+dx+W)%W+((iy+dy+H)%H)*W,g=Math.exp(-rr/28),f=sign*param*.052*g;u[i]+= -dy*f;v[i]+=dx*f;const inj=Math.exp(-rr/11)*.085;if(sign>0)a[i]=Math.min(1.8,a[i]+inj);else b[i]=Math.min(1.8,b[i]+inj)}}
function fluidStep(s){const {W,H,N,L,R,U,D}=s,tt=s.steps*.045,nu=.012,dt=.7;
 force(s,W*(.32+.08*Math.sin(tt*.75)),H*(.36+.10*Math.cos(tt)),1);
 force(s,W*(.67+.09*Math.sin(tt*.9+1)),H*(.62+.12*Math.cos(tt*.8)),-1);
 force(s,W*.48,H*(.5+.19*Math.sin(tt*.7)),Math.sin(tt*.43)>0?1:-1);force(s,W*(.18+.08*Math.cos(tt*.6)),H*.72,-1);force(s,W*(.84+.06*Math.sin(tt*.65)),H*.3,1);
 for(let i=0;i<N;i++){s.u0[i]=s.u[i]+nu*(s.u[L[i]]+s.u[R[i]]+s.u[U[i]]+s.u[D[i]]-4*s.u[i]);s.v0[i]=s.v[i]+nu*(s.v[L[i]]+s.v[R[i]]+s.v[U[i]]+s.v[D[i]]-4*s.v[i])}
 [s.u,s.u0]=[s.u0,s.u];[s.v,s.v0]=[s.v0,s.v];project(s);
 advect(s,s.u0,s.u,s.u,s.v,dt,.997);advect(s,s.v0,s.v,s.u,s.v,dt,.997);[s.u,s.u0]=[s.u0,s.u];[s.v,s.v0]=[s.v0,s.v];project(s);
 advect(s,s.a0,s.a,s.u,s.v,dt,.997);advect(s,s.b0,s.b,s.u,s.v,dt,.997);[s.a,s.a0]=[s.a0,s.a];[s.b,s.b0]=[s.b0,s.b];s.steps++}
function fluidDraw(s,advance){if(advance)fluidStep(s);let img=setSmall(s.W,s.H),d=img.data,maxV=0;
 for(let i=0;i<s.N;i++){const a=1-Math.exp(-s.a[i]*2.4),b=1-Math.exp(-s.b[i]*2.5),curl=.5*(s.v[s.R[i]]-s.v[s.L[i]]-s.u[s.D[i]]+s.u[s.U[i]]),edge=Math.min(.5,Math.abs(curl)*.22),j=4*i;d[j]=Math.min(255,5+46*a+245*b+70*edge);d[j+1]=Math.min(255,10+225*a+137*b+70*edge);d[j+2]=Math.min(255,23+211*a+43*b+120*edge);d[j+3]=255;maxV=Math.max(maxV,Math.hypot(s.u[i],s.v[i]))}
 fillImage(img);cx.lineWidth=.72;cx.strokeStyle='rgba(195,242,241,.23)';cx.beginPath();for(const t of s.tracers){let i=Math.floor(t.x)+Math.floor(t.y)*s.W,u=s.u[i],v=s.v[i];if(advance){t.x=(t.x+u*.7+s.W)%s.W;t.y=(t.y+v*.7+s.H)%s.H}const x=t.x/s.W*w,y=t.y/s.H*h;cx.moveTo(x,y);cx.lineTo(x-u*w/s.W*1.7,y-v*h/s.H*1.7)}cx.stroke();status('146 × 92 flow grid  ·  step '+s.steps+'  ·  max |u| '+maxV.toFixed(2))}
function lder(x,y,z){return [10*(y-x),x*(param-z)-y,x*y-8*z/3]}
function rk(x,y,z,dt){const a=lder(x,y,z),b=lder(x+a[0]*dt/2,y+a[1]*dt/2,z+a[2]*dt/2),c=lder(x+b[0]*dt/2,y+b[1]*dt/2,z+b[2]*dt/2),d=lder(x+c[0]*dt,y+c[1]*dt,z+c[2]*dt);return [x+dt*(a[0]+2*b[0]+2*c[0]+d[0])/6,y+dt*(a[1]+2*b[1]+2*c[1]+d[1])/6,z+dt*(a[2]+2*b[2]+2*c[2]+d[2])/6]}
function chaosInit(){let a=[1,1,1],b=[1.001,1,1],A=[],B=[];for(let i=0;i<10000;i++){a=rk(...a,.008);b=rk(...b,.008);if(i>1300){A.push(a);B.push(b)}}return {A,B}}
function chaosDraw(s){erase();const ang=-.65+clock*.18,cs=Math.cos(ang),sn=Math.sin(ang),scale=Math.min(w/66,h/53),tilt=.20;
 const pr=a=>{let x=a[0]*cs-a[1]*sn,dep=a[0]*sn+a[1]*cs,y=(a[2]-25)*Math.cos(tilt)-dep*Math.sin(tilt),depth=(a[2]-25)*Math.sin(tilt)+dep*Math.cos(tilt),pers=1+depth*.006;return [w*.5+x*scale*pers,h*.52-y*scale*pers,depth]};
 for(let j=0;j<2;j++){const A=j?s.B:s.A,col=j?'255,175,97':'67,238,218',offset=Math.floor(clock*75)%Math.max(1,A.length-1),start=Math.max(0,offset-1600),end=Math.min(A.length,Math.max(1900,offset+1600));
 for(let k=start;k<end-1;k+=24){const a=pr(A[k]);cx.beginPath();cx.moveTo(a[0],a[1]);for(let l=k+1;l<Math.min(end,k+25);l++){const p=pr(A[l]);cx.lineTo(p[0],p[1])}const alpha=.16+.5*clamp((a[2]+25)/50,0,1);cx.strokeStyle='rgba('+col+','+alpha+')';cx.lineWidth=j?1.1:1.45;cx.stroke()}
 const k=(offset+1600)%A.length,head=pr(A[k]);cx.fillStyle=j?'#ffc980':'#81ffe7';cx.shadowBlur=15;cx.shadowColor=cx.fillStyle;cx.beginPath();cx.arc(head[0],head[1],3.7,0,TAU);cx.fill();cx.shadowBlur=0}
 const i=Math.floor(clock*75)%s.A.length,dist=Math.hypot(...s.A[i].map((x,j)=>x-s.B[i][j]));status('RK4  ·  Δt 0.008  ·  state separation '+dist.toFixed(3))}
function juliaInit(){return {phase:.37}}
function juliaDraw(s){const W=360,H=220,img=setSmall(W,H),d=img.data,phase=2.949+.055*Math.sin(s.phase+clock*.24),cr=param*Math.cos(phase),ci=param*Math.sin(phase),span=2.85-.40*Math.sin(clock*.13),ratio=w/h;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){let x=(i/W-.5)*span,y=(j/H-.5)*span/ratio,n=0,r2=0,trap=100;for(;n<100;n++){let xx=x*x-y*y+cr;y=2*x*y+ci;x=xx;r2=x*x+y*y;trap=Math.min(trap,Math.abs(r2-.31));if(r2>4)break}const k=(i+j*W)*4,m=n===100?100:n+1-Math.log(Math.log(Math.sqrt(r2)))/Math.LN2,glow=Math.exp(-22*trap),a=.13*m+.65*Math.log(1+15*trap),shade=(n===100?.12:.16+.62*(1-Math.exp(-m*.13)))+.47*glow,s1=.5+.5*Math.cos(a+.65),s2=.5+.5*Math.cos(a+2.62),s3=.5+.5*Math.cos(a+4.7);d[k]=Math.round(255*shade*Math.pow(s1,1.55));d[k+1]=Math.round(255*shade*Math.pow(s2,.8));d[k+2]=Math.round(255*shade*Math.pow(s3,.7));d[k+3]=255}
 fillImage(img);status('c = '+cr.toFixed(3)+(ci>=0?' + ':' − ')+Math.abs(ci).toFixed(3)+'i  ·  100 iterations')}
const H1=16,H2=16,NPT=160;
function neuralInit(){let data=[];for(let i=0;i<NPT;i++){let y=i%2,r=.12+.83*Math.floor(i/2)/(NPT/2-1),a=r*TAU*1.35+y*Math.PI+(rnd()-.5)*.24;data.push([r*Math.cos(a),r*Math.sin(a),y])}
 const rand=(n,v)=>Float64Array.from({length:n},()=> (rnd()*2-1)*v),A=rand(H1*2,.9),B=rand(H2*H1,.6),D=rand(H2,.65),s={data,A,B,D,a0:new Float64Array(H1),b0:new Float64Array(H2),d0:0,steps:0,loss:0,acc:0,img:null};s.opt=[s.A,s.B,s.D,s.a0,s.b0].map(v=>({m:new Float64Array(v.length),v:new Float64Array(v.length)}));s.md0=0;s.vd0=0;
 for(let i=0;i<70;i++)train(s);return s}
function forward(s,x,y,h1,h2){for(let i=0;i<H1;i++)h1[i]=Math.tanh(s.A[i*2]*x+s.A[i*2+1]*y+s.a0[i]);for(let j=0;j<H2;j++){let v=s.b0[j];for(let i=0;i<H1;i++)v+=s.B[j*H1+i]*h1[i];h2[j]=Math.tanh(v)}let z=s.d0;for(let j=0;j<H2;j++)z+=s.D[j]*h2[j];return 1/(1+Math.exp(-z))}
function train(s){const h1=new Float64Array(H1),h2=new Float64Array(H2),err2=new Float64Array(H2),err1=new Float64Array(H1);const gA=new Float64Array(H1*2),gB=new Float64Array(H2*H1),gD=new Float64Array(H2),ga=new Float64Array(H1),gb=new Float64Array(H2);let gd=0;
 for(let n=0;n<40;n++){const [x,y,target]=s.data[Math.floor(rnd()*s.data.length)],p=forward(s,x,y,h1,h2),e=p-target;gd+=e;for(let j=0;j<H2;j++){gD[j]+=e*h2[j];err2[j]=e*s.D[j]*(1-h2[j]*h2[j]);gb[j]+=err2[j];for(let i=0;i<H1;i++)gB[j*H1+i]+=err2[j]*h1[i]}for(let i=0;i<H1;i++){let z=0;for(let j=0;j<H2;j++)z+=err2[j]*s.B[j*H1+i];err1[i]=z*(1-h1[i]*h1[i]);ga[i]+=err1[i];gA[i*2]+=err1[i]*x;gA[i*2+1]+=err1[i]*y}}
 const eta=param,iter=s.steps+1,c1=1-Math.pow(.9,iter),c2=1-Math.pow(.999,iter);for(const [k,[v,g]] of [[s.A,gA],[s.B,gB],[s.D,gD],[s.a0,ga],[s.b0,gb]].entries()){const o=s.opt[k];for(let i=0;i<v.length;i++){let z=g[i]/40;o.m[i]=.9*o.m[i]+.1*z;o.v[i]=.999*o.v[i]+.001*z*z;v[i]-=eta*(o.m[i]/c1)/(Math.sqrt(o.v[i]/c2)+1e-8)}}const z=gd/40;s.md0=.9*s.md0+.1*z;s.vd0=.999*s.vd0+.001*z*z;s.d0-=eta*(s.md0/c1)/(Math.sqrt(s.vd0/c2)+1e-8);s.steps++}
function neuralDraw(s,advance){if(advance)for(let i=0;i<12;i++)train(s);if(!s.img||frameN%6===0||dirty){const W=122,H=88,img=setSmall(W,H),d=img.data,h1=new Float64Array(H1),h2=new Float64Array(H2);for(let j=0;j<H;j++)for(let i=0;i<W;i++){let p=forward(s,2.4*(i/W-.5),2.4*(.5-j/H),h1,h2),v=Math.abs(p-.5)*2,a=p>.5?0:1,b=1-a,k=(i+j*W)*4,cont=Math.abs(p-.5)<.018?1:0;d[k]=14+v*(a*15+b*203)+cont*62;d[k+1]=22+v*(a*151+b*68)+cont*65;d[k+2]=35+v*(a*165+b*30)+cont*67;d[k+3]=255}sc.putImageData(img,0,0);s.img=img;let ce=0,good=0;for(const [x,y,t] of s.data){let p=clamp(forward(s,x,y,h1,h2),1e-8,1-1e-8);ce-=t*Math.log(p)+(1-t)*Math.log(1-p);if((p>.5?1:0)===t)good++}s.loss=ce/s.data.length;s.acc=good/s.data.length}
 cx.drawImage(small,0,0,w,h);for(const [x,y,t] of s.data){const a=w*(.5+x/2.4),b=h*(.5-y/2.4);cx.beginPath();cx.arc(a,b,Math.max(2,w/235),0,TAU);cx.fillStyle=t?'#ffd18d':'#8cfff3';cx.fill();cx.strokeStyle='#07111a';cx.lineWidth=.85;cx.stroke()}
 status('2–16–16–1 MLP  ·  update '+s.steps+'  ·  BCE '+s.loss.toFixed(3)+'  ·  '+(s.acc*100).toFixed(1)+'% training accuracy')}
const init={morph:morphInit,fluid:fluidInit,chaos:chaosInit,julia:juliaInit,neural:neuralInit};
const draw={morph:morphDraw,fluid:fluidDraw,chaos:chaosDraw,julia:juliaDraw,neural:neuralDraw};

const c=C[id]; param=c.value;
function reset(){seed=13;clock=0;frameN=0;state=init[id]();dirty=true;}
reset();
return {meta:{...c,label:c.param},resize(W,H){w=W;h=H;dirty=true;},reset,
setParameter(v){param=v;dirty=true;if(id==='chaos')reset();},
render(dt,advance){if(advance){clock+=dt;frameN++;}if(w>2&&h>2&&(id!=='julia'||!advance||frameN%3===0)) {draw[id](state,advance);dirty=false;}}};
}
