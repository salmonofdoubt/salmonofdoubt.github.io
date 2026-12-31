/* Four finite, reproducible models: microscopic rules, measured macroscopic order.
 * No predetermined curves or animations. Time series are sampled from the solver. */
const TAU=2*Math.PI, C={bg:'#08121d',panel:'#101f2c',line:'#2b4555',ink:'#e3f2f6',muted:'#9db8c6',mint:'#78e9ce',amber:'#ffc276',blue:'#658deb'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=x=>((x%1)+1)%1;
function random(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function text(g,s,x,y,color=C.ink,size=13,weight=400,align='left'){g.fillStyle=color;g.font=(weight>=550?'bold':'normal')+' '+size+'px sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y);}
function line(g,x,y,x2,y2,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();}
function dot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
function ring(g,x,y,r,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();}
function arrow(g,x,y,dx,dy,c,w=2){const a=Math.atan2(dy,dx),l=Math.hypot(dx,dy),b=Math.min(9,l*.35);line(g,x,y,x+dx,y+dy,c,w);g.fillStyle=c;g.beginPath();g.moveTo(x+dx,y+dy);g.lineTo(x+dx-b*Math.cos(a-.55),y+dy-b*Math.sin(a-.55));g.lineTo(x+dx-b*Math.cos(a+.55),y+dy-b*Math.sin(a+.55));g.closePath();g.fill();}
function panel(g,b,title,sub){g.fillStyle=C.panel;g.fillRect(b.x,b.y,b.w,b.h);g.strokeStyle=C.line;g.lineWidth=1;g.strokeRect(b.x+.5,b.y+.5,b.w-1,b.h-1);text(g,title,b.x+14,b.y+20,C.ink,13,650);text(g,sub,b.x+14,b.y+40,C.muted,11);}
function square(b,top=56,bottom=35){const s=Math.max(1,Math.min(b.w-28,b.h-top-bottom));return {x:b.x+(b.w-s)/2,y:b.y+top+(b.h-top-bottom-s)/2,s};}
function kuramoto(){
 const n=96;let theta,omega,t=0;
 const mean=()=>{let x=0,y=0;for(const a of theta){x+=Math.cos(a);y+=Math.sin(a);}return [x/n,y/n];};
 return {
  meta:{title:'Synchronisation · Kuramoto model',desc:'Each of 96 oscillators has an intrinsic frequency. Coupling pulls its phase toward the population mean, not toward a prescribed clock. The shaded phase wheel shows the actual oscillator phases; R is the length of their mean unit vector. R near zero means dispersed phases, R near one means phase coherence. Finite populations fluctuate; reset repeats the same frequencies and starting phases.',label:'Coupling strength K',min:0,max:4,step:.05,value:2.5,formula:k=>'dθᵢ/dt = ωᵢ + <span>'+k.toFixed(2)+'/N</span> Σⱼ sin(θⱼ − θᵢ) &nbsp; · &nbsp; R = |N⁻¹ Σⱼ e<sup>iθⱼ</sup>|'},
  labels:['Phase coherence R'],clock:'Model time',unit:'t',period:.035,sample:10,
  reset(){const r=random(317);theta=Float64Array.from({length:n},()=>TAU*r());omega=Float64Array.from({length:n},()=>2*r()-1);t=0;},
  tick(k){const [x,y]=mean();for(let i=0;i<n;i++)theta[i]=((theta[i]+.035*(omega[i]+k*(y*Math.cos(theta[i])-x*Math.sin(theta[i]))))%TAU+TAU)%TAU;t+=.035;},
  measure(){const [x,y]=mean();return {time:t,values:[Math.hypot(x,y)]};},
  draw(g,b){panel(g,b,'96 coupled oscillators','Angle = phase · colour = natural frequency');const s=square(b),x=s.x+s.s/2,y=s.y+s.s/2,r=s.s*.42;
   for(const f of [.33,.66,1])ring(g,x,y,r*f,C.line);
   for(let i=0;i<8;i++){const a=i*TAU/8;line(g,x,y,x+r*Math.cos(a),y-r*Math.sin(a),'#243e4d');}
   for(let i=0;i<n;i++){const a=theta[i],rad=r*(.86+.14*((i%5)/4)),c='hsl('+Math.round(30+(omega[i]+1)*80)+' 82% 66%)';dot(g,x+rad*Math.cos(a),y-rad*Math.sin(a),s.s<260?2.5:3.6,c);}
   const [u,v]=mean();arrow(g,x,y,r*u,-r*v,C.mint,3);dot(g,x,y,3,C.mint);
   text(g,'0',x+r+9,y,C.muted,11);text(g,'π',x-r-9,y,C.muted,11,400,'right');
   text(g,'Mean phase vector',b.x+b.w/2,b.y+b.h-15,C.mint,11,550,'center');
  }
 };
}
function ising(){
 const L=48,n=L*L;let spin,rng,sweeps=0;
 const index=(x,y)=>((y+L)%L)*L+(x+L)%L;
 return {
  meta:{title:'Magnetic domains · Ising model',desc:'A 48 × 48 periodic square lattice contains spins +1 and −1. One Monte Carlo sweep proposes N randomly selected spin flips. The Metropolis acceptance rule favours lower energy, but heat permits higher-energy configurations. Watch domains form as temperature falls. |m| measures global magnetisation; neighbour agreement detects local ordering even when opposing domains cancel. This finite lattice and its short trajectories are not a precise critical-temperature measurement.',label:'Temperature T (J/kB = 1)',min:.6,max:5,step:.05,value:1.75,formula:t=>'ΔE = 2sᵢ Σ<sub>j ∈ nn(i)</sub> sⱼ &nbsp; · &nbsp; p = min(1, exp(−ΔE/<span>'+t.toFixed(2)+'</span>)) &nbsp; · &nbsp; |m| = |Σsᵢ/N|'},
  labels:['Abs. magnetisation |m|','Neighbour agreement'],clock:'Monte Carlo sweeps',unit:'MC',period:.065,sample:2,
  reset(){rng=random(973);spin=Int8Array.from({length:n},()=>rng()<.5?1:-1);sweeps=0;},
  tick(T){for(let k=0;k<n;k++){const i=Math.floor(rng()*n),x=i%L,y=Math.floor(i/L),d=2*spin[i]*(spin[index(x-1,y)]+spin[index(x+1,y)]+spin[index(x,y-1)]+spin[index(x,y+1)]);if(d<=0||rng()<Math.exp(-d/T))spin[i]*=-1;}sweeps++;},
  measure(){let m=0,same=0;for(let i=0;i<n;i++){const x=i%L,y=Math.floor(i/L);m+=spin[i];same+=(spin[i]===spin[index(x+1,y)])+(spin[i]===spin[index(x,y+1)]);}return {time:sweeps,values:[Math.abs(m/n),same/(2*n)]};},
  draw(g,b){panel(g,b,'2,304 interacting spins','Periodic boundaries · nearest-neighbour coupling');const s=square(b),d=s.s/L;for(let y=0;y<L;y++)for(let x=0;x<L;x++){g.fillStyle=spin[y*L+x]===1?C.mint:'#365480';g.fillRect(Math.round(s.x+x*d),Math.round(s.y+y*d),Math.round(s.x+(x+1)*d)-Math.round(s.x+x*d),Math.round(s.y+(y+1)*d)-Math.round(s.y+y*d));}g.strokeStyle=C.line;g.strokeRect(s.x,s.y,s.s,s.s);dot(g,b.x+16,b.y+b.h-16,4,C.mint);text(g,'+1',b.x+25,b.y+b.h-16,C.muted,11);dot(g,b.x+64,b.y+b.h-16,4,'#365480');text(g,'−1',b.x+73,b.y+b.h-16,C.muted,11);}
 };
}
function flocking(){
 const n=84,R=.17,speed=.18,dt=.035;let x,y,a,t;
 const delta=d=>d-Math.round(d);
 return {
  meta:{title:'Collective motion · Flocking',desc:'84 agents move at fixed speed in a periodic square. Each turns toward nearby headings and positions while avoiding close neighbours. Alignment is adjustable; separation and cohesion remain fixed. All agents update from the same previous state. No leader or global direction is assigned. P measures the magnitude of the mean unit heading, not whether the agents are close together. This is a simplified Reynolds-inspired local rule, not a calibrated animal model.',label:'Alignment weight α',min:0,max:5,step:.1,value:3,formula:k=>'θᵢ(t+Δt) = θᵢ + Δt · clip(αAᵢ + Cᵢ + Sᵢ, −4, 4) &nbsp; · &nbsp; α = <span>'+k.toFixed(1)+'</span> &nbsp; · &nbsp; P = |Σe<sup>iθᵢ</sup>/N|'},
  labels:['Heading polarisation P'],clock:'Model time',unit:'t',period:.035,sample:10,
  reset(){const r=random(721);x=Float64Array.from({length:n},()=>r());y=Float64Array.from({length:n},()=>r());a=Float64Array.from({length:n},()=>r()*TAU);t=0;},
  tick(k){const next=new Float64Array(n);for(let i=0;i<n;i++){let u=0,v=0,cx=0,cy=0,sx=0,sy=0,count=0;
    for(let j=0;j<n;j++){if(i===j)continue;const dx=delta(x[j]-x[i]),dy=delta(y[j]-y[i]),d2=dx*dx+dy*dy;if(d2>R*R||d2<1e-10)continue;count++;u+=Math.cos(a[j]);v+=Math.sin(a[j]);cx+=dx;cy+=dy;if(d2<.045*.045){sx-=dx/.045;sy-=dy/.045;}}
    const turn=(dx,dy)=>-Math.sin(a[i])*dx+Math.cos(a[i])*dy;
    const A=count?turn(u/count,v/count):0,coh=count?turn(cx/count,cy/count)/R:0,sep=turn(sx,sy);
    next[i]=a[i]+dt*clamp(k*A+.65*coh+2.2*sep,-4,4);
   }a=next;for(let i=0;i<n;i++){x[i]=wrap(x[i]+speed*dt*Math.cos(a[i]));y[i]=wrap(y[i]+speed*dt*Math.sin(a[i]));}t+=dt;},
  measure(){let u=0,v=0;for(const a0 of a){u+=Math.cos(a0);v+=Math.sin(a0);}return {time:t,values:[Math.hypot(u,v)/n]};},
  draw(g,b){panel(g,b,'84 locally interacting agents','Direction = heading · no leader');const s=square(b),toX=i=>s.x+x[i]*s.s,toY=i=>s.y+y[i]*s.s;g.save();g.beginPath();g.rect(s.x,s.y,s.s,s.s);g.clip();g.fillStyle=C.bg;g.fillRect(s.x,s.y,s.s,s.s);
   for(let i=1;i<5;i++){line(g,s.x+i*s.s/5,s.y,s.x+i*s.s/5,s.y+s.s,'#193342');line(g,s.x,s.y+i*s.s/5,s.x+s.s,s.y+i*s.s/5,'#193342');}
   ring(g,toX(0),toY(0),R*s.s,'#ffc27666');for(let j=1;j<n;j++){const dx=delta(x[j]-x[0]),dy=delta(y[j]-y[0]);if(dx*dx+dy*dy<R*R)line(g,toX(0),toY(0),toX(0)+dx*s.s,toY(0)+dy*s.s,'#ffc27644');}
   const l=clamp(s.s*.025,5,12);for(let i=0;i<n;i++){const u=Math.cos(a[i]),v=Math.sin(a[i]);arrow(g,toX(i)-u*l,toY(i)-v*l,u*l*1.7,v*l*1.7,i===0?C.amber:'hsl('+Math.round((a[i]%TAU+TAU)%TAU/TAU*360)+' 75% 70%)',1.8);}
   g.restore();g.strokeStyle=C.line;g.strokeRect(s.x,s.y,s.s,s.s);text(g,'Gold ring: one agent’s neighbourhood',b.x+b.w/2,b.y+b.h-15,C.amber,11,400,'center');}
 };
}
function cascades(){
 const n=48,adj=Array.from({length:n},()=>new Set()),r=random(913);const connect=(i,j)=>{if(i!==j){adj[i].add(j);adj[j].add(i);}};
 for(let i=0;i<n;i++){connect(i,(i+1)%n);connect(i,(i+2)%n);if(r()<.4)connect(i,Math.floor(r()*n));}
 let active,newly,round,stopped;
 return {
  meta:{title:'Collective cascades · Network thresholds',desc:'48 nodes form a fixed undirected network with local links and random shortcuts. Four adjacent seeds start active. In each synchronous round an inactive node activates if the active fraction of its neighbours meets the threshold. Activation is irreversible. Changing the threshold restarts the same network and seed for a fair comparison. This is an illustrative threshold process, not a predictive model of society.',label:'Neighbour threshold q',min:.1,max:.8,step:.025,value:.25,formula:q=>'aᵢ(t+1) = aᵢ(t) ∨ [Σ<sub>j ∈ N(i)</sub> aⱼ(t) / deg(i) ≥ <span>'+q.toFixed(3)+'</span>] &nbsp; · &nbsp; F = Σaᵢ/N'},
  labels:['Active fraction F','Newly active fraction'],clock:'Synchronous rounds',unit:'round',period:.64,sample:1,restart:true,
  reset(){active=new Uint8Array(n);newly=new Uint8Array(n);for(let i=0;i<4;i++){active[i]=1;newly[i]=1;}round=0;stopped=false;},
  tick(q){if(stopped)return;const next=active.slice();newly.fill(0);for(let i=0;i<n;i++){if(active[i])continue;let count=0;for(const j of adj[i])count+=active[j];if(count/adj[i].size>=q){next[i]=1;newly[i]=1;}}active=next;round++;stopped=!newly.some(Boolean);},
  measure(){return {time:round,values:[active.reduce((a,b)=>a+b,0)/n,newly.reduce((a,b)=>a+b,0)/n],done:stopped};},
  draw(g,b){panel(g,b,'48 nodes · threshold network','Gold = new · mint = active · blue = inactive');const s=square(b),cx=s.x+s.s/2,cy=s.y+s.s/2,rad=s.s*.44;
   const pts=Array.from({length:n},(_,i)=>{const a=TAU*i/n-Math.PI/2,rr=rad*(i%2?.88:1);return[cx+rr*Math.cos(a),cy+rr*Math.sin(a)];});
   for(let i=0;i<n;i++)for(const j of adj[i])if(j>i)line(g,...pts[i],...pts[j],active[i]&&active[j]?'#78e9ce70':'#39556970',active[i]&&active[j]?1.5:1);
   for(let i=0;i<n;i++){const c=newly[i]?C.amber:active[i]?C.mint:C.blue;dot(g,...pts[i],clamp(s.s/70,3,7),c);}
   text(g,stopped?'Cascade stopped · fixed point':'Activation propagates along links',b.x+b.w/2,b.y+b.h-15,stopped?C.amber:C.muted,11,550,'center');}
 };
}
const models={kuramoto,ising,flocking,cascades};
export function createEmergence(name,{canvas,status=()=>{}}){
 const model=models[name](),g=canvas.getContext('2d');let w=canvas.width,h=canvas.height,param=model.meta.value,acc=0,stepCount=0,history=[];
 function sample(){const m=model.measure(),previous=history.at(-1);if(previous&&previous.time===m.time)return;history.push({time:m.time,values:m.values.slice()});if(history.length>150)history.shift();}
 function reset(){model.reset();acc=stepCount=0;history=[];sample();}
 function step(){model.tick(param);stepCount++;if(stepCount%model.sample===0||model.measure().done)sample();}
 function metrics(b){
   const m=model.measure(),colors=[C.mint,C.amber];panel(g,b,'Collective behaviour',model.clock+' = '+(model.unit==='t'?m.time.toFixed(1):m.time));
   const narrow=b.h<265;let y=b.y+65;
   m.values.forEach((v,i)=>{text(g,model.labels[i],b.x+14,y,C.muted,11,500);text(g,v.toFixed(3),b.x+b.w-14,y,colors[i],narrow?17:23,650,'right');y+=narrow?29:39;});
   const x0=b.x+32,x1=b.x+b.w-15,y0=y+13,y1=b.y+b.h-27;if(y1-y0<24)return;
   for(const v of [0,.5,1]){const yy=y1-v*(y1-y0);line(g,x0,yy,x1,yy,C.line);text(g,String(v),x0-6,yy,C.muted,10,400,'right');}
   const first=history[0]?.time??0,last=Math.max(m.time,first+(model.unit==='t'?1:1));
   for(let j=0;j<m.values.length;j++){g.strokeStyle=colors[j];g.lineWidth=2;g.beginPath();history.forEach((p,i)=>{const x=x0+(p.time-first)/(last-first)*(x1-x0),y=y1-clamp(p.values[j],0,1)*(y1-y0);if(i===0)g.moveTo(x,y);else g.lineTo(x,y);});g.stroke();dot(g,x0+(m.time-first)/(last-first)*(x1-x0),y1-clamp(m.values[j],0,1)*(y1-y0),3,colors[j]);}
   text(g,first.toFixed(model.unit==='t'?1:0),x0,y1+12,C.muted,10);text(g,last.toFixed(model.unit==='t'?1:0),x1,y1+12,C.muted,10,400,'right');text(g,'Recent samples',b.x+b.w/2,y1+12,C.muted,10,400,'center');
 }
 reset();
 return {meta:model.meta,resize(W,H){w=W;h=H;},setParameter(v){param=clamp(Number(v),model.meta.min,model.meta.max);if(model.meta.restart)reset();},reset,step(){acc=0;step();sample();},measure:()=>({...model.measure(),parameter:param,samples:history.length}),render(dt=0,advance=false){
   if(advance){acc+=clamp(dt,0,.2);while(acc>=model.period){acc-=model.period;step();}}
   g.fillStyle=C.bg;g.fillRect(0,0,w,h);const gap=12,pad=12,wide=w>=760&&h>=300;
   if(wide){const ww=Math.round((w-pad*2-gap)*.64);model.draw(g,{x:pad,y:pad,w:ww,h:h-pad*2});metrics({x:pad+ww+gap,y:pad,w:w-pad*2-gap-ww,h:h-pad*2});}
   else{const ph=Math.min(w+55,Math.max(150,h-240));model.draw(g,{x:pad,y:pad,w:w-pad*2,h:ph});metrics({x:pad,y:pad+ph+gap,w:w-pad*2,h:Math.max(80,h-ph-pad*2-gap)});}
   const m=model.measure();status(model.labels.map((l,i)=>l+' '+m.values[i].toFixed(3)).join('  ·  ')+'  ·  '+model.clock+' '+m.time.toFixed(model.unit==='t'?1:0)+(m.done?'  ·  Fixed point':''));
 }};
}
