function calcTransferMatrix(area, omega, T, rg, rl) {
    const _cos = Math.cos(omega * T);
    const _sin = Math.sin(omega * T);
    const decay = 0.99;

    let M_all = math.matrix([
        [math.complex(1, 0), math.complex(0, 0)],
        [math.complex(0, 0), math.complex(1, 0)]
    ]);
    for (let i = 0; i < area.length; i++) {
        const Z = 1 / area[i];
        const M = math.matrix([
            [math.complex(_cos, 0), math.complex(0, Z * _sin)],
            [math.complex(0, 1 / Z * _sin), math.complex(_cos, 0)]
        ]);
        M_all = math.multiply(M_all, M);
        M_all = math.multiply(decay, M_all);
    }
    const a = M_all.get([0,0]);
    const c = M_all.get([1,0]);
    console.log(c);
    const Zl = 1 / area[area.length-1] * (1 + rl) / (1 - rl);
    // const H = (1 + rg) / (a - c * Zl);
    const H = math.multiply(1 + rg, 
            math.subtract(a, math.multiply(c, Zl)) );
    return H;
}

const area = [
            0.36,0.36,0.36,1.2100000000000002,1.2100000000000002,0.3931821460872255,0.344309996589237,0.40437988186317775,0.592317015062045,0.950290675510664,1.5164522800066151,2.293243857623179,3.225057738590055,4.195876215854027,5.0501029374130955,5.630927867182076,5.823633942588737,5.5889276482381245,4.78102685892356,2.25,2.25,2.25
            ];

const c_sound = 340;
const fs = 48000;
const T = c_sound / fs;

const omega = 2 * Math.PI * 500;

const H = calcTransferMatrix(area, omega, T, rg=-0.75, rl=-0.85);

console.log(H);
console.log(math.abs(H));
// console.log(M.get([0,0]));

// console.log(math.subtract(M[0][0],math.divide(M[1][0], area[area.length-1])));
// console.log(math.add(M[0][0], M[1][0]));
// console.log(math.subtract(M[0][0], M[1][0]));
