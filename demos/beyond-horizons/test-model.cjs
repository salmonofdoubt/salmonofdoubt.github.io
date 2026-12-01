const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');const js=html.split('<script>')[1].split('</script>')[0];
new Function(js.slice(0,js.indexOf('const $='))+`
const close=(x,y,tol)=>{if(Math.abs(x-y)>tol)throw Error('Mismatch: '+x+' versus '+y)};
const P=makeModel('paper'),Q=makeModel('planck'),B=makeModel('matter');
for(const [x,y,t] of [[P.age,13.467,.002],[P.hub(1),13.968,.002],[P.event(1),15.933,.002],[P.particle(1),46.167,.002],[Q.age,13.791,.01],[Q.particle(1),46.13,.02]])close(x,y,t);
if(B.event(1)!==Infinity)throw Error('Matter model must have infinite future conformal time');
close(B.age,2/(3*B.H),1e-10);close(B.particle(1),2/B.H,1e-10);
for(const M of [P,Q,B]){for(const a of [.00091,.05,.2,1,2,10]){close(M.fromTime(M.time(a)),a,1e-7*a);close(M.fromEta(M.eta(a)),a,1e-7*a);}const p=photon(M,10**-.7,5);if(!(p.reachable&&M.h(p.a0)*p.d0>1))throw Error('Surprising photon should arrive');close(p.distance(p.arrival),0,1e-6);const a=.4,eps=1e-5,d=(p.distance(a+eps)-p.distance(a-eps))/(M.time(a+eps)-M.time(a-eps));close(d,M.h(a)*p.distance(a)-1,.002);}
if(photon(P,1,23).reachable)throw Error('Beyond event horizon');
for(const [d,expect] of [[5,[true,true,true]],[15,[true,true,false]],[30,[true,false,false]],[55,[false,false,false]]]){let x=observe(P,1,d);if(JSON.stringify([x.past,x.one,x.two])!==JSON.stringify(expect))throw Error('Observer scenario '+d);if(x.aa!==null)close(P.eta(x.aa)-P.eta(1),d,1e-7);if(x.ar!==null)close(P.eta(x.ar)-P.eta(1),2*d,1e-7);if(x.ae!==null)close(P.eta(1)-P.eta(x.ae),d,1e-7);}
const x=observe(B,1,100);if(!(x.one&&x.two&&!x.past))throw Error('Matter-only future reachability');
let ac=1/1101,dc=P.eta(1)-P.eta(ac);close(P.h(ac)*ac*dc,58.07,.1);
for(const M of [P,Q,B]){const r=gapRates(M,M.hub(1));close(r.net,0,1e-12);close(gapRates(M,M.hub(1)/2).net,-.5,1e-12);close(gapRates(M,M.hub(1)*1.5).net,.5,1e-12);}
close(gapRates(P,14.13).net,14.13/P.hub(1)-1,1e-12);
for(const M of [P,Q]){const c=cmbData(M),b=c.frame(c.a0),end=c.frame(1);close(b.d,b.source,1e-10);close(end.d,0,1e-10);close(end.source,c.chi,1e-10);close(end.temp,2.7255,1e-10);if(!(b.net>0&&end.net===-1))throw Error('CMB trajectory');}close(sphereOverlap(0,46),1,1e-12);close(sphereOverlap(46,46),5/16,1e-12);close(sphereOverlap(92,46),0,1e-12);close(sphereOverlap(23,46),.6328125,1e-12);
for(const [x,L,pos,short,loops] of [[0,3,0,0,0],[3,3,0,0,1],[4,3,1,1,1],[2,3,2,1,0],[7,3,1,1,2],[8,2,0,0,4]]){const r=topologyRoute(x,L);close(r.position,pos,1e-10);close(r.shortest,short,1e-10);close(r.loops,loops,0);}
for(const M of [P,Q,B]){for(const n of [0,1,3,9]){const r=infiniteRecession(M,n);close(r.speed/10**n,1,1e-12);close(r.d/r.hub/10**n,1,1e-12);if(!Number.isFinite(r.speed))throw Error('Finite separation must give finite recession');if(n===9&&r.visible)throw Error('Extrapolation beyond particle horizon');}}

const gp=gravityRates(P,12.5,0,1),gb=gravityRates(B,12.5,0,1),gs=gravityRates(P,12.5,0,1,false);
if(!(gp.cosmic>0&&gb.cosmic<0&&gb.H>0&&gs.H===0&&gs.K===0&&gs.cosmic===0&&gs.local===gp.local))throw Error('Gravity signs or static control');
close(gravityRates(P,12.5,1,1).local/gp.local,.01,1e-12);
close(gravityRates(P,12.5,1,1).cosmic/gp.cosmic,10,1e-12);
const eq=gravityRates(P,12.5,Math.log10(gp.critical),1);close(eq.net/Math.abs(eq.local),0,1e-12);
const earth=gravityRates(Q,0,Math.log10(149597870700/GRAV_MPC),1);close(earth.local,-.00593,.00001);if(!earth.valid||Math.abs(earth.cosmic/earth.local)>1e-20)throw Error('Solar-system control');
if(gravityRates(P,15,-12,1).valid)throw Error('Strong field screening');
console.log('PASS: all numerical regression checks.');
`)();
