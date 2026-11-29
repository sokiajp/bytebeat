// (() => {
  const canvas = document.querySelector('#area-chart');
  const ctx = canvas.getContext('2d');
  // const initial = [1.8, 2.5, 2.2, 1.6, 1.0, 0.65, 0.82, 1.25, 1.75, 2.35, 2.8];
  const initial = new Array(22).fill(1);
  let areas = [...initial];
  let active = -1;
  const pad = { left: 54, right: 20, top: 18, bottom: 32 };
  const maxArea = 5;

  function dimensions() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.round(rect.width * dpr), height = Math.round(rect.height * dpr);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { width: rect.width, height: rect.height };
  }
  function coords(index, value, width, height) {
    const x = pad.left + index / (areas.length - 1) * (width - pad.left - pad.right);
    const y = height - pad.bottom - value / maxArea * (height - pad.top - pad.bottom);
    return { x, y };
  }
  function draw() {
    const { width, height } = dimensions();
    ctx.clearRect(0, 0, width, height);
    ctx.font = '11px "DM Sans", "Noto Sans JP", sans-serif';
    for (let tick = 0; tick <= maxArea; tick++) {
      const y = height - pad.bottom - tick / maxArea * (height - pad.top - pad.bottom);
      ctx.strokeStyle = tick === 0 ? '#cbd8d1' : '#edf1ee'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(width - pad.right, y); ctx.stroke();
      ctx.fillStyle = '#87928d'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
      ctx.fillText(String(tick), pad.left - 12, y);
    }
    ctx.save(); ctx.translate(15, height / 2); ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#65736d'; ctx.textAlign = 'center'; ctx.fillText('断面積（相対値）', 0, 0); ctx.restore();
    const points = areas.map((v, i) => coords(i, v, width, height));
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.lineTo(points.at(-1).x, height - pad.bottom); ctx.lineTo(points[0].x, height - pad.bottom); ctx.closePath();
    ctx.fillStyle = 'rgba(21,124,104,.10)'; ctx.fill();
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
    ctx.strokeStyle = '#157c68'; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    points.forEach((p, i) => {
      ctx.beginPath(); ctx.arc(p.x, p.y, i === active ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = i === active ? '#fff' : '#157c68'; ctx.fill(); ctx.strokeStyle = '#157c68'; ctx.lineWidth = 2; ctx.stroke();
    });
  }
  function pointerPosition(event) {
    const rect = canvas.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top, width: rect.width, height: rect.height };
  }
  canvas.addEventListener('pointerdown', event => {
    const p = pointerPosition(event);
    const closest = areas.map((v, i) => { const q = coords(i, v, p.width, p.height); return { i, d: Math.hypot(q.x - p.x, q.y - p.y) }; }).sort((a, b) => a.d - b.d)[0];
    if (closest && closest.d < 24) { active = closest.i; canvas.setPointerCapture(event.pointerId); draw(); }
  });
  canvas.addEventListener('pointermove', event => {
    if (active < 0) return;
    const p = pointerPosition(event), graphHeight = p.height - pad.top - pad.bottom;
    areas[active] = Math.max(0, Math.min(maxArea, (p.height - pad.bottom - p.y) / graphHeight * maxArea)); draw();
  });
  function release() { active = -1; draw(); }
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  document.querySelector('#reset').addEventListener('click', () => { areas = [...initial]; release(); });
  new ResizeObserver(draw).observe(canvas);
  draw();
// })();
