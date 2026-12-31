/* Shared, URL-addressable journeys. Routes never store or overwrite assessment data. */
(function (root) {
  'use strict';
  const lesson = (id, label) => ({ kind:'lesson', id, label });
  const experiment = (lab, id, label) => ({ kind:'experiment', lab, id, label });
  const journeys = [
    {id:'vectors-to-qubits', title:'From vectors to qubits', description:'Build from vector foundations to quantum superposition and measurement.', steps:[
      lesson(0,'Vector foundations'), lesson(9,'Complex numbers'), experiment('quantum','quantumfilm','Explore superposition'), lesson(18,'Phase and interference')
    ]},
    {id:'environment', title:'Mathematics of the environment', description:'Follow flow, transport and change in physical and ecological systems.', steps:[
      experiment('water','darcy','Groundwater flow'), experiment('water','plume','Transport and diffusion'), experiment('ecology','ecosystem','Ecological dynamics')
    ]},
    {id:'emergence', title:'From interactions to emergence', description:'Investigate how local mathematical rules create collective behaviour.', steps:[
      experiment('emergence','kuramoto','Synchronisation'), experiment('emergence','flocking','Flocking'), experiment('emergence','ising','Magnetic domains'), experiment('emergence','cascades','Network cascades')
    ]},
    {id:'ai-learning', title:'How AI learns', description:'Connect matrices and calculus to optimization and language models.', steps:[
      lesson(1,'Matrices as transformations'), lesson(13,'Derivatives and evolution'), experiment('ai','lossfilm','Loss surface'), experiment('ai','neural','Neural network')
    ]},
    {id:'phase-and-form', title:'Seeing phase and form', description:'Explore the shared mathematics of complex numbers, waves, sound and art.', steps:[
      lesson(9,'Complex numbers'), experiment('mathematics','euler','Euler’s identity'), experiment('sound','soundfilm','Wave interference'), experiment('art','artfilm','Fourier composition')
    ]}
  ];
  const tabs=['explore','learn','lab','review','progress','resources'];
  const findJourney=id=>journeys.find(j=>j.id===id);
  function parse(search, lessonCount, current) {
    const p=new URLSearchParams(search), n=p.get('lesson'), tab=p.get('tab');
    const valid=n!==null && /^\d+$/.test(n) && Number(n)<lessonCount;
    const destination=valid?'learn':tabs.includes(tab)?tab:'explore';
    const id=valid?Number(n):current;
    const journey=findJourney(p.get('journey'));
    return {tab:destination,lesson:id,journey:destination==='learn'&&journey?.steps.some(s=>s.kind==='lesson'&&s.id===id)?journey.id:''};
  }
  function routePath(pathname, route, hash='') {
    const path=pathname.replace(/\/index\.html$/, '/');
    const p=new URLSearchParams();
    if(route.tab==='learn')p.set('lesson',String(route.lesson));
    else if(route.tab!=='explore')p.set('tab',route.tab);
    if(route.journey)p.set('journey',route.journey);
    return path+(p.toString()?'?'+p.toString():'')+hash;
  }
  function stepUrl(base, step, journey) {
    const p=new URLSearchParams();
    p.set(step.kind==='lesson'?'lesson':'experiment',String(step.id));
    if(journey)p.set('journey',journey);
    return base+(step.kind==='lesson'?'':'maths-in-motion/'+step.lab+'/')+'?'+p.toString();
  }
  function context(search, current) {
    const j=findJourney(new URLSearchParams(search).get('journey'));
    if(!j)return null;
    const i=j.steps.findIndex(s=>s.kind===current.kind&&s.id===current.id&&(s.kind==='lesson'||s.lab===current.lab));
    return i<0?null:{journey:j,index:i};
  }
  function renderContext(base, ctx) {
    if(!ctx)return '';
    const j=ctx.journey, i=ctx.index, prev=j.steps[i-1], next=j.steps[i+1];
    return '<aside class="journey-context" aria-label="Guided journey">' +
      '<div class="journey-context-heading"><a href="'+base+'#journey-'+j.id+'">← All steps: '+j.title+'</a><span>Step '+(i+1)+' of '+j.steps.length+'</span></div>'+
      '<div class="journey-context-actions">'+
      (prev?'<a href="'+stepUrl(base,prev,j.id).replaceAll('&','&amp;')+'">← '+prev.label+'</a>':'')+
      (next?'<a class="journey-next" href="'+stepUrl(base,next,j.id).replaceAll('&','&amp;')+'">Next: '+next.label+' →</a>':'<a class="journey-next" href="'+base+'#learning-journeys">Finish journey →</a>')+
      '</div></aside>';
  }
  function returnLesson(base,search,lessonCount) {
    const p=new URLSearchParams(search), n=p.get('fromLesson');
    if(n===null||!/^\d+$/.test(n)||Number(n)>=lessonCount)return null;
    const j=findJourney(p.get('journey')), valid=j?.steps.some(s=>s.kind==='lesson'&&s.id===Number(n));
    return base+'?lesson='+Number(n)+(valid?'&journey='+j.id:'');
  }
  root.LabNavigation=Object.freeze({journeys,tabs,parse,routePath,stepUrl,context,renderContext,returnLesson});
})(globalThis);
