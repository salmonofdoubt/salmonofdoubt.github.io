import {createExperiment} from './engine.js?v=0.2.1';
const canvas=document.querySelector('#hero-field'),button=document.querySelector('#hero-play');
if(canvas&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 try{
 const model=createExperiment('bernoulli',{canvas,status:()=>{}});model.seek(.28);let playing=true,visible=true,last=0;
 function size(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.5);canvas.width=Math.max(2,Math.round(r.width*d));canvas.height=Math.max(2,Math.round(r.height*d));canvas.getContext('2d').setTransform(d,0,0,d,0,0);model.resize(r.width,r.height);model.render(0,false);}
 size();canvas.parentElement.classList.add('ready');button.hidden=false;
 new ResizeObserver(size).observe(canvas);new IntersectionObserver(es=>{visible=es[0].isIntersecting;}).observe(canvas);
 button.onclick=()=>{playing=!playing;button.textContent=playing?'Ⅱ Pause preview':'▶ Play preview';};
 function tick(now){if(playing&&visible&&!document.hidden&&now-last>36){last=now;model.render(.040,true);}requestAnimationFrame(tick);}requestAnimationFrame(tick);
 }catch(e){console.warn('Preview unavailable:',e);}
}
