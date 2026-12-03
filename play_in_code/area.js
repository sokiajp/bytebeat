class TractParameter {
  constructor() {
    this.parameterNames = ['l1','l2','l3','l4','l5','l6','l7','l8','d1','d2','alpha','xc','yc','r0','xt','yt'];
    this.value_default = [2,2,4,2,4,3,1,1.5,0.7,1.5, Math.atan(2), 1,1,2,6,1];
    this.value_min = [0,0,0,0,0,0,0,0,0, 0,0,0, -2,-2,0, 0,0];
    this.value_max = [10,10,10,10,10,10,10,10, 2,4,Math.PI/2, 10,10,10, 10,10];
    this.parameterNames.forEach((key, i) => {
        this[key] = this.value_default[i];
    });

  }

  create_slider(name, min, max, step, value) {
    const sliders = document.getElementById("sliders");

    const div = document.createElement("div");
    div.className = "slider";

    const label = document.createElement("label");
    label.textContent = name;
    const input = document.createElement("input");
    input.id = name;
    input.type = "range";
    input.min = min;
    input.max = max;
    input.step = name === "alpha" ? "any" : step;
    input.value = value;
    sliders.appendChild(label);
    sliders.appendChild(input);
    sliders.appendChild(div);
  }
  create_sliders() {
    const step = 0.1;
    for (let i=0; i<this.parameterNames.length; i++) {
      this.create_slider(this.parameterNames[i], this.value_min[i], this.value_max[i], step, this.value_default[i]);
    }
  }

    calc() {
    this.O = { x: 0, y: 0 };

    this.Ppalate_back = { x: this.l4 - this.d2, y: this.l3 };
    this.Puvula = { x: this.Ppalate_back.x - this.l4 * Math.sin(this.alpha), y: this.Ppalate_back.y - this.l4 * Math.cos(this.alpha) };
    this.Ppalate_front = { x: this.Ppalate_back.x + this.l5, y: this.Ppalate_back.y };
    this.Pteeth_high = { x: this.Ppalate_front.x + this.l6, y: this.Ppalate_front.y - this.l8 };
    this.Plip_high = { x: this.Pteeth_high.x + this.l7, y: this.Pteeth_high.y };

    this.Pjaw = { x: this.Ppalate_front.x, y: 0 };
    this.Pteeth_low = { x: this.Pteeth_high.x, y: this.l8 };
    this.Plip_low = { x: this.Plip_high.x, y: this.Pteeth_low.y };

    this.Q0 = { x: -this.d1, y: -this.l1 - this.l2 };
    this.Q1 = { x: -this.d1, y: -this.l2 };
    this.Q2 = { x: -this.d2, y: -this.l2 };
    this.Q3 = { x: -this.d2, y: this.Ppalate_back.y };
    this.Q4 = { x: 0, y: -this.l1 - this.l2 };

    this.C = { x: this.xc, y: this.yc };
    this.Ptip = { x: this.xt, y: this.yt };

    this.P0 = { x: this.xc - this.r0, y: this.yc}
    this.P1 = this.tangentPoints(this.C, this.r0, this.Ptip);
    this.P2 = {
            x: this.Ptip.x,
            y: this.Pjaw.y
                + (this.Pteeth_low.y - this.Pjaw.y)
                / (this.Pteeth_low.x - this.Pjaw.x)
                * (this.Ptip.x - this.Pjaw.x)
        };

  }
  tangentPoints(C, r, P) {
      const x_cp = P.x - C.x;
      const y_cp = P.y - C.y;
      const d_cp = Math.sqrt(x_cp ** 2 + y_cp ** 2);

      if (d_cp <= r) return [];
      // P が 円の内部 なら null を返す

      const ratio = r / d_cp;
      const y_q = ratio ** 2 * y_cp + ratio * Math.abs(x_cp)* Math.sqrt(1 - ratio ** 2);

      const tangent_point = {
          x: C.x + (r ** 2 - y_cp * y_q) / x_cp,
          y: C.y + y_q
      };
      if (tangent_point.x < C.x){
        return {x: C.x, y: C.y + r};
      } else {
        return tangent_point;
      }
  }
}

// https://developer.mozilla.org/ja/docs/Learn_web_development/Extensions/Client-side_APIs/Drawing_graphics
class Graphic {
  constructor() {
    this.canvas = document.getElementById("canvas");
    this.ctx = canvas.getContext("2d");
    // const width = (canvas.width = window.innerWidth / 2);
    // const height = (canvas.height = window.innerHeight / 2);
    this.scale = 40;
    this.originX = this.scale * 3;
    this.originY = this.scale * 5;
  }

  screen(p) {
    return {
      x: this.originX + p.x * this.scale,
      y: this.originY - p.y * this.scale
    };
  }

  line(A, B, color = "#333", width = 2) {
    const a = this.screen(A);
    const b = this.screen(B);

    this.ctx.beginPath();
    this.ctx.moveTo(a.x, a.y);
    this.ctx.lineTo(b.x, b.y);
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = width;
    this.ctx.stroke();
  }

  point(P, label, color = "#222") {
    const p = this.screen(P);

    this.ctx.beginPath();
    this.ctx.arc(p.x, p.y, 4, 0, 2 * Math.PI);
    this.ctx.fillStyle = color;
    this.ctx.fill();

    this.ctx.fillStyle = color;
    this.ctx.font = "14px sans-serif";
    this.ctx.fillText(label, p.x + 7, p.y - 7);
  }

  circle(C, r) {
    const c = this.screen(C);
    this.ctx.beginPath();
    this.ctx.arc(c.x, c.y, r * this.scale, 0, 2 * Math.PI);
    this.ctx.strokeStyle = "#2878b5";
    this.ctx.lineWidth = 2;
    this.ctx.stroke();
  }

  drawGrid(color = "#ccc") {
    const cellSize = this.scale
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 1;

    // 1pxの線をくっきり描画するため +0.5 ずらす
    for (let x = 0; x <= canvas.width; x += cellSize) {
        this.ctx.beginPath();
        this.ctx.moveTo(x + 0.5, 0);
        this.ctx.lineTo(x + 0.5, canvas.height);
        this.ctx.stroke();
    }

    for (let y = 0; y <= canvas.height; y += cellSize) {
        this.ctx.beginPath();
        this.ctx.moveTo(0, y + 0.5);
        this.ctx.lineTo(this.canvas.width, y + 0.5);
        this.ctx.stroke();
    }
  }
  draw(tr){
    // tr = this.tr;
    this.drawGrid();
      
    this.line(tr.Q0,tr.Q1);
    this.line(tr.Q1,tr.Q2);
    this.line(tr.Q2,tr.Q3);
    this.line(tr.O,tr.Q4);

    this.line(tr.Puvula, tr.Ppalate_back);
    this.line(tr.Ppalate_back, tr.Ppalate_front);
    this.line(tr.Ppalate_front, tr.Pteeth_high);
    this.line(tr.Pteeth_high, tr.Plip_high);

    this.line(tr.O, tr.Pjaw);
    this.line(tr.Pjaw, tr.Pteeth_low);
    this.line(tr.Pteeth_low, tr.Plip_low);

    this.circle(tr.C, tr.r0);
    this.line(tr.O, tr.P0);
    // this.line(tr.P1, tr.Ptip, "#d33", 2.5);
    this.line(tr.P1, tr.Ptip);
    this.line(tr.P2, tr.Ptip);
    // this.line(
    //   tr.Ptip,
    //   { x: tr.Ptip.x, y: tr.Ptip.y - 3 },
    //   "#d33"
    // );

    this.point(tr.Q0, "Q0");
    this.point(tr.Q1, "Q1");
    this.point(tr.Q2, "Q2");
    this.point(tr.Q3, "Q3");
    this.point(tr.Q4, "Q4");

    this.point(tr.O, "O");
    this.point(tr.Puvula, "Pu");
    this.point(tr.Ppalate_back, "Ppb");
    this.point(tr.Ppalate_front, "Pf");
    this.point(tr.Pteeth_high, "Pth");
    this.point(tr.Plip_high, "Plh");

    this.point(tr.Pjaw, "Pj");
    this.point(tr.Pteeth_low, "Ptl");
    this.point(tr.Plip_low, "Pll");

    this.point(tr.C, "C");
    this.point(tr.P0, "P0");
    this.point(tr.P1, "P1");
    this.point(tr.Ptip, "Ptip");
    this.point(tr.P2, "P2");
  }
}


class Area{
  // constructor(tr){}
  calc_old(tr){
    const N = 100;
    let D = new Array(N);
    let L = new Array(N);
    for (let i = 0; i<N; i++){
      let l = i / N * 20;
      L[i] = l;

      let ltmp = tr.l1;

      if (l < tr.l1 + tr.l2 + tr.yc){
        let D_max = tr.Q0.x;
        if (l > tr.l1){ 
            D_max = tr.Q2.x; // -d2 : Q2.x
        }
        let D_min = 0;
        let tmp1;
        if (tr.r0**2 - (l - (tr.l1 + tr.l2 + tr.yc))**2 > 0){
            tmp1 = tr.xc - Math.sqrt(tr.r0**2 - (l - (tr.l1 + tr.l2 + tr.yc))**2);
            if (tmp1 < D_min){ D_min = tmp1 }
        }
        if (l > tr.l1 + tr.l2){
          D_min = tmp1;
          let tmp = (tr.xc - tr.r0)/tr.yc * (l - (tr.l1 + tr.l2));
          if (tmp < D_min){ D_min = tmp }
        }
        D[i] = Math.abs(D_max - D_min);
      } 
      else if (l < (tr.l1 + tr.l2 + tr.yc) + Math.PI / 2 * tr.r0){
        const ltmp = l - (tr.l1 + tr.l2 + tr.yc);
        const theta_uc = Math.atan(-(tr.Puvula.y - tr.yc) / (tr.Puvula.x - tr.xc));
        const theta_pbc = Math.atan(-(tr.Ppalate_back.y - tr.yc) / (tr.Ppalate_back.x - tr.xc));
        const r_pbc = Math.sqrt((tr.Ppalate_back.x - tr.xc)**2 + (tr.Ppalate_back.y - tr.yc)**2);
        let theta = ltmp / tr.r0; // r0 thheta = l-ltmp
// console.log(theta, theta_uc, theta_pbc);
        if (theta < theta_uc){
          D[i] = (tr.d2 + tr.xc) / Math.cos(theta) - tr.r0;
        } else if (theta < theta_pbc){
          D[i] = r_pbc * Math.cos(theta_pbc - tr.alpha) / Math.cos(theta - tr.alpha) - tr.r0;
        } else if (theta < Math.PI){
          D[i] = (tr.Ppalate_back.y - tr.yc)/ Math.sin(theta) - tr.r0;
        }
      }
      else{
        const ltmp = (tr.l1 + tr.l2 + tr.yc) + Math.PI / 2 * tr.r0;
        let x = l - ltmp + tr.xc
        let D_max = 0;
        let D_min = 0;
        if (x < tr.Ppalate_front.x){ 
          D_max = tr.Ppalate_front.y;
        } else if (x < tr.Pteeth_high.x){
          D_max = tr.Ppalate_front.y + (tr.Pteeth_high.y - tr.Ppalate_front.y)/(tr.Pteeth_high.x - tr.Ppalate_front.x) * (x - tr.Ppalate_front.x);
        } else if (x < tr.Plip_high.x){
          D_max = tr.Plip_high.y;
        }

        // if (xc > Ppalate_back && (l-ltmp < P1.x)){ 
        if (x < tr.P1.x){
          D_min =tr.yc + Math.sqrt(tr.r0 ** 2 - (l - ltmp) ** 2);
        } else if(x < tr.Ptip.x){
          D_min = tr.P1.y + (tr.Ptip.y - tr.P1.y)/(tr.Ptip.x - tr.P1.x) * (x - tr.P1.x);
        } else if(x < tr.Pteeth_low.x){
          const P2 = {x: tr.Ptip.x, y: tr.Pjaw.y + (tr.Pteeth_low.y - tr.Pjaw.y)/(tr.Pteeth_low.x - tr.Pjaw.x) * (tr.Ptip.x - tr.Pjaw.x)};
          D_min = P2.y + (tr.Pteeth_low.y - P2.y)/(tr.Pteeth_low.x - P2.x) * (x- tr.Ptip.x);
        } else if (x < tr.Plip_low.x){
          D_min = tr.Plip_low.y
        }
        D[i] = Math.abs(D_max - D_min);
      }
    }
    return [L, D];
  }

  calc(tr) {
    // const N = 100;
    const L = [];
    const D = [];

    this.l_domain1 = tr.l1 + tr.l2 + tr.yc;
    // this.l_domain2 = this.l_domain1 + Math.PI / 2 * tr.r0;



// 要検討
if (false){
    const x_ellipse = tr.r0 + (tr.P0.x - tr.Q2.x) / 2;
    const y_ellipse = tr.r0 + (tr.Ppalate_back.y - (tr.C.y + tr.r0)) / 2;
}
    const x_ellipse = tr.C.x - tr.Q2.x;
    const y_ellipse = tr.Ppalate_back.y - tr.C.y;



    this.r_ellipse_mean = (x_ellipse + y_ellipse) / 2;

    // this.l_domain2 = this.l_domain1 + 2 * this.r_ellipse_mean;
    this.l_domain2 = this.l_domain1 + Math.PI / 2 * this.r_ellipse_mean;
      // 楕円の週の長さの近似
    // for (let i = 0; i < N; i++) {
    //     const l = i / N * 20;
    let i = 0;
    const fs = 48000;
    const c = 340*100;
    const split_num = 1;
    const dl = c / fs / split_num;
    while(true){
      const l = i * dl;
      if (l - this.l_domain2 + tr.C.x > tr.Plip_high.x){
        break;
      }
      L.push(l);
      if (l < this.l_domain1) {
          D.push(this.calc_pharynx(tr, l));
      } else if (l < this.l_domain2) {
          D.push(this.calc_velum(tr, l));
      } else {
          D.push(this.calc_mouth(tr, l));
      }
      i += 1;
    }
    return [L, D];
}
calc_pharynx(tr, l) {
  let x_tongue = tr.xc - Math.sqrt((tr.r0 ** 2 -  (l - this.l_domain1) ** 2));
  if (Number.isNaN(x_tongue)) x_tongue = Infinity;

  const x_linear = this.interpolate_y(tr.O, tr.P0, l - (tr.l1 + tr.l2));

  const D_max = (l < tr.l1) ? tr.Q1.x : tr.Q2.x;
  const D_min = (l < tr.l1 + tr.l2) ? 
                Math.min(0, x_tongue) : Math.min(x_linear, x_tongue);
  return Math.abs(D_max - D_min);
}
calc_velum(tr, l) {
    const theta = (l - this.l_domain1) / this.r_ellipse_mean;
    // pi/2 (a+b)/2 = l_domean2 - l_domain1
    // a = (tr.P0.x - tr.Q2.x) / 2 + r0;
    // b = (tr.Ppb.x - (tr.C.y + r0)) / 2 + r0;
    // (a+b)/2 theta = l - l_domean1
    const theta_uc = Math.atan(
        -(tr.Puvula.y - tr.yc) / (tr.Puvula.x - tr.xc)
    );
    const theta_pbc = Math.atan(
        -(tr.Ppalate_back.y - tr.yc) / (tr.Ppalate_back.x - tr.xc)
    );
    const r_pbc = Math.hypot(
        tr.Ppalate_back.x - tr.xc, tr.Ppalate_back.y - tr.yc
    );

// console.log(theta*180/Math.PI);

    if (theta < theta_uc) {
        return (tr.d2 + tr.xc) / Math.cos(theta) - tr.r0;
    } else if (theta < theta_pbc) {
        return r_pbc * Math.cos(theta_pbc - tr.alpha) / Math.cos(theta - tr.alpha) - tr.r0;
    } else {
        return (tr.Ppalate_back.y - tr.yc) / Math.sin(theta) - tr.r0;
    }
    // シータの計算と極座標での直線の計算を関数にする
}
calc_mouth(tr, l) {
  const x = l - this.l_domain2 + tr.xc;

  let D_max = 0;
  let D_min = 0;

  if (x < tr.Ppalate_front.x) {
      D_max = tr.Ppalate_front.y;
  } else if (x < tr.Pteeth_high.x) {
      D_max = this.interpolate_x(tr.Ppalate_front, tr.Pteeth_high, x);
  } else if (x < tr.Plip_high.x) {
      D_max = tr.Plip_high.y;
  }

  if (x < tr.P1.x) {
      D_min = tr.yc + Math.sqrt(
          tr.r0 ** 2 - (l - this.l_domain2) ** 2
      );
  } else if (x < tr.Ptip.x) {
      D_min = this.interpolate_x(tr.P1, tr.Ptip, x);
  } else if (x < tr.Pteeth_low.x) {
      D_min = this.interpolate_x(tr.P2, tr.Pteeth_low, x);
  } else if (x < tr.Plip_low.x) {
      D_min = tr.Plip_low.y;
  }

  return Math.abs(D_max - D_min);
}
interpolate_x(P_start, P_end, x) {
    return P_start.y + (P_end.y - P_start.y)
        / (P_end.x - P_start.x) * (x - P_start.x);
}
interpolate_y(P_start, P_end, y) {
    return P_start.x + (P_end.x - P_start.y)
        / (P_end.y - P_start.y) * (y - P_start.y);
}
}

// https://qiita.com/mikecat_mixc/items/e9105ad176658bef6202
class Graph {
  calc(L, D){
    this.L = L.map(n => n.toFixed(2));
    this.D = D;
    this.A = D.map(n => n**2);
    let ctx = document.getElementById("myLineChart");

    this.myLineChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: this.L,
        datasets:[{label: 'D[cm]', data: this.D}]
      },
      options: {
        animation: false,
        scales: {
            y: {
                suggestedMin: 0,
                suggestedMax: 4
            }
        }
      }
    });
  }
  update(L, D){
    this.L = L.map(n => n.toFixed(2));
    this.D = D;
    this.A = D.map(n => n**2);
    this.myLineChart.data.labels = this.L;
    this.myLineChart.data.datasets = [{label: 'D[cm]', data: this.D}];
    // this.myLineChart.data.datasets = [{label: 'A[cm^2]', data: this.A}];
    this.myLineChart.update('none'); // 'none': アニメーション無効
  }
}

function main_area(){
  let tr = new TractParameter();
  tr.calc();
  // tr.calc(...tr.value_default);
  tr.create_sliders();
  let graphic = new Graphic();
  // graphic.calc(tr);
  graphic.draw(tr);
  let area = new Area();
  let [L, D] = area.calc(tr);
  let gr = new Graph();
  gr.calc(L, D);

  function updateFromSliders(name) {
    const values = tr.parameterNames.map(name => Number(document.getElementById(name).value));

    // set param
    tr[name] = Number(document.getElementById(name).value);

    tr.calc(); // ...values: 配列であるvaluesを展開 (...[1,2] === 1,2)
    // tr.calc(...values); // ...values: 配列であるvaluesを展開 (...[1,2] === 1,2)
    graphic.draw(tr);
    const [L, D] = area.calc(tr);
    gr.update(L, D);
  }

  for (const name of tr.parameterNames) {
    document.getElementById(name).addEventListener("input", ()=>updateFromSliders(name));
  }
  return D;
}

// main_area();