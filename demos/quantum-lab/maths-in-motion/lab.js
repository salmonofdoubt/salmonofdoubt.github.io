import {LABS,EXPERIMENTS} from './catalog-data.js?v=0.2.2';
import {createExperiment} from './engine.js?v=0.2.2';
const $=s=>document.querySelector(s),lab=LABS.find(l=>l.id===document.body.dataset.lab),canvas=$('#field');
let model,id,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,rate=1,prev=0,acc=0,elapsed=0,visible=true,value,lastStatus='',lastStatusAt=0,lastReadoutAt=0,lastTrapAt=0,lastFormula='',lastChapter=-1;
function status(s){lastStatus=s;const now=performance.now();if(now-lastStatusAt>160||!playing){$('#status').textContent=s;lastStatusAt=now;}}
function filmReadout(force=false){
 if(!model.meta.cinematic)return;
 const now=performance.now();if(!force&&now-lastReadoutAt<100)return;lastReadoutAt=now;
 const r=model.readout(),s=model.position(),chapter=model.chapter(),m=model.meta;
 if(lastFormula!==r.formula){$('#formula').innerHTML=r.formula;lastFormula=r.formula;}
 $('#timeline').value=Math.round(s*1000);$('#film-time').textContent=(s*m.duration).toFixed(1)+' / '+m.duration+' s';$('#chapter-title').textContent=m.chapters[chapter];
 if(lastChapter!==chapter){$('#chapter-buttons').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===chapter)));lastChapter=chapter;if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&$('#formula').animate)$('#formula').animate([{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:300,easing:'ease-out'});}
 if($('#film-note').textContent!==r.note)$('#film-note').textContent=r.note;
}
function trapReadout(force=false){
 if(!model.diagnostics)return;
 const now=performance.now();if(!force&&now-lastTrapAt<100)return;lastTrapAt=now;
 const d=model.diagnostics(),f=n=>n.toFixed(3),pair=(x,y)=>f(x)+' · '+f(y);
 $('#trap-energy').textContent=f(d.total);
 $('#trap-energy-parts').textContent='K '+f(d.kinetic)+' + V '+f(d.potential);
 $('#trap-width').textContent=pair(d.sx,d.sy);
 $('#trap-momentum').textContent='Δpₓ · Δpᵧ: '+pair(d.spx,d.spy);
 $('#trap-uncertainty').textContent=pair(d.ux,d.uy);
 $('#trap-classical').textContent=d.separation.toExponential(2);
 $('#trap-drift').textContent='Energy drift '+d.energyDrift.toFixed(4)+'%';
 $('#trap-diag-caption').textContent=(d.intermediate?'Last complete time step (t = '+f(d.t)+'). ':'')+'Dimensionless units (ℏ = m = 1). Centre separation is a distance; the energy drift is relative to the initial state.';
}
function render(dt=0,advance=false){if(!model)return;model.render(dt,advance);if(model.phase){document.querySelectorAll('.phase').forEach((el,i)=>el.classList.toggle('active',model.phase()===i));}if(!advance)$('#status').textContent=lastStatus;if(model.meta.cinematic)filmReadout(!advance);if(model.diagnostics)trapReadout(!advance);}
function size(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2),w=Math.max(2,r.width),h=Math.max(2,r.height);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);canvas.getContext('2d').setTransform(d,0,0,d,0,0);if(model){model.resize(w,h);render();}}
function formula(){const m=model.meta;if(!m.cinematic)$('#formula').innerHTML=m.formula(value);$('#value').textContent=Number(value).toFixed(m.digits??2)+(m.unit||'');}
function syncPlayback(){$('#play').textContent=playing?'Ⅱ Pause':'▶ Play';$('#play').setAttribute('aria-pressed',String(playing));}
function routeContext(){
 const params=new URLSearchParams(location.search),back=LabNavigation.returnLesson('../../',location.search,20);
 const link=$('#return-lesson');link.hidden=!back;if(back)link.href=back;
 const ctx=LabNavigation.context(location.search,{kind:'experiment',lab:lab.id,id});
 const region=$('#journey-context');region.hidden=!ctx;region.innerHTML=LabNavigation.renderContext('../../',ctx);
 // Keep context on alternate tab opens. Only known lesson/route IDs are forwarded.
 document.querySelectorAll('[data-experiment]').forEach(a=>{
  const p=new URLSearchParams({experiment:a.dataset.experiment});
  if(back)p.set('fromLesson',params.get('fromLesson'));
  if(LabNavigation.journeys.some(j=>j.id===params.get('journey')))p.set('journey',params.get('journey'));
  a.href='?'+p.toString();
 });
}
function select(key,updateURL=true){
 if(!lab.experiments.includes(key))key=lab.experiments[0];id=key;const e=EXPERIMENTS[key];model=createExperiment(key,{canvas,status});const m=model.meta;value=m.value;elapsed=0;lastFormula='';lastChapter=-1;
 $('#stage').classList.toggle('cinematic',!!m.cinematic);const diag=$('#trap-diagnostics');if(diag)diag.hidden=!model.diagnostics;$('#stage').classList.toggle('trap-active',!!model.diagnostics);document.body.classList.toggle('film-active',!!m.cinematic);
 document.querySelectorAll('[data-experiment]').forEach(a=>a.setAttribute('aria-current',a.dataset.experiment===key?'true':'false'));
 $('#experiment-title').textContent=m.title;$('#description').textContent=m.desc;$('#question').textContent=e.question;$('#reference').textContent=e.reference;$('#reference').toggleAttribute('href',!!e.url);if(e.url)$('#reference').href=e.url;
 $('#parameter-label').textContent=m.label;Object.assign($('#parameter'),{min:m.min,max:m.max,step:m.step,value:m.value});formula();canvas.setAttribute('aria-label',m.title+'. '+m.desc);
 const views=$('#views');views.replaceChildren();views.hidden=!m.views;for(const [v,label] of m.views||[]){const b=document.createElement('button');b.textContent=label;b.type='button';b.setAttribute('aria-pressed',String(v===m.views[0][0]));b.onclick=()=>{model.setView(v);views.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();};views.append(b);}
 $('#step').hidden=!model.step;const phases=$('#phases');phases.replaceChildren();phases.hidden=!m.phases;for(const name of m.phases||[]){const sp=document.createElement('span');sp.className='phase';sp.textContent=name;phases.append(sp);}
 $('#text-control').hidden=!model.setText;$('#source').value=m.text||'';
 const film=$('#film-timeline'),chapters=$('#chapter-buttons');film.hidden=!m.cinematic;chapters.replaceChildren();
 if(m.cinematic)m.chapters.forEach((name,i)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{playing=false;syncPlayback();model.seek((i+.04)/m.chapters.length);render();};chapters.append(b);});
 if(updateURL){const url=new URL(location.href);url.searchParams.set('experiment',key);if(url.href!==location.href)history.pushState(null,'',url);}
 routeContext();
 size();syncPlayback();
}
if(lab&&canvas){
 const params=new URLSearchParams(location.search);select(params.get('experiment'),false);
 document.querySelectorAll('[data-experiment]').forEach(a=>a.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();select(a.dataset.experiment);});
 $('#lab-navigation').onchange=e=>location.assign(e.target.value);
 window.addEventListener('popstate',()=>{const key=new URLSearchParams(location.search).get('experiment');if((lab.experiments.includes(key)?key:lab.experiments[0])!==id)select(key,false);else routeContext();});
 $('#parameter').oninput=e=>{value=Number(e.target.value);model.setParameter(value);formula();render();};
 $('#play').onclick=()=>{playing=!playing;syncPlayback();};
 $('#reset').onclick=()=>{model.reset();elapsed=0;render();};
 $('#speed').onchange=e=>{rate=Number(e.target.value);};
 $('#step').onclick=()=>{playing=false;syncPlayback();model.step();render();};
 $('#timeline').oninput=e=>{if(!model.seek)return;playing=false;syncPlayback();model.seek(Number(e.target.value)/1000);render();};
 $('#source').oninput=e=>{model.setText(e.target.value);render();};
 $('#cinema').onclick=async()=>{const stage=$('#stage');if(document.fullscreenElement){await document.exitFullscreen();return;}if(stage.classList.contains('expanded')){stage.classList.remove('expanded');return;}if(stage.requestFullscreen){try{await stage.requestFullscreen();return;}catch{}}stage.classList.toggle('expanded');};
 $('#snapshot').onclick=()=>{canvas.toBlob(blob=>{if(!blob)return;const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='maths-in-motion-'+id+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);});};
 new ResizeObserver(size).observe(canvas);new IntersectionObserver(es=>{visible=es[0].isIntersecting;}).observe(canvas);
 function loop(now){let dt=Math.min(.10,(now-(prev||now))/1000);prev=now;if(playing&&visible&&!document.hidden){acc+=dt*rate;if(acc>=1/30){const step=Math.min(acc,.12);acc=0;elapsed+=step;render(step,true);if(!model.meta.cinematic){const terms=$('#formula').querySelectorAll('span');terms.forEach((s,i)=>s.classList.toggle('active',i===Math.floor(elapsed*.65)%terms.length));}}}requestAnimationFrame(loop);}
 requestAnimationFrame(loop);
}
