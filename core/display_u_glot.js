import { Glottis } from "./KL_model.js";
// import {fft, utli} from 'https://cdn.jsdelivr.net/npm/fft.js/+esm';
import { fft, util } from 'https://cdn.jsdelivr.net/npm/fft-js@0.0.12/+esm';
// import Chart from "https://esm.sh/chart.js/auto";
import { get_line_chart } from "./Mychart.js"

import { create, all } from "https://esm.sh/mathjs";
const math = create(all);


class DisplayUGlot {
    constructor(N = 2 ** 10) {
        // u_in の分析
        this.wave_sample_num = N;
        this.t = [...Array(this.wave_sample_num).keys()]
        this.glot = new Glottis();
    }


    get_spectrum_analytically(Rd) {
        const glot = new Glottis();
        const LF_param = glot.get_LF_param(Rd);
        glot.set_waveform_parameter(LF_param);

        const e = glot.epsilon;
        const s = glot.shift;
        const d = glot.delta;
        const wg = glot.omega;
        const a = glot.alpha;
        const E0 = glot.E0;
        const u_Te = glot.u_Te;
        const Te = glot.Te;
        const w = 1;
        // const out = this.calcFourier(w, E0, a, wg, Te, e, d, s, u_Te);
        // console.log("out: ", out);

        let outputs = [];
        let freq = []
        for (let i = 0; i < 100; i++) {
            const f = i
            freq.push(f);
            const omega = 2 * Math.PI * f;
            const out = this.calcFourier(omega, E0, a, wg, Te, e, d, s, u_Te);
            outputs.push(
                20 * math.log10(2 * math.abs(out))
            )
        }
        this.test_chart = get_line_chart(freq, outputs, "test");
    }
    calcFourier(
        omega,
        E0,
        alpha,
        omega_g,
        Te,
        epsilon,
        delta,
        s,
        u1_Te
    ) {
        const i = math.complex(0, 1);

        // --- 周波数に依存しないパラメータ ---

        const theta0 = Math.atan(-omega_g / alpha);
        const theta1 = omega_g * Te + theta0;
        const alpha0 = omega_g * Math.cos(theta0) - alpha * Math.sin(theta0);
        const alpha1 = omega_g * Math.cos(theta1) - alpha * Math.sin(theta1);
        const beta0 = Math.sin(theta0);
        const beta1 = Math.sin(theta1);

        const C1 = E0 / Math.sqrt(alpha ** 2 + omega_g ** 2);
        const C2 = E0 * omega_g / (alpha ** 2 + omega_g ** 2);
        const C3 = 1 / (epsilon * delta);
        const C4 = epsilon * delta * u1_Te - 1;
        const C5 = (1 - Te) * epsilon * s;
        const C6 = epsilon * s;
        const C7 = math.exp(-epsilon * (1 - Te));

        const w = omega;

        // --- F1 ---
        const D1 = math.subtract(
            math.pow(math.complex(w, alpha), 2),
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

        const F3 = math.subtract(
            math.multiply(
                C3,
                exp_1,
                math.add(
                    math.multiply(C4 + C5, i, 1 / w),
                    C6 / w ** 2,
                    math.divide(-C7, math.complex(epsilon, w))
                )
            ),
            math.multiply(
                C3,
                exp_Te,
                math.add(
                    math.multiply(C4, i, 1 / w),
                    C6 / w ** 2,
                    math.divide(
                        -1,
                        math.complex(epsilon, w)
                    )
                )
            )
        );

        return math.add(F1, F2, F3);
    }


    set_u_glot(Rd = 0.6) {
        // u_glot
        const LF_param = this.glot.get_LF_param(Rd);
        this.glot.setup(LF_param, this.wave_sample_num);
        this.u_in = this.glot.u_in_normalized;

        // u_glot_fft
        const phasors = fft(this.u_in);
        this.f = util.fftFreq(phasors, this.wave_sample_num);
        let mag = util.fftMag(phasors);
        mag = mag.map(n => n / (this.wave_sample_num / 2))
        // 正の周波数の数で割る
        this.level = mag.map(n => 20 * Math.log10(n));

        // u_glot_fft_slope
        this.diff_spectrum = Array(this.level.length).fill(null);
        for (let i = 1; i < this.level.length / 2; i++) {
            // 20*log10(i*2) - 20*log10(i) = 20*log10(2)
            const val = (this.level[i * 2] - this.level[i]) / (20 * Math.log10(2));
            // const val = (this.level[i*2] - this.level[i]);
            this.diff_spectrum[i] = val;
        }
    }

    display_wave(chart_id) { // chart_id == "chart_u_in"
        this.chart_u_in = get_line_chart(
            this.t, this.u_in, chart_id, "u_glot (time domain) 音圧実効値一定"
        );
        this.chart_u_in.options.scales.y = {
            min: 0, max: 1
        }
        this.chart_u_in.update();
    }
    display_spectrum(chart_id) { // chart_id == "chart_u_in_fft"
        this.chart_u_in_fft = get_line_chart(
            this.f, this.level, chart_id, "u_glot spectrum (dB)"
        );
        // this.chart_u_in_fft.options.scales.x.type = "logarithmic";
        this.chart_u_in_fft.options.scales.y = {
            min: -200, max: 0
        }
        this.chart_u_in_fft.update();
    }
    display_spectrum_slope(chart_id) { // chart_id == 
        this.chart_slope = get_line_chart(
            // this.f, [null, null,  ...this.diff_spectrum], chart_id
            this.f, this.diff_spectrum, chart_id,
            "u_glot spectrum slope (y: fが2倍になると音圧[Pa]が2^y倍)"
        );
        // this.chart_slope.options.scales.x.type = "logarithmic";
        this.chart_slope.options.scales.y = {
            min: -4, max: 0
        };
        this.chart_slope.update();
    }

    display_charts(Rd) {
        this.set_u_glot(Rd);
        this.display_wave("chart_u_in");
        this.display_spectrum("chart_u_in_fft");
        this.display_spectrum_slope("chart_u_in_fft_slope");
    }

    update_charts(Rd) {
        // chart.data.datasets[0].data = y;
        this.set_u_glot(Rd);
        this.chart_u_in.data.datasets[0].data = this.u_in;
        this.chart_u_in.update();
        this.chart_u_in_fft.data.datasets[0].data = this.level;
        this.chart_u_in_fft.update();
        this.chart_slope.data.datasets[0].data = this.diff_spectrum;
        this.chart_slope.update();
        // this.display_spectrum("chart_u_in_fft");
        // this.display_spectrum_slope("chart_u_in_fft_slope");
    }
}

function main() {
    const Rd = 0.6;
    const gl = new DisplayUGlot();
    gl.get_spectrum_analytically(Rd);

    gl.set_u_glot(Rd);
    // gl.display_spectrum("chart_u_in_fft");
    // gl.chart_u_in_fft.options.scales.x.max = 100;
    // gl.chart_u_in_fft.options.scales.y.min = -130;
    // gl.chart_u_in_fft.update();

    gl.test_chart.data.datasets.push(
        {
            // labels: x,
            data: gl.level,
            pointRadius: 0

        }
    )
    gl.test_chart.update();
    // const display_u_glot = new DisplayUGlot();
    // display_u_glot.display_charts(Rd);
    // display_u_glot.set_u_glot(Rd);
    // display_u_glot.display_wave("chart_u_in");
    // display_u_glot.display_spectrum("chart_u_in_fft");
    // display_u_glot.display_spectrum_slope("chart_u_in_fft_slope");
}




export { DisplayUGlot, main }