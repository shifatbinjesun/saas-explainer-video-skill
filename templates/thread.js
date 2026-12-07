// "The Thread": one shape that never cuts (motion-broll grammar).
// It morphs between an underline, a bar, a pill and a box, and lands on each spoken word.
// Every frame is computed from time alone (sums of closed-form springs), so seeking is deterministic.
(function(){
const E='#2F8BFF', W='#FFFFFF', NAVY='#0A1430', ROYAL='#1F49D8';
const q=k=>(typeof k==='number'||/^[0-9]/.test(k))?`[data-t="${k}"]`:k;
// [time, kind, targets, colour, textColourOnShape]
const S=[
 [5.24,'under',[5.3],E],[6.0,'hide'],
 [21.38,'pill',[21.42],E,W],[22.85,'hide'],
 [38.48,'pill',[38.54],E,W],[39.45,'hide'],
 [40.20,'under',['#moreW'],E],[41.0,'hide'],
 [56.20,'under',[56.26],E],[59.6,'rule',[],NAVY]
];
const SP={MORPH:[19,.86],FAST:[27,.9],SLOW:[15,.95],FADE:[22,1]};
function sp(x,[w,z]){if(x<=0)return 0;if(z>=1)return 1-(1+w*x)*Math.exp(-w*x);const wd=w*Math.sqrt(1-z*z);return 1-Math.exp(-z*w*x)*(Math.cos(wd*x)+z*w/wd*Math.sin(wd*x));}
function track(keys){return t=>{let v=keys[0][1],prev=keys[0][1];for(let i=1;i<keys.length;i++){const [ti,val,s]=keys[i];if(ti>t)break;v+=(val-prev)*(s?sp(t-ti,s):1);prev=val;}return v;};}
function abs(el){let x=0,y=0,n=el;while(n&&n.id!=='root'){x+=n.offsetLeft;y+=n.offsetTop;n=n.offsetParent;}return {x,y,w:el.offsetWidth,h:el.offsetHeight};}
function hex(c){const n=parseInt(c.slice(1),16);return [n>>16&255,n>>8&255,n&255];}
let G=null,lastLoaded=false;
function geo(st){
  const [,kind,tg]=st;
  if(kind==='rule')return {x1:360,x2:720,y1:786,y2:787.5,r:1,o:.16};
  const els=tg.map(k=>document.querySelector(q(k))).filter(Boolean);if(!els.length)return null;
  const bs=els.map(abs);const L=Math.min(...bs.map(b=>b.x)),R=Math.max(...bs.map(b=>b.x+b.w)),T=Math.min(...bs.map(b=>b.y)),B=Math.max(...bs.map(b=>b.y+b.h));
  const fs=parseFloat(getComputedStyle(els[els.length-1]).fontSize)||60;
  if(kind==='under'){const h=Math.max(4,Math.round(fs*.065));const y=B+Math.round(fs*.02);return {x1:L+fs*.02,x2:R-fs*.02,y1:y,y2:y+h,r:h/2,o:1};}
  if(kind==='bar')return {x1:L-34,x2:L-28,y1:T+fs*.12,y2:B-fs*.1,r:3,o:1};
  if(kind==='pill'){const y1=T+fs*.02,y2=B+fs*.03;return {x1:L-fs*.28,x2:R+fs*.28,y1,y2,r:(y2-y1)/2,o:1};}
  if(kind==='box')return {x1:L-fs*.34,x2:R+fs*.4,y1:T-fs*.12,y2:B+fs*.26,r:fs*.22,o:1};
}
function build(){
  const keys={x1:[],x2:[],y1:[],y2:[],r:[],o:[],cr:[],cg:[],cb:[]};let cur=null,hidden=true;
  const push=(k,t,v,s)=>keys[k].push([t,v,s]);
  // start hidden at the first target's left edge
  const g0=geo(S[0]);['x1','x2'].forEach(k=>push(k,0,g0.x1,null));push('y1',0,g0.y1,null);push('y2',0,g0.y2,null);push('r',0,g0.r,null);push('o',0,0,null);hex(S[0][3]).forEach((c,i)=>push(['cr','cg','cb'][i],0,c,null));
  S.forEach(st=>{const t=st[0];
    if(st[1]==='hide'){if(!cur)return;const cx=(cur.x1+cur.x2)/2;push('x1',t,cx,SP.SLOW);push('x2',t,cx,SP.FAST);push('o',t,0,SP.FADE);hidden=true;return;}
    const g=geo(st);if(!g)return;
    if(hidden){ // draw-on from the left edge: a step to a zero-width start, then grow
      ['x1','x2'].forEach(k=>push(k,t-.001,g.x1,null));push('y1',t-.001,g.y1,null);push('y2',t-.001,g.y2,null);push('r',t-.001,g.r,null);
      push('x2',t,g.x2,SP.MORPH);push('o',t,g.o,SP.FADE);
    }else{const right=(g.x1+g.x2)>(cur.x1+cur.x2);push('x1',t,g.x1,right?SP.SLOW:SP.FAST);push('x2',t,g.x2,right?SP.FAST:SP.SLOW);push('y1',t,g.y1,SP.MORPH);push('y2',t,g.y2,SP.MORPH);push('r',t,g.r,SP.MORPH);push('o',t,g.o,SP.FADE);}
    hex(st[3]).forEach((c,i)=>push(['cr','cg','cb'][i],t,c,SP.FADE));
    cur=g;hidden=false;});
  const f={};Object.keys(keys).forEach(k=>{keys[k].sort((a,b)=>a[0]-b[0]);f[k]=track(keys[k]);});
  // text colour swaps while a word rides on the shape
  const swaps=[];S.forEach((st,i)=>{if(st[4]){const nx=S[i+1]?S[i+1][0]:99;st[2].forEach(k=>{const el=document.querySelector(q(k));if(el)swaps.push({el,t0:st[0]+.1,t1:nx+.05,c:st[4]});});}});
  return {f,swaps};
}
window.buildThread=function(tl){
  const el=document.getElementById('thread');const proxy={v:0};
  const draw=t=>{const loaded=!document.fonts||document.fonts.status==='loaded';if(!G||(loaded&&!lastLoaded)){G=build();lastLoaded=loaded;}
    const f=G.f;const x1=f.x1(t),x2=f.x2(t),y1=f.y1(t),y2=f.y2(t),o=Math.max(0,Math.min(1,f.o(t)));
    el.style.left=Math.min(x1,x2).toFixed(2)+'px';el.style.top=y1.toFixed(2)+'px';el.style.width=Math.max(0,Math.abs(x2-x1)).toFixed(2)+'px';el.style.height=Math.max(0,y2-y1).toFixed(2)+'px';
    el.style.borderRadius=Math.max(0,f.r(t)).toFixed(2)+'px';el.style.opacity=o.toFixed(3);
    el.style.background=`rgb(${f.cr(t)|0},${f.cg(t)|0},${f.cb(t)|0})`;
    G.swaps.forEach(s=>{s.el.style.color='';});G.swaps.forEach(s=>{if(t>=s.t0&&t<s.t1)s.el.style.color=s.c;});};
  tl.to(proxy,{v:65,duration:65,ease:'none',immediateRender:true,onUpdate:()=>draw(proxy.v)},0);
  draw(0);
};
})();
