import {makeKit,clamp} from './cinema-kit.js?v=0.2.1';
import {physics} from './cinema-physics.js?v=0.2.1';
import {worlds} from './cinema-worlds.js?v=0.2.1';
import {information} from './cinema-information.js?v=0.2.1';
import {extensions} from './cinema-extensions.js?v=0.2.1';
const FILMS={...physics,...worlds,...information,...extensions};
export function createCinema(id,{canvas,status}){
 const entry=FILMS[id];if(!entry)throw new Error('Unknown film '+id);
 // One state per instance, avoiding shared caches between hero and laboratory.
 const scene={...entry},meta={...scene.meta,cinematic:true,formula:()=>last.formula||''};let p=meta.value,t=meta.duration*.12,source=meta.text||'',last={formula:'',note:''};
 return {meta,resize(){},setParameter(v){p=v;},reset(){t=0;},...(meta.text?{setText(v){source=v.slice(0,4000);}}:{}),
 seek(s){t=clamp(s,0,.999999)*meta.duration;},position(){return t/meta.duration;},chapter(){return Math.min(meta.chapters.length-1,Math.floor(t/meta.duration*meta.chapters.length));},readout(){return last;},
 render(dt,advance){if(advance)t=(t+dt)%meta.duration;const W=canvas.width,H=canvas.height;if(W<2||H<2)return;const ctx=canvas.getContext('2d');ctx.save();try{last=scene.draw(makeKit(ctx,W,H),p,t/meta.duration,source);status(last.status);}finally{ctx.restore();}},
 };
}
export const CINEMA_IDS=Object.keys(FILMS);
