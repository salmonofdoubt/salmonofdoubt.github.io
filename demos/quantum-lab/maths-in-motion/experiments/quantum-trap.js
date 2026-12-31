// Diagnostics and visualisation for the two-dimensional harmonic well.
// All quantum measurements are moments of the numerically evolved state.
// The classical path is independently analytic, with the same initial moments.
import {makeKit,C,TAU,clamp,seq,fmt} from './cinema-kit.js?v=0.2.1';

export function trapMoments({a,b,V,fft2,mr,mi,NX,NY,LX,LY,t}){
 const dx=LX/NX,dy=LY/NY,dA=dx*dy,N=NX*NY;
 let norm=0,x=0,y=0,x2=0,y2=0,potential=0,peak=0;
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){
  const k=i+j*NX,X=i*dx-LX/2,Y=j*dy-LY/2,rho=a[k]*a[k]+b[k]*b[k],weight=rho*dA;
  norm+=weight;x+=X*weight;y+=Y*weight;x2+=X*X*weight;y2+=Y*Y*weight;potential+=V[k]*weight;peak=Math.max(peak,rho);
 }
 x/=norm;y/=norm;x2/=norm;y2/=norm;potential/=norm;
 // FFT normalization cancels in the ratios. Momentum is wave number in ℏ=1 units.
 mr.set(a);mi.set(b);fft2(mr,mi,false);
 let spec=0,px=0,py=0,px2=0,py2=0;
 for(let j=0;j<NY;j++){
  const ky=TAU*(j<NY/2?j:j-NY)/LY;
  for(let i=0;i<NX;i++){
   const k=i+j*NX,kx=TAU*(i<NX/2?i:i-NX)/LX,w=mr[k]*mr[k]+mi[k]*mi[k];
   spec+=w;px+=kx*w;py+=ky*w;px2+=kx*kx*w;py2+=ky*ky*w;
  }
 }
 px/=spec;py/=spec;px2/=spec;py2/=spec;
 const sx=Math.sqrt(Math.max(0,x2-x*x)),sy=Math.sqrt(Math.max(0,y2-y*y)),spx=Math.sqrt(Math.max(0,px2-px*px)),spy=Math.sqrt(Math.max(0,py2-py*py));
 const kinetic=.5*(px2+py2);
 return {t,norm,x,y,px,py,sx,sy,spx,spy,ux:sx*spx,uy:sy*spy,kinetic,potential,total:kinetic+potential,peak};
}
export function classicalAt(initial,omega,t){
 const wy=Math.sqrt(1.6)*omega;
 return {x:initial.x*Math.cos(omega*t)+initial.px/omega*Math.sin(omega*t),
 y:initial.y*Math.cos(wy*t)+initial.py/wy*Math.sin(wy*t),
 px:-initial.x*omega*Math.sin(omega*t)+initial.px*Math.cos(omega*t),
 py:-initial.y*wy*Math.sin(wy*t)+initial.py*Math.cos(wy*t)};
}
export function createTrapDiagnostics(context){
 let history=[],initial=null,latest=null,omega=1.05;
 function sample(force=false){
  const t=context.time(),last=history.at(-1);
  if(latest&&Math.abs(t-latest.t)<1e-10)return latest;
  const d=trapMoments({...context,t});
  if(!initial)initial=d;
  const classical=classicalAt(initial,omega,t);
  const result={...d,classical,separation:Math.hypot(d.x-classical.x,d.y-classical.y),energyDrift:100*(d.total-initial.total)/Math.max(1e-12,initial.total),initialEnergy:initial.total,initialPeak:initial.peak};
  latest=result;if(force||!last||t-last.t>=.095){history.push(result);if(history.length>650)history.shift();}return result;
 }
 return {reset(w){history=[];initial=null;latest=null;omega=w;return sample(true);},sample,read(){return latest;},history(){return latest!==history.at(-1)?[...history,latest]:history;},initial(){return initial;}};
}
function densityAt(a,b,NX,NY,LX,LY,x,y){
 const ix=clamp((x+LX/2)*NX/LX,0,NX-1.00001),iy=clamp((y+LY/2)*NY/LY,0,NY-1.00001),i=Math.floor(ix),j=Math.floor(iy),p=ix-i,q=iy-j;
 const d=(i,j)=>a[i+j*NX]**2+b[i+j*NX]**2;
 return (1-p)*(1-q)*d(i,j)+p*(1-q)*d(i+1,j)+(1-p)*q*d(i,j+1)+p*q*d(i+1,j+1);
}
function densityColour(rho,peak,depth){
 // Fixed monotonic transfer function, independent of the current peak.
 const q=1-Math.exp(-3.2*rho/Math.max(1e-12,peak));
 const base=[19+depth*9,34+depth*12,49+depth*14],bright=[113,251,222];
 return 'rgb('+base.map((v,i)=>Math.round(v*(1-q)+bright[i]*q)).join(',')+')';
}
export function drawQuantumTrap({canvas,a,b,NX,NY,LX,LY,omega,diagnostics,history,uncertainty=false}){
 if(!diagnostics)return;
 const ctx=canvas.getContext('2d');ctx.save();
 try{
 const k=makeKit(ctx,canvas.width,canvas.height),m=k.main,s=k.side,d=diagnostics;
 k.panel(m,'Quantum probability in a potential well','Bowl height = V(x,y) · colour = probability density (fixed scale)');
 // Elliptical iso-potential rim, zoomed around the central domain, rather than a misleading rectangular crop.
 const ar=k.area(m,59,48,18,18),R=6.7,RY=R/Math.sqrt(1.6),theta=.62,co=Math.cos(theta),si=Math.sin(theta);
 const rz=R*R*omega*omega/2,sc=Math.min(ar.w/15.5,ar.h/12.3),Y0=ar.y+ar.h*.70,X0=ar.x+ar.w/2;
 const v=(x,y)=>.5*omega*omega*(x*x+1.6*y*y);
 const proj=(x,y,V)=>{const u=x*co-y*si,w=x*si+y*co;return [X0+u*sc,Y0+w*sc*.50-(V/rz)*5.05*sc,w]};
 const P=(x,y)=>proj(x,y,v(x,y));
 // Floor grid and labelled coordinate axes; vertical scale is explicitly represented in energy units.
 k.inClip(ar,()=>{
  for(let i=-6;i<=6;i+=2){k.line(proj(i,-RY,0).slice(0,2),proj(i,RY,0).slice(0,2),'#344c5b88',.8);k.line(proj(-R,i*.75,0).slice(0,2),proj(R,i*.75,0).slice(0,2),'#344c5b88',.8);}
  const xEnd=proj(R,0,0),yEnd=proj(0,RY,0),origin=proj(0,0,0);
  k.arrow(origin.slice(0,2),xEnd.slice(0,2),C.muted,1);k.arrow(origin.slice(0,2),yEnd.slice(0,2),C.muted,1);
  k.text('x',xEnd[0]+7,xEnd[1],{size:12,color:C.muted});k.text('y',yEnd[0]-7,yEnd[1]+11,{size:12,color:C.muted});
  // Painter-sort patches of the actual potential. Display density from bilinear interpolation of the numerical grid.
  const nr=28,na=80,faces=[];
  for(let ir=0;ir<nr;ir++)for(let ia=0;ia<na;ia++){
   const r0=R*ir/nr,r1=R*(ir+1)/nr,t0=TAU*ia/na,t1=TAU*(ia+1)/na,point=(r,t)=>[r*Math.cos(t),r*Math.sin(t)/Math.sqrt(1.6)];
   const q=[point(r0,t0),point(r1,t0),point(r1,t1),point(r0,t1)],mid=point((r0+r1)/2,(t0+t1)/2),pts=q.map(x=>P(...x));
   const rho=densityAt(a,b,NX,NY,LX,LY,...mid);
   faces.push({pts:pts.map(p=>p.slice(0,2)),depth:pts.reduce((a,p)=>a+p[2],0)/4,rho,rad:ir/nr});
  }
  faces.sort((a,b)=>a.depth-b.depth);
  // Translucent potential mesh, with a bright density field on its surface.
  for(const f of faces){
    const ratio=f.rho/d.initialPeak;
    ctx.globalAlpha=.54+.46*(1-Math.exp(-4*ratio));
    k.polygon(f.pts,densityColour(f.rho,d.initialPeak,f.rad),null);
    ctx.globalAlpha=1;
  }
  for(const r of [.25,.5,.75,1])k.path(seq(121,t=>P(R*r*Math.cos(t*TAU),RY*r*Math.sin(t*TAU)).slice(0,2)),r===1?'#e7c182aa':'#a6c4ca50',r===1?1.5:.85);
  for(let i=0;i<16;i++){const th=TAU*i/16;k.path(seq(40,r=>P(R*r*Math.cos(th),RY*r*Math.sin(th)).slice(0,2)),'#9bb2bf4d',.8);}
  const timeWindow=TAU/omega*1.25,trail=history.filter(q=>q.t>=d.t-timeWindow);
  k.path(trail.map(q=>P(q.classical.x,q.classical.y).slice(0,2)),C.gold,3.8,[5,4]);
  k.path(trail.map(q=>P(q.x,q.y).slice(0,2)),C.cyan,1.8);
  // A 1σ ellipse in position space is projected onto the potential surface.
  k.path(seq(101,t=>P(d.x+d.sx*Math.cos(t*TAU),d.y+d.sy*Math.sin(t*TAU)).slice(0,2)),C.cyan,1.4,[3,3]);
  const q=P(d.x,d.y),cl=P(d.classical.x,d.classical.y),floor=proj(d.x,d.y,0);
  k.line(floor.slice(0,2),q.slice(0,2),'#b2f6e8aa',1,[3,3]);k.circle(floor.slice(0,2),3,C.cyan);
  k.circle(cl.slice(0,2),8,null,C.gold,2.1);k.glow(q.slice(0,2),13,C.cyan);k.circle(q.slice(0,2),3.7,C.ink);
  const axis=proj(-R*.75,-RY*.75,0),axisTop=proj(-R*.75,-RY*.75,rz);
  k.arrow(axis.slice(0,2),axisTop.slice(0,2),C.muted,1.1);k.text('V',axisTop[0]+5,axisTop[1]+2,{size:12,color:C.muted});
 });
 k.text('Rim V = '+fmt(rz,1),ar.x+4,m.y+m.h-35,{size:11,color:C.muted});k.text('1σ ellipse',ar.x+ar.w-3,m.y+m.h-35,{size:11,color:C.cyan,align:'right'});
 k.legend([[C.cyan,'Quantum mean'],[C.gold,'Classical centre']],m,m.y+m.h-16);
 const tw=Math.max(8,2*TAU/omega),xmax=Math.max(tw,d.t),xmin=Math.max(0,xmax-tw),data=history.filter(q=>q.t>=xmin);
 if(uncertainty){
  const high=Math.max(.5,...data.map(q=>Math.max(q.ux,q.uy))),low=Math.min(.5,...data.map(q=>Math.min(q.ux,q.uy))),pad=Math.max(.0005,(high-low)*.12);
  k.chart(s,{title:'Uncertainty products',sub:'Δx Δpₓ and Δy Δpᵧ · ℏ = 1',x:[xmin,xmax],y:[low-pad,high+pad],ydigits:high-low<.01?4:3,series:[{pts:data.map(q=>[q.t,q.ux]),color:C.cyan},{pts:data.map(q=>[q.t,q.uy]),color:C.gold},{pts:[[xmin,.5],[xmax,.5]],color:C.ink,dash:[4,4]}],cursor:d.t,markers:[{x:d.t,y:d.ux,color:C.cyan},{x:d.t,y:d.uy,color:C.gold}],xlabel:'Model time'});
  k.legend([[C.cyan,'x product'],[C.gold,'y product'],[C.ink,'Bound ½']],s,s.y+48);
 }else{
  const ymax=Math.max(d.initialEnergy,d.total,...history.map(q=>q.total))*1.12;
  k.chart(s,{title:'Energy conservation',sub:'Kinetic + potential = total · dimensionless',x:[xmin,xmax],y:[0,ymax],series:[{pts:data.map(q=>[q.t,q.kinetic]),color:C.cyan},{pts:data.map(q=>[q.t,q.potential]),color:C.gold},{pts:data.map(q=>[q.t,q.total]),color:C.ink}],cursor:d.t,markers:[{x:d.t,y:d.kinetic,color:C.cyan},{x:d.t,y:d.potential,color:C.gold},{x:d.t,y:d.total,color:C.ink}],xlabel:'Model time'});
  k.legend([[C.cyan,'Kinetic'],[C.gold,'Potential'],[C.ink,'Total']],s,s.y+48);
 }
 }finally{ctx.restore();}
}
