'use strict';

// A folded torus sampled along spiral paths. Every point lives in 3D.
// Grouping by ink keeps the cost of a frame independent of the number of colors per point.
(() => {
  const canvas = document.getElementById('field');
  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.parentElement.hidden = true; return; }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const night = matchMedia('(prefers-color-scheme: dark)');
  const {sin,cos,PI} = Math;
  const tau = PI*2;
  let seed = 13;
  function rand() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed/4294967296;
  }
  function noise() { return (rand()+rand()+rand()-1.5)*2 }
  const groups = Array.from({length:48}, () => []);
  const add = (i,x,y,z,r) => groups[i].push(x,y,z,r);
  const rows = 114, count = 344;
  for (let j=0;j<rows;j++) {
    for (let k=0;k<count;k++) {
      const u = (k+j*.26)/count*tau, v = j/rows*tau + 2*u;
      const width = .405+.125*cos(3*u+.4)+.048*sin(2*u);
      const r = 1 + .105*cos(3*u) + width*cos(v);
      const x = r*cos(u);
      const y = r*sin(u);
      const z = .51*sin(3*u+.35) + width*sin(v)*1.12;
      const tint = Math.min(15,Math.max(0,Math.floor(7.7+5*x-2*z+1.8*sin(v))));
      const size = (.84+.35*sin(v+1.4)+rand()*.26);
      add(tint,x,y,z,size);
      if (rand() < .43) {
        const s = .018 + rand()**3*.17;
        add(16+tint, x+noise()*s, y+noise()*s, z+noise()*s, size*(.32+rand()*.65));
      }
      if (rand() < .045) {
        const s = .24*rand();
        add(32+tint, x+noise()*s, y+noise()*s, z+noise()*s, .5+rand()**3*1.7);
      }
    }
  }
  const points = groups.map(group => Float32Array.from(group));
  const ink = [];
  function palette() {
    for (let i=0; i<48; i++) {
      const t = (i%16)/15;
      const hue = 198 + 53*t;
      const light = (night.matches?66:50) + 6*Math.cos(t*2*PI);
      const alpha = [0.8,0.32,0.61][Math.floor(i/16)];
      ink[i] = 'hsla('+hue+',96%,'+light+'%,'+alpha+')';
    }
  }
  let yaw=0, pitch=0, targetX=0, targetY=0, request=0;
  function paint() {
    const w = canvas.width, h = canvas.height, length = w/3.89;
    const a = .96+pitch, b=-.44+yaw, c=-.42;
    const ca=cos(a), sa=sin(a), cb=cos(b), sb=sin(b), cc=cos(c), sc=sin(c);
    const unit = (w/655) * (night.matches ? 1.12 : 1);
    ctx.clearRect(0,0,w,h);
    for (let i=0; i<points.length; i++) {
      const p = points[i];
      ctx.fillStyle=ink[i];
      for (let k=0; k<p.length; k+=4) {
        const x=p[k]*cb+p[k+2]*sb;
        const z=p[k+2]*cb-p[k]*sb;
        const y=p[k+1]*ca-z*sa;
        const depth=p[k+1]*sa+z*ca;
        const scale=length*(1+.068*depth);
        const d=unit*p[k+3]*(1.57+.43*depth);
        const px=w*.49+(x*cc-y*sc)*scale*1.075;
        const py=h*.49+(x*sc+y*cc)*scale;
        ctx.fillRect(px-d*.5,py-d*.5,d,d);
      }
    }
  }
  function frame() {
    request=0;
    yaw += (targetX-yaw)*.17;
    pitch += (targetY-pitch)*.17;
    paint();
    if (Math.abs(targetX-yaw) + Math.abs(targetY-pitch) > .001) request=requestAnimationFrame(frame);
  }
  function move(x,y) {
    targetX=x;
    targetY=y;
    if (!request) request=requestAnimationFrame(frame);
  }
  function resize() {
    const ratio = Math.min(2.5,Math.max(1.5,window.devicePixelRatio || 1));
    canvas.width=Math.round(canvas.clientWidth*ratio);
    canvas.height=Math.round(canvas.clientHeight*ratio);
    paint();
  }
  function reset() {
    if (request) cancelAnimationFrame(request);
    request=yaw=pitch=targetX=targetY=0;
    palette();
    resize();
  }
  canvas.addEventListener('pointermove', event => {
    if (motion.matches) return;
    const box=canvas.getBoundingClientRect();
    move(((event.clientX-box.left)/box.width-.5)*.88, ((event.clientY-box.top)/box.height-.5)*.72);
  });
  for (const type of ['pointerleave','pointercancel']) canvas.addEventListener(type,()=>move(0,0));
  night.addEventListener('change', reset);
  motion.addEventListener('change', reset);
  reset();
  new ResizeObserver(resize).observe(canvas);
})();
