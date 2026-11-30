function calcTransferMatrix(area, omega, T, rg, rl) {
    const decay = 0.99;
    const _cosh = math.cosh(math.complex(math.log(decay), omega * T));
    const _sinh = math.sinh(math.complex(math.log(decay), omega * T));
    

    let M_all = math.matrix([
        [math.complex(1, 0), math.complex(0, 0)],
        [math.complex(0, 0), math.complex(1, 0)]
    ]);
    for (let i = 0; i < area.length; i++) {
        const Z = 1 / area[i];
        const M = math.matrix([
            [_cosh, math.multiply(_sinh, Z)],
            [math.divide(_sinh, Z), _cosh]
        ]);
        M_all = math.multiply(M_all, M);
    }
    const a = M_all.get([0,0]);
    const c = M_all.get([1,0]);
    const Zl = 1 / area[area.length-1] * (1 + rl) / (1 - rl);
    // const H = (1 + rg) / (a - c * Zl);
    const H = math.divide(1 + rg, 
            math.subtract(a, math.multiply(c, Zl)) );
    return H;
}

function draw_chart(x, y){
    x = x.map(n => n.toFixed(2));
    y = y.map(n => n.toFixed(2));
    let ctx = document.getElementById("myChart");
    myLineChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: x,
            // datasets:{data: y}
            datasets:[{label: "20*log_10 |H(f)|", data: y}]
        },
    });
}

const area = [
    0.36,0.36,0.36,1.21,1.21,
    0.39,0.34,0.4,0.59,0.95,
    1.52,2.29,3.23,4.2,5.05,
    5.63,5.82,5.59,4.78,2.25,
    2.25,2.25
];

const fs = 48000;
const T = 1 / fs;
H_abs_list = [];
f_list = [];
f_max = 24000;
const N = 1000;

for (let i=0; i<N; i++){
    const df = f_max / N;
    const f = i * df;
    f_list.push(f);
    const omega = 2 * Math.PI * f;
    const H = calcTransferMatrix(area, omega, T, rg=-0.75, rl=-0.85);
    // const H = calcTransferMatrix([1,1,1,1,1], omega, T, rg=-0.9999, rl=-0.9999);
    H_abs_list.push(math.abs(H));
}


draw_chart(f_list, H_abs_list.map(n=>20*math.log10(n)));
// draw_chart(f_list, H_abs_list);
