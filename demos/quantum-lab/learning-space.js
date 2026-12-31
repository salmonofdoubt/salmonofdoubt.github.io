/* Learning-space presentation only. Original course and mathematical engines remain separate modules. */
const MATH_PATH='./maths-in-motion/';
const MATH_LABS=[
 {id:'mathematics',poster:'complexfilm',title:'Pure mathematics',desc:'Complex numbers, Euler’s identity and the fourth dimension.',first:'complexfilm',n:3,group:'foundations'},
 {id:'quantum',poster:'trap',title:'Quantum phenomena',desc:'Superposition, interference, tunnelling and the harmonic oscillator.',first:'trap',n:4,group:'foundations'},
 {id:'mechanics',poster:'projectile',title:'Mechanics',desc:'Projectile motion and the nonlinear pendulum.',first:'pendulum',n:2,group:'foundations'},
 {id:'thermodynamics',poster:'carnot',title:'Thermodynamics',desc:'Heat conduction, entropy and the Carnot cycle.',first:'heatrod',n:3,group:'foundations'},
 {id:'electromagnetism',poster:'emwave',title:'Electromagnetism & optics',desc:'Fields, waves, refraction and total internal reflection.',first:'emwave',n:2,group:'foundations'},
 {id:'water',poster:'bernoulli',title:'Water',desc:'Fluid dynamics, groundwater, energy and transport.',first:'bernoulli',n:4,group:'world'},
 {id:'air',poster:'airflow',title:'Air & climate',desc:'Flow around obstacles, circulation and chaotic dynamics.',first:'airflow',n:3,group:'world'},
 {id:'life',poster:'seedfilm',title:'Life',desc:'Phyllotaxis and reaction–diffusion patterns.',first:'seedfilm',n:3,group:'world'},
 {id:'emergence',poster:'emergence',title:'Emergence',desc:'Synchronisation, flocking, magnetic domains and threshold cascades: see order arise from interactions.',first:'kuramoto',n:4,group:'world'},
 {id:'ecology',poster:'ecosystem',title:'Ecology',desc:'Predator–prey models, forest-fire automata and phase portraits.',first:'ecosystem',n:3,group:'world'},
 {id:'ai',poster:'lossfilm',title:'Artificial intelligence',desc:'Gradient descent, learning rates and neural networks.',first:'lossfilm',n:3,group:'creative'},
 {id:'language',poster:'markov',title:'Language',desc:'Transition matrices, word networks and attention.',first:'markov',n:3,group:'creative'},
 {id:'art',poster:'artfilm',title:'Art',desc:'Fourier composition, fractals and rotating vectors.',first:'artfilm',n:3,group:'creative'},
 {id:'sound',poster:'soundfilm',title:'Sound & music',desc:'Interference, standing waves and Fourier synthesis.',first:'soundfilm',n:3,group:'creative'}
];
const LEARNING_BRIDGES={
 0:['air','airflow','See vectors as a flow field','The airflow model uses directional velocities. Compare the direction and magnitude around the cylinder.'],
 1:['language','markov','Explore a transition matrix','Language probabilities can be arranged in a matrix; edit the corpus and compare how the rows change.'],
 2:['language','markov','Explore matrix-based probabilities','A transition matrix maps a distribution over states to another distribution.'],
 4:['mathematics','tesseract','Explore a fourth spatial dimension','Rotate a hypercube through coordinate planes to build intuition about bases and dimensions.'],
 5:['mathematics','tesseract','Explore rotations and orthogonality','Observe how coordinate-plane rotations change a projection without changing dimensionality.'],
 6:['mathematics','tesseract','Explore geometric projections','Change the view and compare the projected shape with its underlying higher-dimensional geometry.'],
 8:['quantum','quantumfilm','Explore eigenstate superposition','Compare one eigenstate with a mixture of two as the relative phase evolves.'],
 9:['mathematics','euler','Explore Euler’s identity','Connect the unit circle, complex exponentials and sinusoidal waves.'],
 12:['quantum','slit','Explore probability density','Observe the interference pattern in a numerical wavefunction model.'],
 13:['ai','lossfilm','Explore derivatives in a loss surface','Vary the learning rate to see how a gradient guides a changing parameter.'],
 15:['quantum','quantumfilm','Explore a time-dependent superposition','Change eigenstate mixing and investigate interference.'],
 18:['sound','soundfilm','Explore phase and interference','Compare constructive and destructive wave interference in a classical system before returning to quantum phase.']
};
function mathLabUrl(id,experiment){return MATH_PATH+id+'/'+(experiment?'?experiment='+experiment:'')}
function lessonBridge(i){
 const b=LEARNING_BRIDGES[i];if(!b)return '';
 return '<aside class="lesson-bridge"><div><strong>'+b[2]+'</strong><p>'+b[3]+'</p></div><a href="'+mathLabUrl(b[0],b[1])+'">Open simulation →</a></aside>';
}
function exploreSpace(){
 const card=d=>'<a class="explore-card" href="'+mathLabUrl(d.id,d.first)+'"><div class="explore-image"><img src="'+MATH_PATH+'posters/'+d.poster+'.webp" alt="" loading="lazy" decoding="async" width="640" height="360"></div><div class="explore-copy"><h3>'+d.title+'</h3><p>'+d.desc+'</p><span>'+d.n+' '+(d.n===1?'experiment':'experiments')+' →</span></div></a>';
 const group=(id,title)=>'<section class="explore-group"><h2>'+title+'</h2><div class="explore-grid">'+MATH_LABS.filter(d=>d.group===id).map(card).join('')+'</div></section>';
 return `<section class="space-hero">
   <div class="space-hero-copy"><h2>See the mathematics behind the world.</h2><p>Change a parameter. Follow the equation. Watch the phenomenon respond. Then learn the principles and test your understanding.</p>
   <div class="space-stats"><div><strong>14</strong><span>Subject labs</span></div><div><strong>43</strong><span>Models &amp; studies</span></div><div><strong>20</strong><span>Course lessons</span></div><div><strong>60</strong><span>Questions</span></div></div>
   <div class="space-actions"><button class="primary" onclick="go('learn')">Start or resume learning</button><button onclick="go('lab')">Quantum playground</button><a href="${MATH_PATH}">Maths in Motion exhibition →</a></div></div>
   <a class="space-feature" href="${mathLabUrl('quantum','trap')}"><img src="${MATH_PATH}posters/trap.webp" alt="Calculated quantum harmonic oscillator visualization"><span><strong>Quantum oscillator</strong><small>Explore energy, uncertainty and motion</small></span></a>
  </section>
  <section class="space-paths"><h2>Choose a learning journey</h2><div class="journey-grid">
    <article><h3>From vectors to qubits</h3><p>Build from vectors and complex numbers to superposition and measurement.</p><a href="?lesson=0">Learn vector foundations</a><a href="${mathLabUrl('quantum','quantumfilm')}">Explore superposition</a></article>
    <article><h3>Mathematics of the environment</h3><p>Follow flow, transport and change in physical and ecological systems.</p><a href="${mathLabUrl('water','darcy')}">Groundwater flow</a><a href="${mathLabUrl('ecology','ecosystem')}">Ecological dynamics</a><a href="${mathLabUrl('emergence','kuramoto')}">Emergence & collective order</a></article>
    <article><h3>How AI learns</h3><p>Link linear transformations and calculus to optimization and language models.</p><a href="?lesson=13">Derivatives and evolution</a><a href="${mathLabUrl('ai','lossfilm')}">Loss surface</a></article>
    <article><h3>Seeing phase and form</h3><p>Explore the shared mathematics of waves, complex numbers, sound and visual art.</p><a href="?lesson=9">Complex numbers</a><a href="${mathLabUrl('art','artfilm')}">Fourier composition</a></article>
  </div></section>
  ${group('foundations','Mathematics &amp; physical sciences')}
  ${group('world','Environment &amp; complex systems')}
  ${group('creative','Information &amp; creative systems')}
  <p class="space-note">Educational mathematical models and idealizations, not forecasts or actual quantum hardware. Course progress stays on this device. The five original quantum playground experiments remain available in Playground.</p>`;
}
