// Editorial cover illustrations, drawn on-device at the display's pixel density.
const palettes = {
  pillm: ['#dcece7', '#cfe5df', '#225952', '#679388', '#abc9be'],
  infra: ['#234ae2', '#365bea', '#d6e5ff', '#9bb8ff', '#102fbb'],
  kimi: ['#e7f0c7', '#dde9b8', '#1f513e', '#5b8051', '#bdd99c'],
  avalon: ['#ffdfcb', '#f4cfb8', '#733f32', '#a57250', '#ebb99d'],
  mcpp: ['#dce4fc', '#d2ddf4', '#3b4b82', '#7287b5', '#b5c2df'],
  local: ['#dcece7', '#cfe5df', '#285951', '#678a79', '#b5d3c9']
};

function paint(canvas) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const scale = Math.min(2.5, window.devicePixelRatio || 1);
  canvas.width = Math.round(rect.width * scale);
  canvas.height = Math.round(rect.height * scale);
  const g = canvas.getContext('2d');
  if (!g) return;
  const kind = canvas.dataset.art;
  const [bg, grid, ink, mid, shade] = palettes[kind] || palettes.local;
  const W = canvas.width, H = canvas.height;
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const small = rect.width < 160;
  const factor = small ? Math.min(W / 355,H / 190) : Math.min(W / 450, H / 245);
  g.setTransform(factor, 0, 0, factor, W / 2, H / 2);
  const rx = W / factor / 2, ry = H / factor / 2;
  function stroke(pts, color = ink, width = 1.3, fill = null, closed = false) {
    g.beginPath(); pts.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y));
    if (closed) g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (width) { g.lineWidth = width; g.strokeStyle = color; g.stroke(); }
  }
  function disc(x,y,r,fill) { g.beginPath(); g.arc(x,y,r,0,2*Math.PI); g.fillStyle=fill; g.fill(); }
  for (let x = -Math.ceil(rx / 14)*14; x<rx; x+=14)
    for (let y = -Math.ceil(ry / 14)*14; y<ry; y+=14) disc(x,y,.92,mid);
  function pt(x,y,z=0) { return [(x-y)*.89, (x+y)*.40-z+32]; }
  function plane(x,y,z,w,h,fill,color=ink,width=1.4) {
    stroke([pt(x,y,z),pt(x+w,y,z),pt(x+w,y+h,z),pt(x,y+h,z)],color,width,fill,true);
  }
  function block(x,y,z,w,h,depth,top) {
    const a=pt(x,y+h,z), b=pt(x+w,y+h,z), c=pt(x+w,y,z);
    stroke([a,b,pt(x+w,y+h,z-depth),pt(x,y+h,z-depth)],ink,1.15,shade,true);
    stroke([b,c,pt(x+w,y,z-depth),pt(x+w,y+h,z-depth)],ink,1.15,mid,true);
    plane(x,y,z,w,h,top);
  }
  if (kind === 'infra' || kind === 'pillm') {
    // A chip package on the signal plane. Offset traces and vias follow the same projection.
    for(let i=0;i<14;i++) {
      const p=-65+i*10;
      for(const sign of [-1,1]) {
        const start=sign*74, pivot=sign*(89+(i%4)*8), end=sign*(122+(i%5)*11);
        const path=[[p,start],[p,pivot],[p+sign*14,pivot+sign*14],[p+sign*14,end]];
        stroke(path.map(([x,y])=>pt(x,y,-7)),mid,1.1);
        const [x,y]=pt(p+sign*14,end,-7); disc(x,y,2.4,ink);
        stroke(path.map(([x,y])=>pt(y,x,-7)),mid,1.1);
      }
    }
    block(-72,-72,10,144,144,8,bg);
    for(let i=0;i<15;i++) {
      const p=-62+i*8.6;
      plane(p,66,12,4,11,mid,ink,.7); plane(66,p,12,11,4,mid,ink,.7);
    }
    block(-55,-55,30,110,110,11,bg);
    block(-43,-43,51,86,86,15,shade);
    for(let i=0;i<4;i++) for(let j=0;j<4;j++) {
      const x=-38+i*19.3,y=-38+j*19.3;
      plane(x,y,51.5,16,16,((i+j)%3 ? bg : mid),ink,.9);
      for(let k=3;k<15;k+=4) stroke([pt(x+k,y+2,51.5),pt(x+k,y+14,51.5)],ink,.52);
    }
  } else if (kind === 'kimi' || kind === 'avalon') {
    const nodes=kind==='kimi'? [[-105,-32],[0,-15],[45,-65],[95,-15],[50,42]] : [[-90,-5],[-35,-58],[-5,38],[45,-12],[92,36]];
    const positions=nodes.map(([x,y])=>[x*1.55,y*.92+3]);
    const edges=kind==='kimi'?[[0,1],[1,2],[1,3],[1,4]]:[[0,1],[0,2],[1,3],[2,3],[3,4],[2,4]];
    for(const [a,b] of edges) {
      const [x,y]=positions[a], [u,v]=positions[b], k=(u+x)/2;
      stroke([[x,y],[k-10,y],[k+10,v],[u,v]],ink,2);
    }
    positions.forEach(([x,y],i)=>{
      for(let l=0;l<(i===0?4:2);l++){
        const yy=y-l*5;
        stroke([[x-25,yy],[x,yy-13],[x+25,yy],[x,yy+13]],ink,1.3,l===0?shade:bg,true);
      }
      disc(x,y-(i===0?15:5),3.3,ink);
    });
  } else if (kind === 'mcpp') {
    // Two feasible frontiers in a small time/budget illustration.
    for(let i=0;i<6;i++){
      stroke([[-123,-57+i*22],[128,-57+i*22]],mid,.65);
      stroke([[-122+i*49,-64],[-122+i*49,64]],mid,.55);
    }
    const pts=[[-122,55],[-83,47],[-50,22],[-7,10],[34,-25],[78,-34],[120,-58]];
    stroke(pts,ink,3.2);
    pts.forEach(([x,y])=>{disc(x,y,6,ink);disc(x,y,3.1,bg);});
  } else {
    for(let i=0;i<3;i++) block(-58+i*8,-58-i*6,4+i*11,106,113,4,bg);
    for(let i=0;i<5;i++) stroke([pt(-25,-41+i*13,27),pt(33,-41+i*13,27)],ink,2);
  }
  if (small) return;
  const word=({pillm:'GPU CAPACITY',infra:'GPU QUEUE',kimi:'PARALLEL BRANCHES',avalon:'SHARED POLICY',mcpp:'TIME × BUDGET',local:'SOURCE NOTES'})[kind] || 'SOURCE NOTES';
  g.font='600 12px ui-monospace, monospace';
  const labelW=g.measureText(word).width;
  g.fillStyle=bg; g.fillRect(-rx+13,ry-32,labelW+14,21);
  g.fillStyle=ink; g.fillText(word,-rx+20,ry-17);
}
const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => entries.forEach(entry=>paint(entry.target))) : null;
export function drawCovers(container) {
  observer?.disconnect();
  container.querySelectorAll('canvas[data-art]').forEach(canvas=>{paint(canvas);observer?.observe(canvas);});
}
