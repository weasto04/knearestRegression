// Simple k-NN regression demo (vanilla JS)
const canvas = document.getElementById('plane');
const ctx = canvas.getContext('2d');
const DPR = window.devicePixelRatio || 1;

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * DPR);
  canvas.height = Math.floor(rect.height * DPR);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  draw();
}

window.addEventListener('resize', resizeCanvas);

// Controls
const nPointsInput = document.getElementById('nPoints');
const kInput = document.getElementById('kInput');
const regenBtn = document.getElementById('regen');
const clearPredBtn = document.getElementById('clearPred');



let points = []; // {x,y,val}
let neighbors = []; // indices of nearest neighbors for current query
let query = null; // {x,y,pred}

// Utility: random function-based plane
function labelFor(x, y) {
  // A smooth function of x,y normalized to a reasonable range
  // We'll use sin/cos + a gentle gradient
  const v = Math.sin(x * 0.06) * 12 + Math.cos(y * 0.04) * 8 + (x - 450) * 0.02 + (y - 300) * -0.015;
  return Number(v.toFixed(2));
}

function generatePoints(n) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const arr = [];
  for (let i = 0; i < n; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const val = labelFor(x, y);
    arr.push({x, y, val});
  }
  return arr;
}

function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

function predictAt(px, py, k) {
  const q = {x: px, y: py};
  const dists = points.map((p, i) => ({i, d: distance(p, q)}));
  dists.sort((a,b)=>a.d-b.d);
  const nearest = dists.slice(0, Math.max(1, Math.min(k, dists.length)));
  const sum = nearest.reduce((s, it)=> s + points[it.i].val, 0);
  const avg = Number((sum / nearest.length).toFixed(2));
  return {avg, nearest: nearest.map(n=>n.i)};
}

// Drawing
function draw() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0,0,w,h);

  // background grid subtle
  ctx.fillStyle = '#041025';
  ctx.fillRect(0,0,w,h);

  // draw points
  for (let i=0;i<points.length;i++){
    const p = points[i];
    drawLabeledPoint(p.x, p.y, p.val, '#88e1d8', 12);
  }

  // highlight neighbors if query
  if (query) {
    // draw lines and highlight neighbors
    ctx.lineWidth = 1.5;
    for (const ni of neighbors) {
      const p = points[ni];
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(200,240,230,0.7)';
      ctx.moveTo(query.x, query.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      drawLabeledPoint(p.x, p.y, p.val, '#ffde59', 14, '#000');
    }

    // draw query point with predicted label
    drawLabeledPoint(query.x, query.y, query.pred, '#ff7b7b', 16, '#000');
  }
}

function drawLabeledPoint(x,y,label, fill='#88e1d8', r=12, textColor='#042024'){
  ctx.beginPath();
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#022';
  ctx.lineWidth = 1;
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fill();
  ctx.stroke();

  // text
  ctx.fillStyle = textColor;
  ctx.font = `${Math.max(10, r-2)}px monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(label), x, y);
}

// Interaction
canvas.addEventListener('click', (ev)=>{
  const rect = canvas.getBoundingClientRect();
  const x = ev.clientX - rect.left;
  const y = ev.clientY - rect.top;
  const k = parseInt(kInput.value, 10) || 3;
  const res = predictAt(x,y,k);
  query = {x,y,pred:res.avg};
  neighbors = res.nearest;
  draw();
});

regenBtn.addEventListener('click', ()=>{
  const n = parseInt(nPointsInput.value,10)||100;
  points = generatePoints(n);
  query = null; neighbors = [];
  draw();
});

clearPredBtn.addEventListener('click', ()=>{ query=null; neighbors=[]; draw(); });

// initialize
function init(){
  // make sure canvas CSS size is used to set pixel size
  resizeCanvas();
  points = generatePoints(parseInt(nPointsInput.value,10));
  draw();
}

init();
