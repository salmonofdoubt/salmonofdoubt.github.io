import {createTrapDiagnostics,drawQuantumTrap} from './quantum-trap.js?v=0.2.1';
export function createQuantum(id,{canvas:cv,status}) {
const ctx=cv.getContext('2d'),off=document.createElement('canvas'),oc=off.getContext('2d');
const NX=256,NY=128,N=NX*NY,LX=24,LY=12,dx=LX/NX,dy=LY/NY,dt=.024,TAU=2*Math.PI;
    const a=new Float64Array(N),b=new Float64Array(N),V=new Float64Array(N),pr=new Float64Array(N),pi=new Float64Array(N),kr=new Float64Array(N),ki=new Float64Array(N),mask=new Float64Array(N),mr=new Float64Array(N),mi=new Float64Array(N);
    let w=1,h=1,dpr=1,scene=id,view=id==='trap'?'well':'surface',param=2.4,t=0,steps=0,camera=0,initialMax=.35,started=false,stageCursor=0,inK=false,lastOp=-1;
    const clamp=(v,l,u)=>Math.max(l,Math.min(u,v));
    const configs={
      slit:{title:'Interference · a wave meets two openings',label:'Slit separation',min:1.1,max:4.2,step:.1,value:2.4,unit:' ℓ',note:'A Gaussian wavepacket propagates through a finite potential barrier with two openings. Phase view uses hue for complex phase; probability view uses intensity derived from |ψ|. Right-side mass is integrated probability, not a detector count.'},
      tunnel:{title:'Tunnelling · across a forbidden region',label:'Barrier height V₀',min:10,max:75,step:1,value:35,unit:' E units',note:'A finite-width potential barrier reflects and transmits a real evolving wavepacket. Mean incident kinetic energy is approximately 24.5 in the chosen dimensionless units. Edge absorption prevents periodic wraparound.'},
      trap:{title:'Quantum dynamics · the harmonic oscillator',label:'Trap frequency ω',min:.5,max:2,step:.05,value:1.05,unit:'',note:'A displaced Gaussian evolves in an anisotropic harmonic potential. Bowl height is potential energy; colour shows the evolving probability density on a scale fixed to the initial peak at reset. Compare its mean position with the classical oscillator started at the same mean position and momentum. The ellipse shows one standard deviation along each spatial axis, not a probability boundary. Energy and uncertainty are computed from the numerical wavefunction in units ℏ = m = 1. The bowl shows the central region of a finite periodic grid. The initial Gaussian is not generally an exact coherent state.'}
    };
    off.width=NX;off.height=NY;
    function plan(n){const bits=Math.round(Math.log2(n)),rev=new Uint16Array(n),re=new Float64Array(n/2),im=new Float64Array(n/2);for(let i=0;i<n;i++){let x=i,r=0;for(let j=0;j<bits;j++){r=(r<<1)|(x&1);x>>=1}rev[i]=r}for(let i=0;i<n/2;i++){let a=-TAU*i/n;re[i]=Math.cos(a);im[i]=Math.sin(a)}return {n,rev,re,im}}
    const px=plan(NX),py=plan(NY);
    function fftLine(re,im,p,start,stride,inverse){const n=p.n;for(let i=0;i<n;i++){const j=p.rev[i];if(j>i){const u=start+i*stride,v=start+j*stride;let x=re[u];re[u]=re[v];re[v]=x;x=im[u];im[u]=im[v];im[v]=x}}
      for(let len=2;len<=n;len*=2){const half=len/2,kStep=n/len;for(let i=0;i<n;i+=len)for(let k=0;k<half;k++){let u=start+(i+k)*stride,v=start+(i+k+half)*stride,rr=p.re[k*kStep],ii=p.im[k*kStep]*(inverse?-1:1),ar=re[v]*rr-im[v]*ii,ai=re[v]*ii+im[v]*rr;re[v]=re[u]-ar;im[v]=im[u]-ai;re[u]+=ar;im[u]+=ai}}
      if(inverse)for(let i=0;i<n;i++){const u=start+i*stride;re[u]/=n;im[u]/=n}}
    function fft2(re,im,inverse){for(let y=0;y<NY;y++)fftLine(re,im,px,y*NX,1,inverse);for(let x=0;x<NX;x++)fftLine(re,im,py,x,NX,inverse)}
    for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=x+y*NX,kx=TAU*(x<NX/2?x:x-NX)/LX,ky=TAU*(y<NY/2?y:y-NY)/LY,z=-dt*(kx*kx+ky*ky)/2;kr[i]=Math.cos(z);ki[i]=Math.sin(z)}
    function potential(){for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=x+y*NX,X=x*dx-LX/2,Y=y*dy-LY/2;let v=0;if(scene==='slit'){if(Math.abs(X+1)<.22&&Math.abs(Y-param/2)>.42&&Math.abs(Y+param/2)>.42)v=95}else if(scene==='tunnel'){if(Math.abs(X+1)<.32)v=param}else{v=.5*param*param*(X*X+1.6*Y*Y)}V[i]=v;pr[i]=Math.cos(-v*dt/2);pi[i]=Math.sin(-v*dt/2);const edge=scene==='trap'?0:Math.pow(Math.max(0,(Math.abs(X)-10)/2),2)+Math.pow(Math.max(0,(Math.abs(Y)-5)/1),2);mask[i]=Math.exp(-dt*3.4*edge)}}
    function reset(warm=true){t=0;steps=0;camera=0;stageCursor=0;inK=false;lastOp=-1;potential();let norm=0,max=0;for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=x+y*NX,X=x*dx-LX/2,Y=y*dy-LY/2;let s=scene==='trap'?Math.exp(-((X+3.1)*(X+3.1)/2+Y*Y/1.3)):Math.exp(-((X+7.7)*(X+7.7)/(4*.64*.64)+Y*Y/(4*1.95*1.95))),phi=(scene==='trap'?1.1:7)*X+ (scene==='trap'?.9*Y:0);a[i]=s*Math.cos(phi);b[i]=s*Math.sin(phi);norm+=s*s*dx*dy}
      const z=1/Math.sqrt(norm);for(let i=0;i<N;i++){a[i]*=z;b[i]*=z;max=Math.max(max,Math.hypot(a[i],b[i]))}initialMax=max;started=true;if(trap)trap.reset(param);if(warm&&scene!=='trap')for(let j=0;j<20;j++)evolve();}
    function multiply(re,im,c,s){for(let i=0;i<N;i++){let x=re[i]*c[i]-im[i]*s[i];im[i]=re[i]*s[i]+im[i]*c[i];re[i]=x}}
    function operation(){lastOp=stageCursor;if(stageCursor===0)multiply(a,b,pr,pi);else if(stageCursor===1){fft2(a,b,false);inK=true}else if(stageCursor===2)multiply(a,b,kr,ki);else if(stageCursor===3){fft2(a,b,true);inK=false}else{multiply(a,b,pr,pi);for(let i=0;i<N;i++){a[i]*=mask[i];b[i]*=mask[i]}t+=dt;steps++}stageCursor=(stageCursor+1)%5}function evolve(){do{operation()}while(stageCursor!==0);lastOp=-1;if(trap)trap.sample()}
    function stats(){let norm=0,right=0,max=0,meanX=0;for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=x+y*NX,p=(a[i]*a[i]+b[i]*b[i])*dx*dy;norm+=p;meanX+=(x*dx-LX/2)*p;if(x*dx-LX/2>-0.6)right+=p;max=Math.max(max,Math.hypot(a[i],b[i]))}return {norm,right,max,meanX:meanX/norm}}
    function hsv(phase,lum){const h=phase/TAU+.5;let r=.5+.5*Math.cos(TAU*(h-.10)),g=.5+.5*Math.cos(TAU*(h-.46)),b=.5+.5*Math.cos(TAU*(h-.76));let white=Math.pow(lum,3)*.17;return [clamp(5+lum*(38+190*r)+white*255,0,255),clamp(9+lum*(35+180*g)+white*255,0,255),clamp(20+lum*(42+170*b)+white*255,0,255)]}
    const img=oc.createImageData(NX,NY);
    function glow(l){const k=Math.pow(l,.82);return [clamp(4+32*k+186*Math.pow(k,3),0,255),clamp(8+190*k+48*Math.pow(k,4),0,255),clamp(19+170*k+51*Math.pow(k,3),0,255)]}function renderField(momentum){
      let R=a,I=b,scale=initialMax;
      if(momentum){if(!inK){mr.set(a);mi.set(b);fft2(mr,mi,false);R=mr;I=mi;}let peak=0;for(let i=0;i<N;i++)peak=Math.max(peak,Math.hypot(R[i],I[i]));scale=peak||1}
      for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const j=x+y*NX,i=momentum?((x+NX/2)%NX)+((y+NY/2)%NY)*NX:j,amp=Math.hypot(R[i],I[i]),ph=Math.atan2(I[i],R[i]),l=clamp(Math.pow(amp/scale,.63),0,1),c=(view==='density'&&!momentum)?glow(l):hsv(ph,l),k=j*4;if(!momentum&&scene!=='trap'&&V[i]>0){c[0]=Math.max(c[0],110);c[1]=Math.max(c[1],84);c[2]=Math.max(c[2],49)}img.data[k]=c[0];img.data[k+1]=c[1];img.data[k+2]=c[2];img.data[k+3]=255}
      oc.putImageData(img,0,0);ctx.imageSmoothingEnabled=true;ctx.drawImage(off,0,0,w,h);
      if(!momentum){ctx.strokeStyle='rgba(113,200,224,.13)';ctx.lineWidth=.65;for(let k=1;k<12;k++){ctx.beginPath();ctx.moveTo(w*k/12,0);ctx.lineTo(w*k/12,h);ctx.stroke()}for(let k=1;k<6;k++){ctx.beginPath();ctx.moveTo(0,h*k/6);ctx.lineTo(w,h*k/6);ctx.stroke()}}
      if(!momentum&&scene!=='trap'){const detX=NX-42,px=w*detX/NX;let det=new Float64Array(NY),peak=0;for(let y=0;y<NY;y++){let i=detX+y*NX;det[y]=a[i]*a[i]+b[i]*b[i];peak=Math.max(peak,det[y])}ctx.strokeStyle='#cbeaff88';ctx.setLineDash([4,5]);ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px,h);ctx.stroke();ctx.setLineDash([]);if(peak>1e-8){ctx.strokeStyle='#b9ffec';ctx.lineWidth=1.6;ctx.beginPath();for(let y=0;y<NY;y++){const X=px+det[y]/peak*(w-px)*.84,Y=y/NY*h;if(y===0)ctx.moveTo(X,Y);else ctx.lineTo(X,Y)}ctx.stroke()}}
    }
    function surface(){ctx.fillStyle='#050a16';ctx.fillRect(0,0,w,h);const yaw=.29+.13*Math.sin(camera*.4),co=Math.cos(yaw),si=Math.sin(yaw),scale=Math.min(w/27,h/16),peak=scene==='trap'?Math.max(.02,initialMax):Math.max(.02,stats().max),project=(X,Y,Z)=>{let x=X*co-Y*si,y=X*si+Y*co;return [w*.5+x*scale,h*.57+y*scale*.49-Z*scale*1.38]};const P=(x,y)=>{const i=x+y*NX;let density=0;for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++){let k=((x+xx+NX)%NX)+((y+yy+NY)%NY)*NX;density+=a[k]*a[k]+b[k]*b[k]}const A=Math.sqrt(density/9),phase=Math.atan2(b[i],a[i]),pt=project(x*dx-LX/2,y*dy-LY/2,scene==='trap'?Math.min(6.5,1.8*A*A/(peak*peak)):Math.min(4.5,4.5*A*A/(peak*peak)));return [pt[0],pt[1],A,phase]};ctx.lineWidth=.65;
      for(let y=0;y<NY-3;y+=3){for(let x=0;x<NX-3;x+=3){const A=P(x,y),B=P(x+3,y),C=P(x+3,y+3),D=P(x,y+3),v=(A[2]+B[2]+C[2]+D[2])*.25,lum=clamp(Math.pow(v/peak,.82),.015,1),shade=clamp(.85+(B[2]-A[2]+D[2]-A[2])/peak*.8,.48,1.30),col=glow(lum).map((c,i)=>Math.min(255,c*shade+(i===2?18:0))); ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.lineTo(C[0],C[1]);ctx.lineTo(D[0],D[1]);ctx.closePath();ctx.fillStyle='rgba('+col.map(Math.round).join(',')+',.92)';ctx.fill();ctx.strokeStyle='rgba(122,195,220,'+(.035+lum*.21)+')';ctx.stroke()}}
      if(scene!=='trap'){let X=-1,segments=scene==='slit'?[[-6,-param/2-.42],[-param/2+.42,param/2-.42],[param/2+.42,6]]:[[-6,6]];ctx.strokeStyle='#ffcb8c';ctx.lineWidth=2;for(let [l,r] of segments){const p=project(X,l,.08),q=project(X,r,.08);ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();}}
    }
    
const trap=scene==='trap'?createTrapDiagnostics({a,b,V,fft2,mr,mi,NX,NY,LX,LY,time:()=>t}):null;
const c=configs[scene];param=c.value;reset();
const phases=['Potential half-step','Forward FFT','Kinetic propagation','Inverse FFT','Potential half-step'];
function draw(){
 if(!started||w<2||h<2)return;
 if(inK)renderField(true);
 else if(trap&&(view==='well'||view==='uncertainty')&&stageCursor===0)drawQuantumTrap({canvas:cv,a,b,NX,NY,LX,LY,omega:param,diagnostics:trap.read(),history:trap.history(),uncertainty:view==='uncertainty'});
 else if(view==='surface')surface();
 else renderField(view==='momentum');
 if(trap){
  const d=trap.read();
  status(stageCursor!==0?'Intermediate solver operation · '+(inK?'Fourier space':'position space')+' · last complete state at t = '+d.t.toFixed(3):'t = '+t.toFixed(3)+' · norm '+d.norm.toFixed(6)+' · ⟨x⟩ '+d.x.toFixed(3)+' · ⟨y⟩ '+d.y.toFixed(3));
 }else if(inK)status('t = '+t.toFixed(2)+' · solver in Fourier space');
 else{const s=stats();status('t = '+t.toFixed(2)+' · norm '+s.norm.toFixed(5)+' · P(right) '+(s.right*100).toFixed(2)+'%');}
}
const schrodinger='<span class="hi">iℏ ∂ψ/∂t</span> = <span class="alt">−ℏ²∇²ψ/2m</span> + <span class="violet">Vψ</span>';
const otherViews=[['surface','3D field'],['density','Amplitude'],['phase','Complex phase'],['momentum','Fourier space']];
return {
 meta:{...c,desc:c.note,digits:scene==='tunnel'?0:2,formula:p=>schrodinger+(trap?' <span class="violet">· V = ½ω²(x² + 1.6y²)</span> · ω = '+Number(p).toFixed(2):''),views:trap?[['well','Trap & energy'],['uncertainty','Trap & uncertainty'],['surface','3D density'],...otherViews.slice(1)]:otherViews,phases},
 ...(trap?{diagnostics:()=>({...trap.read(),intermediate:stageCursor!==0})}:{}),
 resize(W,H){w=W;h=H;},reset(){reset(false);},setParameter(v){param=v;reset(false);},setView(v){view=v;},step(){operation();if(trap&&stageCursor===0)trap.sample();draw();},phase(){return lastOp;},render(delta,advance){if(advance){camera+=delta;evolve();if(scene!=='trap'&&t>3.32)reset(false);}draw();}
};
}
