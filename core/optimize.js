import { Glottis } from "./KL_model.js"
import { Transfer } from "./transfer.js"
import { get_line_chart } from "./Mychart.js"
import { create, all } from "https://esm.sh/mathjs";
const math = create(all);
import { DifferentialEvolution } from "./DE_LS_tract.js";


class GlotSpectrum {
    constructor() {
        this.glot = new Glottis();
    }

    draw(tensness, N) {
        // const N = 100;
        const harmonics = [...Array(N).keys()];
        const outputs = this.get_spectrum_analytically(tensness, N);
        this.test_chart = get_line_chart(harmonics, outputs, "test");
    }
    // calcFourier(omega, E0, alpha, omega_g, Te, epsilon, delta, s, u1_Te) {
    get_spectrum_analytically(tenseness, N) {
        const glot = this.glot;
        const LF_param = glot.get_LF_param(tenseness);
        glot.set_waveform_parameter(LF_param);

        const epsilon = glot.epsilon;
        const s = glot.shift;
        const delta = glot.delta;
        const omega_g = glot.omega;
        const alpha = glot.alpha;
        const E0 = glot.E0;
        const u1_Te = glot.u_Te;
        const Te = glot.Te;

        // --- 周波数に依存しないパラメータ ---
        const i = math.complex(0, 1);
        const theta0 = Math.atan(-omega_g / alpha);
        const theta1 = omega_g * Te + theta0;
        const alpha0 = alpha * Math.sin(theta0) - omega_g * Math.cos(theta0);
        const alpha1 = alpha * Math.sin(theta1) - omega_g * Math.cos(theta1);
        const beta0 = -Math.sin(theta0);
        const beta1 = -Math.sin(theta1);

        const C1 = E0 / Math.sqrt(alpha ** 2 + omega_g ** 2);
        const C2 = E0 * omega_g / (alpha ** 2 + omega_g ** 2);
        const C3 = u1_Te - 1 / (delta * epsilon);
        const C4_1 = - 1 / (delta * epsilon);
        const C4_2 = math.exp(-epsilon * (1 - Te));
        const C5_1 = s / delta;
        const C5_2 = 1 - Te;
// const t_start = performance.now();
        const outputs = [];
        for (let k = 0; k < N; k++) {
            const w = 2 * Math.PI * k;
            // --- F1 ---
            // F1 = 
            // E0 / sqrt(α^2 + wg^2)
            // / ( (α+iw)^2 + wg ) 
            // [ exp( (α-iw)Te ) (α sin(θ1) - wg cos(θ1) - iw sin(θ1))
            // - ( α sin(θ0) - wg cos(θ0) - iw sin(θ0) ]

            const D1 = math.add(
                math.pow(math.complex(alpha, -w), 2),
                omega_g ** 2
            );
            const D2 = math.subtract(
                math.multiply(
                    math.complex(alpha1, beta1 * w),
                    math.exp(math.complex(alpha * Te, -w * Te))
                ),
                math.complex(alpha0, beta0 * w)
            );
            const F1 = math.multiply(
                math.divide(C1, D1),
                D2
            );

            // --- F2 ---
            // F2 = E0 / (α^2 + wg^2) (i/w) (exp(-wTe) - 1)

            const F2 = math.multiply(
                C2,
                math.divide(i, w),
                math.subtract(
                    math.exp(math.complex(0, -w * Te)),
                    1
                )
            );
            const exp_1 = math.exp(math.complex(0, -w));
            const exp_Te = math.exp(math.complex(0, -w * Te));

            // --- F3 ---
            // F3 = 
            // (u_Te - 1/(δε)) i/w (exp(-iw) - exp(-iwTe))
            // - 1/(δε) 1/(ε + iw) (exp(-ε(1-Te) -iw) - exp(-iwTe))
            // (s/δ) [
            // ( i(1-Te)/w + 1/w^2 ) exp(-iw) 
            // - 1/w^2 exp(-iwTe) ]

            const F3 = math.multiply(
                C3, i, 1 / w,
                math.subtract(exp_1, exp_Te)
            )
            const F4 = math.multiply(
                C4_1,
                math.divide(1, math.complex(epsilon, w)),
                math.subtract(
                    math.multiply(C4_2, exp_1),
                    exp_Te
                )
            )
            const F5 = math.multiply(
                C5_1,
                math.add(
                    math.multiply(
                        math.complex(1 / w ** 2, C5_2 / w),
                        exp_1
                    ),
                    math.multiply(1 / w ** 2, exp_1)
                )
            )
            const output = math.add(F1, F2, F3, F4, F5);
            outputs.push(20 * math.log10(2 * math.abs(output)))
        }
// const t_end = performance.now();
// console.log(t_end-t_start, "ms");
        return outputs;
    }
}

// l_tract と 各点のパラメータ数個で area を作成
function get_area(l_tract, area_split){
        // l_tract : [cm]
    const fs = 48000;
    const T = 1/fs;
    const c = 340;
    const dl_T = c * T * 100; // 約 0.71 cm
    const N = Math.floor(l_tract / dl_T);
    const area = linearInterpolate(area_split, N)
    return area;
    // console.log(N);
}

function linearInterpolate(y, m) {
    const n = y.length;
    const result = new Array(m);
    for (let j = 0; j < m; j++) {
        const u = j * (n - 1) / (m - 1);
        const i = Math.min(Math.floor(u), n - 2);
        const t = u - i;
        result[j] = (1 - t) * y[i] + t * y[i + 1];
    }
    return result;
}

function measure_time(func){
    const t_start = performance.now();
    func();
    const t_end = performance.now();
    console.log((t_end-t_start)/1000, "s");
}

function main() {
    const f0 = 150;

    const fs = 48000;
    const f_max = fs/4;
    const N = Math.floor(f_max / f0);
    const tract = new Transfer(N, f_max);
    const gl = new GlotSpectrum();

    const rg = -0.75;
    const Rd = 0.6;
    // const area = [
    //     0.36, 0.36, 0.36, 1.21, 1.21,
    //     0.39, 0.34, 0.4, 0.59, 0.95,
    //     1.52, 2.29, 3.23, 4.2, 5.05,
    //     5.63, 5.82, 5.59, 4.78, 2.25,
    //     2.25, 2.25
    // ];
    const l_tract = 15;
    const area_split = [
        // 0.5, 1, 6, 2
        0.36, 0.36, 1.21,
        0.34, 0.59, 
        1.52, 3.23, 5.05,
        5.82, 4.78, 
        2.25,
    ];
    const area = get_area(l_tract, area_split);

    // true model
    function get_u_out(rg, Rd, N, area){
        const tract_gain = tract.get_tract_gain(area, rg);
        const ug = gl.get_spectrum_analytically(Rd, N);
        const u_out = ug.map((val, i) => val + tract_gain[i]);
        return u_out;
    }
    const u_out = get_u_out(rg, Rd, N, area);
    // measure_time(()=>get_u_out(rg, Rd, N, area));

    // draw
    // if (1){
        const freq = [];
        const df = f_max / N;
        for (let i=0; i<N; i++){
            freq.push(i * df);
        }
        const x_area = [];
        for (let i=0; i<area.length; i++){
            x_area.push(i);
        }
        // const chart_area = get_line_chart(x_area, linearInterpolate([0,2,0,1], area.length), "chart_area", "chart_area");
        const chart_area = get_line_chart(x_area, area, "chart_area", "chart_area");
        const chart_u_out = get_line_chart(freq, u_out, "chart_u_out", "u_out");
    // }


    function model(a){
        const rg = a[0];
        const Rd = a[1];
        // const area = a.slice(2);
        const l_tract = a[2];
        const area_split = a.slice(3);
        const area = get_area(l_tract, area_split);
// console.log(a);
        const u_out = get_u_out(rg, Rd, N, area)
        return u_out;
    }

    // パラメータの範囲
    const min_ratio = 0.8;
    const max_ratio = 1.2;
    const bounds = [
        [-1, -0.5],
        [0.1, 0.9],
        [12, 18],

        [0.1, 6],
        [0.1, 6],
        [0.1, 6],
        [0.1, 6],
        [0.1, 6],

        [0.1, 6],
        [0.1, 6],
        [0.1, 6],
        [0.1, 6],
        [0.1, 6],

        [0.1, 6],

        // [area_split[0] * min_ratio, area_split[0] * max_ratio],
        // [area_split[1] * min_ratio, area_split[1] * max_ratio],
        // [area_split[2] * min_ratio, area_split[2] * max_ratio],
        // [area_split[3] * min_ratio, area_split[3] * max_ratio],
    ];

    // 最適化
    const de = new DifferentialEvolution(
        model,
        u_out,
        bounds,
        {
            agentSize: 100,
            F: 0.4,
            CR: 0.9,
            maxGenerations: 100,
            tolerance: 1
        }
    );
    const result = de.solve();
    console.log("true:", rg, Rd, l_tract, area_split);
    console.log("Parameters:", result.parameters.map(n=>n.toFixed(2)));
    console.log("loss:", result.loss);
    console.log("RMS:", result.RMS);
    console.log("stop_generation:", result.stop_generation);
    console.log("history:", result.history);

    const area_opt = get_area(result.parameters[2], result.parameters.slice(3));
    const x_area_opt = Array.from({length:area.length}, (_,i)=>i);
    const chart_area_opt = get_line_chart(
        x_area_opt, area_opt, 
        "chart_area_opt", "chart_area_opt"
    );
    const gen_history = result.history.map(({gen})=>gen);
    const RMS_history = result.history.map(({RMS})=>RMS);
    const chart_RMS_history = get_line_chart(
        gen_history, RMS_history, 
        "chart_RMS", "chart_RMS"
    );
    const u_out_opt = model(result.parameters);
    chart_u_out.data.datasets.push({        
        label: "u_out_opt",
        data: u_out_opt,
        pointRadius: 0,
        borderWidth: 1,
        borderColor: "red"
    })
    chart_u_out.update();

}

function measure_main(){
    measure_time(main) // 約4ms
}
// area_split 11 個
// T : 1/fs
// agentSize: 100,
// F: 0.4,
// CR: 0.9,
// maxGenerations: 1000,
// tolerance: 1e-1
    // Error(二乗和): 18.977819161971368
        // 二乗平均平方根: sqrt(28.34 ) = 
    // stop_generation: 1000
    // 128.4945 s
export {main, measure_main}

// true: -0.75 0.6 15 (11) [0.36, 0.36, 1.21, 0.34, 0.59, 1.52, 3.23, 5.05, 5.82, 4.78, 2.25]
// Parameters: (14) ['-0.75', '0.64', '15.11', '0.44', '0.44', '1.53', '0.41', '0.66', '1.67', '3.52', '5.27', '6.00', '5.13', '2.50']
// loss: 18.977819161971368
// stop_generation: 1000
// 128.4945 s


// true: -0.75 0.6 15 (11) [0.36, 0.36, 1.21, 0.34, 0.59, 1.52, 3.23, 5.05, 5.82, 4.78, 2.25]
// Parameters: (14) ['-0.74', '0.66', '15.10', '0.47', '0.47', '1.65', '0.44', '0.68', '1.71', '3.55', '5.30', '6.00', '5.15', '2.58']
// loss: 22.438313392383883
// RMS: 0.5296026032836305
// stop_generation: 1000
// 166.2518000000715 s