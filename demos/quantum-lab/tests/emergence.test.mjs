/* Run from any directory with Node >=22: node demos/quantum-lab/tests/emergence.test.mjs */
import assert from 'node:assert/strict';
import {createEmergence} from '../maths-in-motion/experiments/emergence.js';
const canvas={width:960,height:540,getContext:()=>({})};
const run=(id,p,steps)=>{
 const m=createEmergence(id,{canvas});m.setParameter(p);m.reset();const init=m.measure();
 for(let i=0;i<steps;i++)m.step();
 const result=m.measure();assert(result.values.every(v=>Number.isFinite(v)&&v>=0&&v<=1.000000001));
 m.reset();assert.deepEqual(m.measure(),init);for(let i=0;i<steps;i++)m.step();assert.deepEqual(m.measure(),result);
 return result.values;
};
const kl=run('kuramoto',0,900),kh=run('kuramoto',3.5,900);assert(kh[0]>.8&&kh[0]>kl[0]+.4);
const fl=run('flocking',0,900),fh=run('flocking',4,900);assert(fh[0]>fl[0]+.4);
const il=run('ising',1.5,240),ih=run('ising',4,240);assert(il[1]>ih[1]+.15);
const cl=run('cascades',.15,48),ch=run('cascades',.65,48);assert(cl[0]>.8&&ch[0]<.3);
console.log('PASS four finite models, bounded metrics, reproducible resets and parameter contrasts', {kl,kh,fl,fh,il,ih,cl,ch});
