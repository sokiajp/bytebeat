class DrawAreaFunction {
  constructor(){
    this.canvas = document.querySelector('#area-chart');
    this.ctx = this.canvas.getContext('2d');
    this.initial = new Array(11).fill(1);
    this.areas = [...this.initial];
    this.active = -1;
    this.pad = { left: 54, right: 20, top: 18, bottom: 32 };
    this.maxArea = 5;
  }
  dimensions() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = Math.round(rect.width * dpr), height = Math.round(rect.height * dpr);
    if (this.canvas.width !== width || this.canvas.height !== height) { this.canvas.width = width; this.canvas.height = height; }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { width: rect.width, height: rect.height };
  }
  coords(index, value, width, height) {
    const x = this.pad.left + index / (this.areas.length - 1) * (width - this.pad.left - this.pad.right);
    const y = height - this.pad.bottom - value / this.maxArea * (height - this.pad.top - this.pad.bottom);
    return { x, y };
  }
  draw() {
    const { width, height } = this.dimensions();
    this.ctx.clearRect(0, 0, width, height);
    this.ctx.font = '11px "DM Sans", "Noto Sans JP", sans-serif';
    for (let tick = 0; tick <= this.maxArea; tick++) {
      const y = height - this.pad.bottom - tick / this.maxArea * (height - this.pad.top - this.pad.bottom);
      this.ctx.strokeStyle = tick === 0 ? '#cbd8d1' : '#edf1ee'; this.ctx.lineWidth = 1;
      this.ctx.beginPath(); this.ctx.moveTo(this.pad.left, y); this.ctx.lineTo(width - this.pad.right, y); this.ctx.stroke();
      this.ctx.fillStyle = '#87928d'; this.ctx.textAlign = 'right'; this.ctx.textBaseline = 'middle';
      this.ctx.fillText(String(tick), this.pad.left - 12, y);
    }
    this.ctx.save(); this.ctx.translate(15, height / 2); this.ctx.rotate(-Math.PI / 2);
    this.ctx.fillStyle = '#65736d'; this.ctx.textAlign = 'center'; this.ctx.fillText('断面積（相対値）', 0, 0); this.ctx.restore();
    const points = this.areas.map((v, i) => this.coords(i, v, width, height));
    this.ctx.beginPath(); points.forEach((p, i) => i ? this.ctx.lineTo(p.x, p.y) : this.ctx.moveTo(p.x, p.y));
    this.ctx.lineTo(points.at(-1).x, height - this.pad.bottom); this.ctx.lineTo(points[0].x, height - this.pad.bottom); this.ctx.closePath();
    this.ctx.fillStyle = 'rgba(21,124,104,.10)'; this.ctx.fill();
    this.ctx.beginPath(); points.forEach((p, i) => i ? this.ctx.lineTo(p.x, p.y) : this.ctx.moveTo(p.x, p.y));
    this.ctx.strokeStyle = '#157c68'; this.ctx.lineWidth = 2.5; this.ctx.lineJoin = 'round'; this.ctx.stroke();
    points.forEach((p, i) => {
      this.ctx.beginPath(); this.ctx.arc(p.x, p.y, i === this.active ? 7 : 5.5, 0, Math.PI * 2);
      this.ctx.fillStyle = i === this.active ? '#fff' : '#157c68'; this.ctx.fill(); this.ctx.strokeStyle = '#157c68'; this.ctx.lineWidth = 2; this.ctx.stroke();
    });
  }
  pointerPosition(event) {
    const rect = this.canvas.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top, width: rect.width, height: rect.height };
  }
  run(callback){
    this.canvas.addEventListener('pointerdown', event => {
      const p = this.pointerPosition(event);
      const closest = this.areas.map((v, i) => { const q = this.coords(i, v, p.width, p.height); return { i, d: Math.hypot(q.x - p.x, q.y - p.y) }; }).sort((a, b) => a.d - b.d)[0];
      if (closest && closest.d < 24) { this.active = closest.i; this.canvas.setPointerCapture(event.pointerId); this.draw(); }
    });
    this.canvas.addEventListener('pointermove', event => {
      if (this.active < 0) return;
      const p = this.pointerPosition(event), graphHeight = p.height - this.pad.top - this.pad.bottom;
      this.areas[this.active] = Math.max(0, Math.min(this.maxArea, (p.height - this.pad.bottom - p.y) / graphHeight * this.maxArea)); this.draw();
    });
    const release = () =>  { 
      this.active = -1;
      this.draw(); 
// console.log(this.areas);
callback(this.areas);
    };
      // アロー関数だと thisを引き継ぐ
      // function release だと引き継がない
    this.canvas.addEventListener('pointerup', release);
    this.canvas.addEventListener('pointercancel', release);
    document.querySelector('#reset').addEventListener('click', () => { 
      this.areas = [...this.initial]; 
      release();
    });
    // new ResizeObserver(this.draw).observe(this.canvas);
    
    this.draw();
  }
}

function main(){
  draw_area = new DrawAreaFunction();
  draw_area.run();
}
