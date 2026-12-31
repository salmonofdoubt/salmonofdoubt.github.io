export function createFoundation(id,{canvas,status}) {
const ctx=canvas.getContext('2d');
const TAU=Math.PI*2, cyan='#5eead4', gold='#ffcb6b', purple='#b7a0ff', ink='#dbe8f0', muted='#91aabb', bg='#071018';
    const terms=(s,c='')=>'<span class="term '+c+'">'+s+'</span>';
    const configs={
      water:{topic:'Water · Transport',title:'The travelling plume',label:'Diffusivity D',min:.015,max:.22,step:.005,value:.065,unit:'',formula:()=>terms('∂C/∂t')+' + '+terms('u ∂C/∂x','gold')+' = '+terms('D ∇²C','purple'),hint:'An idealised 2D Gaussian tracer pulse in a uniform current. Increase diffusivity to spread the plume; no site-specific predictions.'},
      air:{topic:'Air · Vector fields',title:'A street-canyon vortex',label:'Circulation strength',min:.1,max:2.5,step:.05,value:1.1,unit:'',formula:()=>terms('d𝐫/dt')+' = '+terms('𝐮(𝐫)','gold')+' ; '+terms('∇ · 𝐮 = 0','purple'),hint:'Tracers follow a simplified, divergence-free field with a pair of softened vortices. Not a CFD model of a real street.'},
      life:{topic:'Life · Phyllotaxis',title:'The geometry of growth',label:'Divergence angle',min:120,max:150,step:.1,value:137.5,unit:'°',formula:v=>terms('rₙ = c√n')+' ; '+terms('θₙ = n × '+v.toFixed(1)+'°','gold'),hint:'Watch points emerge along the Vogel spiral. Try 120°, 137.5° and 144°.'},
      ecology:{topic:'Ecology · Nonlinear systems',title:'Predator and prey',label:'Predation coefficient β',min:.15,max:.75,step:.01,value:.4,unit:'',formula:v=>terms('du/dt = αu − '+v.toFixed(2)+'uv')+' ; '+terms('dv/dt = δuv − γv','gold'),hint:'Dimensionless Lotka–Volterra populations integrated with RK4. A conceptual model, not an ecosystem forecast.'},
      art:{topic:'Art · Harmonic geometry',title:'Drawing with rotating circles',label:'Third harmonic amplitude',min:0,max:.8,step:.01,value:.43,unit:'',formula:v=>terms('z(t) = eⁱᵗ')+' + '+terms(v.toFixed(2)+'e⁻³ⁱᵗ','gold')+' + '+terms('0.18e⁷ⁱᵗ','purple'),hint:'Three complex Fourier components create an original parametric design. Their rotating vectors draw the curve.'},
      language:{topic:'Language · Attention',title:'How words attend',label:'Softmax temperature T',min:.25,max:3,step:.05,value:1,unit:'',formula:v=>terms('aᵢⱼ')+' = '+terms('exp(sᵢⱼ / '+v.toFixed(2)+')','gold')+' / '+terms('Σₖ exp(sᵢₖ / T)','purple'),hint:'An illustrative attention-score matrix, not output from a trained model. Temperature controls how concentrated the weights become.'},
      ai:{topic:'AI · Optimisation',title:'Learning on a loss landscape',label:'Learning rate η',min:.015,max:.42,step:.005,value:.12,unit:'',formula:v=>terms('𝐰ₖ₊₁ = 𝐰ₖ')+' − '+terms(v.toFixed(3)+' ∇L(𝐰ₖ)','gold'),hint:'A two-parameter synthetic loss function. Gradient descent actually computes each successive step.'},
      sound:{topic:'Sound · Fourier synthesis',title:'Building a waveform',label:'Harmonics',min:1,max:19,step:2,value:9,unit:'',formula:v=>terms('f(t) = 4/π')+' '+terms('Σₙ sin(nωt)/n','gold')+' ; n odd ≤ '+v.toFixed(0),hint:'Odd harmonics approximate a square wave. This preview visualises the signal without playing audio.'},
      math:{topic:'Pure maths · Complex analysis',title:'Euler’s rotating identity',label:'Angular speed ω',min:.25,max:3,step:.05,value:1,unit:'×',formula:()=>terms('eⁱᶿ','purple')+' = '+terms('cos θ')+' + i '+terms('sin θ','gold'),hint:'The complex exponential traces the unit circle. Its real and imaginary projections become cosine and sine.'}
    };
    
let p=configs[id].value,t=0,w=1,h=1,playing=false,particles=[],trail=[],cached=null,eco=[],lastStep=-1;
function text(s,x,y,col=muted,size=12,align='left'){ctx.fillStyle=col;ctx.font=size+'px ui-monospace,monospace';ctx.textAlign=align;ctx.fillText(s,x,y);}
    function line(x1,y1,x2,y2,col,width=1){ctx.strokeStyle=col;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
    function dot(x,y,r,col){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=col;ctx.fill();}
    function circle(x,y,r,col,width=1){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();}
    function grid(){ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);for(let x=0;x<w;x+=32)line(x,0,x,h,'#142733',.65);for(let y=0;y<h;y+=32)line(0,y,w,y,'#142733',.65);}
    function path(points,col,width=1){if(!points.length)return;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();}
    function reset(){t=0;lastStep=-1;trail=[];cached=null;particles=Array.from({length:500},(_,i)=>({x:(Math.sin(i*12.9898)*43758.5453%1+1)%1,y:(Math.sin(i*78.233)*43758.5453%1+1)%1}));eco=[];if(id!=='ecology')return;let u=2.1,v=.65;const f=(a,b)=>[1.1*a-p*a*b,.7*a*b-1.3*b],dt=.035;for(let i=0;i<1000;i++){eco.push([u,v]);const a=f(u,v),b=f(u+dt*a[0]/2,v+dt*a[1]/2),c=f(u+dt*b[0]/2,v+dt*b[1]/2),d=f(u+dt*c[0],v+dt*c[1]);u+=dt*(a[0]+2*b[0]+2*c[0]+d[0])/6;v+=dt*(a[1]+2*b[1]+2*c[1]+d[1])/6;} }
    function water(){
      grid();const tau=(t%9), W=w-40,H=h-52,cx=20+W*(.14+.078*tau),cy=h*.49,sig=Math.sqrt(.0033+2*p*.025*tau),sx=sig*W,sy=sig*H*1.35;
      ctx.save();ctx.translate(cx,cy);ctx.scale(sx,sy);
      const g=ctx.createRadialGradient(0,0,0,0,0,3.8);const peak=.0033/(sig*sig),alpha=.35+.65*Math.sqrt(peak);g.addColorStop(0,'rgba(255,232,146,'+(.96*alpha)+')');g.addColorStop(.24,'rgba(94,234,212,'+(.73*alpha)+')');g.addColorStop(.55,'rgba(38,162,183,'+(.36*alpha)+')');g.addColorStop(1,'rgba(22,70,113,0)');
      ctx.fillStyle=g;ctx.fillRect(-3.8,-3.8,7.6,7.6);ctx.restore();
      for(let k=1;k<=4;k++){ctx.beginPath();ctx.ellipse(cx,cy,sx*k*.72,sy*k*.72,0,0,TAU);ctx.strokeStyle='rgba(132,232,224,'+(.34/k)+')';ctx.stroke();}
      for(let j=1;j<5;j++)for(let i=0;i<8;i++){const x=((i*70+t*22+j*11)%w),y=h*(.13+j*.135);line(x,y,x+14,y,'#4e8d95',1);line(x+14,y,x+10,y-3,'#4e8d95');line(x+14,y,x+10,y+3,'#4e8d95');}
      dot(cx,cy,3,gold);text('uniform current →',14,21,cyan);text('C/C₀ ≈ '+(0.0033/(sig*sig)).toFixed(2),w-14,21,gold,12,'right');status('Gaussian pulse · t = '+tau.toFixed(1)+' (model units) · variance increases with D');
    }
    function velocity(x,y){let u=.15,v=0;for(const [a,b,g] of [[.42,.48,1],[.70,.57,-.8]]){const dx=x-a,dy=y-b,r=dx*dx+dy*dy+.013;u-=p*g*dy/r*.024;v+=p*g*dx/r*.024;}return [u,v];}
    function air(dt){
      grid();
      for(let i=0;i<particles.length;i++){const b=particles[i],oldx=b.x,oldy=b.y;const [u,v]=velocity(b.x,b.y);if(playing){b.x+=u*dt*.9;b.y+=v*dt*.9;}if(b.x>1||b.x<0||b.y>1||b.y<0){b.x=(b.x+1)%1;b.y=(b.y+1)%1;continue;}
        const x=b.x*w,y=b.y*h,len=.035;line(x-u*len*w,y-v*len*h,x,y,i%7===0?gold:'rgba(94,234,212,.53)',i%7===0?1.6:1);dot(x,y,i%7===0?1.7:.8,i%7===0?gold:cyan);}
      circle(w*.42,h*.48,11,'#649bb0');circle(w*.70,h*.57,11,'#649bb0');text('↺',w*.42,h*.48+4,ink,15,'center');text('↻',w*.70,h*.57+4,ink,15,'center');status('Idealised wind field · 500 passive tracers · circulation = '+p.toFixed(2));
    }
    function life(){
      grid();const cx=w/2,cy=h*.48,R=Math.min(w*.44,h*.43),n=Math.min(520,Math.floor(t*54)+22),r=R/Math.sqrt(520);
      for(let i=0;i<n;i++){const a=i*p*Math.PI/180,rad=r*Math.sqrt(i),b=1-i/570;dot(cx+rad*Math.cos(a),cy+rad*Math.sin(a),Math.max(1.7,R*.019),i%5===0?gold:'hsl('+(153+30*b)+',70%,'+(40+20*b)+'%)');}
      text('n = '+n,14,21,cyan);text('α = '+p.toFixed(1)+'°',w-14,21,gold,12,'right');status('Vogel spiral · radial growth ∝ √n · angle measured in degrees');
    }
    function ecology(){
      grid();const n=Math.min(eco.length-1,Math.floor(t*38)),sample=eco.slice(0,n+1),max=Math.max(...eco.flat())*1.12,x0=34,y0=h-37,x1=w-14,y1=25;
      line(x0,y0,x1,y0,'#527180');line(x0,y0,x0,y1,'#527180');
      const points=k=>sample.map((a,i)=>[x0+i/(eco.length-1)*(x1-x0),y0-(a[k]/max)*(y0-y1)]);
      path(points(0),cyan,2.2);path(points(1),gold,2.2);
      for(let i=0;i<2;i++){const pts=points(i);if(pts.length)dot(...pts[pts.length-1],4,i===0?cyan:gold);}
      text('Prey: '+eco[n][0].toFixed(2),x0,20,cyan);text('Predator: '+eco[n][1].toFixed(2),w-14,20,gold,12,'right');text('time →',x1,y0+16,muted,11,'right');status('Lotka–Volterra · dimensionless populations · β = '+p.toFixed(2));
    }
    function art(){
      grid();const cx=w/2,cy=h*.47,R=Math.min(w,h)*.22,coords=a=>[cx+R*(Math.cos(a)+p*Math.cos(-3*a)+.18*Math.cos(7*a)),cy+R*(Math.sin(a)+p*Math.sin(-3*a)+.18*Math.sin(7*a))],a=t*.75;
      path(Array.from({length:501},(_,i)=>coords(i/500*TAU)),'#344e5b',1.25);
      const amount=Math.min(500,Math.ceil(a/TAU*500));ctx.shadowColor=cyan;ctx.shadowBlur=9;path(Array.from({length:amount+1},(_,i)=>coords(i/500*TAU)),cyan,2);ctx.shadowBlur=0;
      let x=cx,y=cy;for(const [m,k,c] of [[1,1,cyan],[p,-3,gold],[.18,7,purple]]){const r=R*m;circle(x,y,r,c+'66');const u=x+r*Math.cos(k*a),v=y+r*Math.sin(k*a);line(x,y,u,v,c,1.8);dot(u,v,2.9,c);x=u;y=v;}
      status('Complex Fourier curve · three rotating vectors · t = '+a.toFixed(2)+' radians');
    }
    const words=['The','river','carries','water','to','the','sea'];
    const scores=[[2,.7,.5,.5,.1,.2,.4],[.4,1.2,2.1,2.8,.4,.1,1.5],[.2,2.3,.9,2.5,1.1,.2,1.3],[.2,2.7,1.7,1.1,.4,.1,2.3],[.1,.4,1.4,.7,1.5,.4,2.4],[2,.4,.1,.1,.4,2,.8],[.1,1.5,.5,2.3,1.1,1.2,1.4]];
    function language(){
      grid();const i=Math.floor(t*.65)%words.length,ss=scores[i].map(a=>Math.exp(a/p)),sum=ss.reduce((a,b)=>a+b),weights=ss.map(a=>a/sum),lx=w*.19,rx=w*.78,top=31,dy=(h-66)/7;
      for(let j=0;j<7;j++){const y=top+j*dy;ctx.beginPath();ctx.moveTo(lx+26,top+i*dy);ctx.bezierCurveTo(w*.44,top+i*dy,w*.55,y,rx-26,y);ctx.strokeStyle='rgba(94,234,212,'+Math.min(.95,.12+weights[j]*2)+')';ctx.lineWidth=1+weights[j]*12;ctx.stroke();}
      for(let j=0;j<7;j++){const y=top+j*dy;text(words[j],lx,y+4,j===i?gold:muted,13,'center');text(words[j],rx,y+4,ink,13,'center');text((100*weights[j]).toFixed(0)+'%',w-9,y+4,cyan,11,'right');}
      status('Query token: “'+words[i]+'” · illustrative normalized attention weights');
    }
    const L=(x,y)=>.6*x*x+1.3*y*y+.45*Math.sin(3*x)*Math.cos(2*y);
    const grad=(x,y)=>[1.2*x+1.35*Math.cos(3*x)*Math.cos(2*y),2.6*y-.9*Math.sin(3*x)*Math.sin(2*y)];
    function ai(){
      const pad=29,scale=Math.min((w-2*pad)/5,(h-2*pad)/4),cx=w/2,cy=h/2,xp=x=>cx+x*scale,yp=y=>cy-y*scale;
      grid();if(!cached){cached=document.createElement('canvas');cached.width=220;cached.height=176;const c=cached.getContext('2d'),img=c.createImageData(220,176);for(let j=0;j<176;j++)for(let i=0;i<220;i++){const x=(i/219-.5)*5,y=(.5-j/175)*4,v=L(x,y),z=Math.min(1,Math.max(0,(v+.5)/8)),edge=Math.abs((v*2)%1)<.045?.72:1,k=(j*220+i)*4;img.data[k]=(18+135*z)*edge;img.data[k+1]=(70+93*(1-z))*edge;img.data[k+2]=(100+55*(1-z))*edge;img.data[k+3]=255;}c.putImageData(img,0,0);}
      ctx.drawImage(cached,xp(-2.5),yp(2),5*scale,4*scale);
      const step=Math.min(65,Math.floor(t*4));let x=2.05,y=1.6;const pts=[[xp(x),yp(y)]];
      for(let i=0;i<step;i++){const [gx,gy]=grad(x,y);x-=p*gx;y-=p*gy;pts.push([xp(x),yp(y)]);}
      path(pts,gold,2.1);for(const [a,b] of pts)dot(a,b,2.3,'#ffe5a7');dot(xp(x),yp(y),5,gold);circle(xp(x),yp(y),8,'#fff2c4',1.2);
      text('L = '+L(x,y).toFixed(3),14,20,cyan);text('step '+step,w-14,20,gold,12,'right');status('Synthetic loss surface · gradient descent on two parameters');
    }
    function sound(){
      grid();const y=h*.49,amp=h*.25,x0=20,x1=w-20,phase=t*1.4;
      const f=a=>{let s=0;for(let n=1;n<=p;n+=2)s+=Math.sin(n*a)/n;return 4*s/Math.PI;};
      line(x0,y,x1,y,'#466373');path(Array.from({length:500},(_,i)=>{const a=i/499*TAU*2+phase;return [x0+i/499*(x1-x0),y-amp*(Math.sin(a)>=0?1:-1)];}),'#526777',1);
      for(let n=1;n<=p;n+=2)path(Array.from({length:240},(_,i)=>{const a=i/239*TAU*2+phase;return [x0+i/239*(x1-x0),y-amp*4/Math.PI*Math.sin(n*a)/n];}),'rgba(183,160,255,.19)',1);
      ctx.shadowBlur=9;ctx.shadowColor=cyan;path(Array.from({length:500},(_,i)=>[x0+i/499*(x1-x0),y-amp*f(i/499*TAU*2+phase)]),cyan,2.5);ctx.shadowBlur=0;
      text('Target square wave',14,20,muted);text((p+1)/2+' odd harmonics',w-14,20,gold,12,'right');status('Fourier synthesis · individual components in purple · sum in cyan');
    }
    function math(){
      grid();const cx=w*.29,cy=h*.47,R=Math.min(w*.215,h*.32),a=t*p,px=cx+R*Math.cos(a),py=cy-R*Math.sin(a);
      line(cx-R-10,cy,cx+R+10,cy,'#466373');line(cx,cy-R-10,cx,cy+R+10,'#466373');circle(cx,cy,R,'#648093');
      line(cx,cy,px,cy,cyan,3);line(px,cy,px,py,gold,3);line(cx,cy,px,py,purple,3);dot(px,py,4,ink);
      const begin=w*.57,end=w-13;line(begin,cy,end,cy,'#466373');
      for(const [fn,c] of [[Math.sin,gold],[Math.cos,cyan]])path(Array.from({length:150},(_,i)=>[begin+i/149*(end-begin),cy-R*fn(a-i/149*TAU*1.5)]),c,2);
      text('unit circle',cx,20,purple,12,'center');text('cos θ / sin θ',end,20,cyan,12,'right');status('θ = '+((a%TAU)*180/Math.PI).toFixed(1)+'° · Re = '+Math.cos(a).toFixed(2)+' · Im = '+Math.sin(a).toFixed(2));
    }
    const draws={water,air,life,ecology,art,language,ai,sound,math};
    
const c=configs[id]; const resetModel=()=>{reset(); t=id==='life'?7:id==='art'?4:id==='ecology'?9:0;};
resetModel();
return {meta:{...c,desc:c.hint,digits:c.step===.005?3:c.step===.1?1:c.step===2?0:2},
resize(W,H){w=W;h=H;cached=null;},reset:resetModel,setParameter(v){p=v;if(id==='ai'||id==='ecology')resetModel();},render(dt,advance){playing=advance;if(advance)t+=dt;if(w>2&&h>2)draws[id](dt);}};
}
