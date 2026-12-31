// Original visual language: graphite, luminous cyan, amber, rose and fine construction lines.
export const C={bg:'#08121d',panel:'#0b1724',grid:'#2e4352',ink:'#ecf5f3',muted:'#9bb2bf',cyan:'#70f0df',gold:'#ffd08a',rose:'#ef91a8',blue:'#8cbafa',purple:'#beabff'};
export const TAU=2*Math.PI,clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=clamp(t);return t*t*(3-2*t)}, seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
export const rnd=i=>((Math.sin(i*12.9898+7.13)*43758.5453)%1+1)%1;
export const fmt=(v,n=2)=>Number(v).toFixed(n);
export const heat=t=>{t=clamp(t);const a=t<.5?[36,117,185]:[87,223,203],b=t<.5?[87,223,203]:[255,160,91],k=t<.5?t*2:(t-.5)*2;return 'rgb('+a.map((x,i)=>Math.round(mix(x,b[i],k))).join(',')+')'};
export function makeKit(ctx,W,H){
 const portrait=W/H<1.38,d=portrait?460:960,h=H/W*d;ctx.setTransform(W/d,0,0,W/d,0,0);
 // W,H are device-independent but target may be hiDPI; caller passes actual canvas pixels.
 const Wd=d,Hd=h;
 const line=(a,b,col=C.grid,width=1,dash=[])=>{ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(...a);ctx.lineTo(...b);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([])};
 const path=(pts,col=C.cyan,width=1.6,dash=[])=>{if(pts.length<2)return;ctx.beginPath();ctx.setLineDash(dash);ctx.moveTo(...pts[0].slice(0,2));for(const p of pts.slice(1))ctx.lineTo(...p.slice(0,2));ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([])};
 const polygon=(pts,fill,stroke,width=1)=>{ctx.beginPath();ctx.moveTo(...pts[0]);pts.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}};
 const circle=(p,r,fill,stroke,width=1)=>{ctx.beginPath();ctx.arc(...p,Math.max(0,r),0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}};
 const text=(s,x,y,opts={})=>{ctx.font=(Number(opts.weight)>=600?'bold':'normal')+' '+(opts.size||15)+'px '+(opts.math?'serif':'sans-serif');ctx.fillStyle=opts.color||C.ink;ctx.textAlign=opts.align||'left';ctx.textBaseline='middle';let str=String(s);if(Number.isFinite(opts.max)&&ctx.measureText(str).width>opts.max){while(str.length>1&&ctx.measureText(str+'…').width>opts.max)str=str.slice(0,-1);str+='…';}ctx.fillText(str,x,y)};
 const arrow=(a,b,col=C.cyan,width=1.7)=>{line(a,b,col,width);const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),r=8;polygon([b,[b[0]-r*Math.cos(angle-.45),b[1]-r*Math.sin(angle-.45)],[b[0]-r*Math.cos(angle+.45),b[1]-r*Math.sin(angle+.45)]],col)};
 const glow=(p,r,col)=>{const g=ctx.createRadialGradient(...p,0,...p,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');circle(p,r,g);circle(p,r*.17,C.ink)};
 const rect=(x,y,w,h,fill,stroke,r=8)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke()}};
 const panel=(a,title,sub)=>{rect(a.x,a.y,a.w,a.h,C.panel,'#263b4a',10);text(title,a.x+14,a.y+20,{color:C.ink,size:15,weight:'650',max:a.w-28});if(sub)text(sub,a.x+14,a.y+33,{color:C.muted,size:11,max:a.w-28})};
 ctx.fillStyle=C.bg;ctx.fillRect(0,0,d,h);
 const gap=12,pad=12;
 let main,side;
 if(portrait){let mh=(h-3*pad)*.58;main={x:pad,y:pad,w:d-2*pad,h:mh};side={x:pad,y:pad+mh+gap,w:d-2*pad,h:h-mh-3*pad};}
 else {let mw=(d-3*pad)*.65;main={x:pad,y:pad,w:mw,h:h-2*pad};side={x:pad+mw+gap,y:pad,w:d-mw-3*pad,h:h-2*pad};}
 const area=(p,top=58,bottom=22,left=20,right=20)=>({x:p.x+left,y:p.y+top,w:p.w-left-right,h:Math.max(1,p.h-top-bottom)});
 const xy=(a,x,y)=>[a.x+x*a.w,a.y+(1-y)*a.h];
 const inClip=(a,fn)=>{ctx.save();ctx.beginPath();ctx.rect(a.x,a.y,a.w,a.h);ctx.clip();try{fn()}finally{ctx.restore()}};
 // Rectangular chart with actual numeric coordinates, one shared vertical cursor.
 const chart=(p,opts)=>{panel(p,opts.title,opts.sub);const a=area(p,66,47,46,16),[xmin,xmax]=opts.x,[ymin,ymax]=opts.y, map=(x,y)=>xy(a,(x-xmin)/(xmax-xmin),(y-ymin)/(ymax-ymin));for(let i=0;i<5;i++){const f=i/4,[gx,gy]=xy(a,f,f);line([gx,a.y],[gx,a.y+a.h],C.grid,.7);line([a.x,gy],[a.x+a.w,gy],C.grid,.7);text(fmt(mix(xmin,xmax,f),opts.xdigits??1),gx,a.y+a.h+14,{color:C.muted,size:10,align:'center'});text(fmt(mix(ymin,ymax,f),opts.ydigits??1),a.x-7,gy,{color:C.muted,size:10,align:'right'});}
 inClip(a,()=>{for(const s of opts.series||[])path(s.pts.map(([x,y])=>map(x,y)),s.color,2.1,s.dash||[]);if(opts.cursor!==undefined){const x=map(opts.cursor,ymin)[0];line([x,a.y],[x,a.y+a.h],C.ink,1,[3,4]);}for(const m of opts.markers||[])circle(map(m.x,m.y),4,m.color||C.ink,C.bg,1);});
 if(opts.xlabel)text(opts.xlabel,a.x+a.w/2,p.y+p.h-13,{size:11,color:C.muted,align:'center'});return {a,map};};
 const legend=(items,p,y)=>{let x=p.x+14;items.forEach(([col,label])=>{circle([x+3,y],3,col);text(label,x+12,y,{color:C.muted,size:11,max:p.w/items.length-15});x+=p.w/items.length;});};
 return {ctx,W:d,H:h,portrait,main,side,line,path,polygon,circle,text,arrow,glow,rect,panel,area,xy,inClip,chart,legend};
}
export function sphere(k,p,r,color=C.cyan){const {ctx,circle}=k,g=ctx.createRadialGradient(p[0]-r*.35,p[1]-r*.4,0,...p,r);g.addColorStop(0,'#ffffff');g.addColorStop(.24,color);g.addColorStop(1,'#182937');circle(p,r,g,'#c7e9ef55',.7)}
export function rk4(state,step,deriv){const a=deriv(state),b=deriv(state.map((v,i)=>v+step*a[i]/2)),c=deriv(state.map((v,i)=>v+step*b[i]/2)),d=deriv(state.map((v,i)=>v+step*c[i]));return state.map((v,i)=>v+step*(a[i]+2*b[i]+2*c[i]+d[i])/6)}
