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
  // Convert the 48 CSS colors once, outside of the animation loop.
  let pixels, ink;
  function palette() {
    const strip=document.createElement('canvas');
    strip.width=48;
    strip.height=1;
    const swatch=strip.getContext('2d');
    for (let i=0; i<48; i++) {
      const t = (i%16)/15;
      const hue = 198 + 53*t;
      const light = (night.matches?66:50) + 6*Math.cos(t*2*PI);
      const alpha = [0.8,0.32,0.61][Math.floor(i/16)];
      swatch.fillStyle = 'hsla('+hue+',96%,'+light+'%,'+alpha+')';
      swatch.fillRect(i,0,1,1);
    }
    ink=swatch.getImageData(0,0,48,1).data;
  }

  // Store the resting view once. Pointer motion then rotates around screen axes.
  for (const p of points) {
    for (let k=0; k<p.length; k+=4) {
      const x=p[k]*cos(-.44)+p[k+2]*sin(-.44);
      const z=p[k+2]*cos(-.44)-p[k]*sin(-.44);
      const y=p[k+1]*cos(.96)-z*sin(.96);
      p[k+2]=p[k+1]*sin(.96)+z*cos(.96);
      p[k]=x*cos(-.42)-y*sin(-.42);
      p[k+1]=x*sin(-.42)+y*cos(-.42);
    }
  }

  let yaw=0, pitch=0, aimYaw=0, aimPitch=0;
  let cursorX=.5, cursorY=.5, pressure=0, active=false;
  let request=0, lastFrame=0, drag=null, offsetX=0, offsetY=0;

  function paint() {
    if (!pixels) return;
    const w=canvas.width, h=canvas.height;
    const length=w/(3.89+.36*pressure);
    const data=pixels.data;
    data.fill(0);
    const ca=cos(pitch), sa=sin(pitch), cb=cos(yaw), sb=sin(yaw);
    const unit=(w/655)*(night.matches ? 1.12 : 1);
    const mx=cursorX*w, my=cursorY*h, radius2=(w*.16)**2;
    for (let i=0; i<points.length; i++) {
      const p=points[i];
      const red=ink[4*i], green=ink[4*i+1], blue=ink[4*i+2], alpha=ink[4*i+3];
      for (let k=0; k<p.length; k+=4) {
        const x=p[k]*cb+p[k+2]*sb;
        const z=p[k+2]*cb-p[k]*sb;
        const y=p[k+1]*ca-z*sa;
        const depth=p[k+1]*sa+z*ca;
        const scale=length*(1+.068*depth);
        const d=unit*p[k+3]*(1.57+.43*depth);
        let px=w*.49+x*scale*1.075;
        let py=h*.49+y*scale;
        // A smooth local displacement, stronger on the near side of the surface.
        const dx=px-mx, dy=py-my;
        const r2=dx*dx+dy*dy;
        if (pressure && r2<radius2) {
          const falloff=1-r2/radius2;
          const push=pressure*falloff*falloff*(.73+.23*depth);
          px+=dx*push;
          py+=dy*push;
        }
        // Blend subpixel coverage into one reusable buffer instead of issuing
        // a canvas draw call for every particle. Keep the background transparent.
        const l=px-d*.5, t=py-d*.5, r=l+d, b=t+d;
        if (l<0 || t<0 || r>w || b>h) continue;
        for (let row=Math.floor(t);row<b;row++) {
          const opacity=alpha*(Math.min(row+1,b)-Math.max(row,t));
          for (let col=Math.floor(l);col<r;col++) {
            const at=(row*w+col)*4;
            const a=opacity*(Math.min(col+1,r)-Math.max(col,l));
            const combined=a+data[at+3]*(1-a/255);
            const mix=a/combined;
            data[at]+=(red-data[at])*mix;
            data[at+1]+=(green-data[at+1])*mix;
            data[at+2]+=(blue-data[at+2])*mix;
            data[at+3]=combined;
          }
        }
      }
    }
    ctx.putImageData(pixels,0,0);
  }

  function schedule() {
    if (!request) request=requestAnimationFrame(frame);
  }
  function frame(now) {
    request=0;
    const dt=lastFrame ? now-lastFrame : 16;
    lastFrame=now;
    const ease=1-Math.exp(-dt/(drag ? 48 : active ? 86 : 155));
    yaw+=(aimYaw-yaw)*ease;
    pitch+=(aimPitch-pitch)*ease;
    pressure+=(Number(active)-pressure)*ease;
    if (Math.abs(aimYaw-yaw)+Math.abs(aimPitch-pitch)+Math.abs(Number(active)-pressure)>.001) {
      schedule();
    } else {
      yaw=aimYaw;
      pitch=aimPitch;
      pressure=Number(active);
      lastFrame=0;
    }
    paint();
  }
  function resize() {
    const ratio=Math.min(2.5,Math.max(1.5,window.devicePixelRatio || 1));
    const w=Math.round(canvas.clientWidth*ratio), h=Math.round(canvas.clientHeight*ratio);
    if (!w || !h || (pixels && canvas.width===w && canvas.height===h)) return;
    canvas.width=w;
    canvas.height=h;
    pixels=ctx.createImageData(w,h);
    paint();
  }

  // The visible surface occupies about three quarters of the canvas.
  const hover = value => sin(Math.max(-1, Math.min(1,(value-.5)/.43))*PI/2);
  function track(event) {
    if (motion.matches || !event.isPrimary || (drag && event.pointerId!==drag.id)) return;
    const box=canvas.getBoundingClientRect();
    cursorX=(event.clientX-box.left)/box.width;
    cursorY=(event.clientY-box.top)/box.height;
    active=true;
    if (drag) {
      aimYaw=drag.yaw+(cursorX-drag.x)*tau;
      aimPitch=drag.pitch-(cursorY-drag.y)*PI;
    } else {
      aimYaw=offsetX+hover(cursorX)*1.18;
      aimPitch=offsetY-hover(cursorY)*.88;
    }
    schedule();
  }
  function rest() {
    if (!active) return;
    active=false;
    drag=null;
    // Return by the shortest route, even after multiple spins.
    yaw-=Math.round(yaw/tau)*tau;
    pitch-=Math.round(pitch/tau)*tau;
    aimYaw=aimPitch=offsetX=offsetY=0;
    schedule();
  }
  canvas.addEventListener('pointermove',track);
  canvas.addEventListener('pointerdown',event=>{
    if (motion.matches || !event.isPrimary || event.button!==0 || drag) return;
    track(event);
    canvas.setPointerCapture(event.pointerId);
    drag={id:event.pointerId, x:cursorX, y:cursorY, yaw, pitch};
    aimYaw=yaw;
    aimPitch=pitch;
  });
  canvas.addEventListener('pointerup',event=>{
    if (event.pointerId!==drag?.id) return;
    track(event);
    drag=null;
    if (event.pointerType==='touch' || cursorX<0 || cursorX>1 || cursorY<0 || cursorY>1) {
      rest();
      return;
    }
    // Carry the drag into hover without a snap on release.
    offsetX=aimYaw-hover(cursorX)*1.18;
    offsetY=aimPitch+hover(cursorY)*.88;
  });
  canvas.addEventListener('pointerleave',event=>{ if (event.isPrimary && !drag) rest() });
  canvas.addEventListener('lostpointercapture',event=>{ if (event.pointerId===drag?.id) rest() });
  canvas.addEventListener('pointercancel',event=>{ if (event.isPrimary) rest() });
  window.addEventListener('blur',rest);

  motion.addEventListener('change',()=>{
    rest();
    cancelAnimationFrame(request);
    request=lastFrame=yaw=pitch=pressure=0;
    paint();
  });
  night.addEventListener('change',()=>{ palette(); paint() });
  palette();
  resize();
  new ResizeObserver(resize).observe(canvas);
})();
