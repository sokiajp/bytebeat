import { Glottis } from "./KL_model.js"
import { Transfer } from "./transfer.js"
import { get_line_chart } from "./Mychart.js"
import { create, all } from "https://esm.sh/mathjs";
const math = create(all);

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
        return outputs;
    }
}
function get_u_out_spec(area, rg, Rd, f0) {
    const fs = 48000;
    const f_max = fs/4;
    const N = Math.floor(f_max / f0);
    let u_out_ideal = Array(N);
    const tract = new Transfer(N, f_max);
    const tract_gain = tract.get_tract_gain(area, rg);

    // radiation_harmonics.setup(area);
    // const radiation_harmonics_level = radiation_harmonics.radiation_level;

    const gl = new GlotSpectrum();
    const ug = gl.get_spectrum_analytically(Rd, N);

    const freq = [];
    const df = f_max / N;
    for (let i=0; i<N; i++){
        freq.push(i * df);
    }

    return [freq, ug.map((val, i) => val + tract_gain[i])];
}
function main() {

    const area = [
        0.36, 0.36, 0.36, 1.21, 1.21,
        0.39, 0.34, 0.4, 0.59, 0.95,
        1.52, 2.29, 3.23, 4.2, 5.05,
        5.63, 5.82, 5.59, 4.78, 2.25,
        2.25, 2.25
    ];
    const rg = -0.75;
    const f0 = 150;
    const Rd = 0.6;

    const [freq, u_out_spec] = get_u_out_spec(area, rg, Rd, f0)

    const test_chart = get_line_chart(freq, u_out_spec, "test");
}

export {main}