class BiquadFilter {
    // ref https://webaudio.github.io/Audio-EQ-Cookbook/audio-eq-cookbook.html
    constructor(fs = 48000) {
        this.fs = fs;
        this.input = [0, 0]; // t-1, t-2
        this.output = [0, 0]; // t-1, t-2
    }

    bilinear_transform(bs0, bs1, bs2, as0, as1, as2, fc) {
        // set_coef_from_analog
        const w0 = 2 * Math.PI * fc / this.fs;

        const transform = (n0, n1, n2) => {            
            const m0 = (1 - Math.cos(w0)) * n0;
            const m1 = Math.sin(w0) * n1;
            const m2 = (1 + Math.cos(w0)) * n2;
            return [
                m0 + m1 + m2,
                2 * (m0 - m2),
                m0 - m1 + m2
            ];
        };
        const [b0, b1, b2] = transform(bs0, bs1, bs2);
        const [a0, a1, a2] = transform(as0, as1, as2);

        this.b0 = b0 / a0;
        this.b1 = b1 / a0;
        this.b2 = b2 / a0;
        this.a1 = a1 / a0;
        this.a2 = a2 / a0;
        }

    run(input) {
        // process
        const output =
            this.b0 * input
            + this.b1 * this.input[0]
            + this.b2 * this.input[1]
            - this.a1 * this.output[0]
            - this.a2 * this.output[1];

        // update
        this.input[1] = this.input[0];
        this.input[0] = input;
        this.output[1] = this.output[0];
        this.output[0] = output;

        return output;
    }
}


class LowPassFilter extends BiquadFilter{
    set(fc, Q) {
        // H(s) = 1 / (s^2 + s/Q + 1)
        this.bilinear_transform(1, 0, 0, 1, 1/Q, 1, fc);
    }
}
class HighPassFilter extends BiquadFilter{
    set(fc, Q) {
        // H(s) = s^2 / (s^2 + s/Q + 1)
        this.bilinear_transform(0, 0, 1, 1, 1/Q, 1, fc);
    }
}
class LowShelfFilter extends BiquadFilter{
    set(fc, Q, gain) {
        // H(s) = (s^2 + (sqrt(A)/Q)*s + A) / (s^2 + s/(sqrt(A)*Q) + 1/A)
        const A = Math.pow(10, gain / 40);
        this.bilinear_transform(A, Math.sqrt(A)/Q, 1, 1/A, 1/(Math.sqrt(A)*Q), 1, fc);
    }
}
class HighShelfFilter extends BiquadFilter{
    set(fc, Q, gain) {
        // H(s) = (A*s^2 + (sqrt(A)/Q)*s + 1) / ((1/A)*s^2 + s/(sqrt(A)*Q) + 1)
        const A = Math.pow(10, gain / 40);
        this.bilinear_transform(1, Math.sqrt(A)/Q, A, 1, 1/(Math.sqrt(A)*Q), 1/A, fc);
    }
}
class PeakFilter extends BiquadFilter {
    set(fc, Q, gain) {
        // H(s) = (s^2 + (A/Q)*s + 1) / (s^2 + s/(A*Q) + 1)
        const A = Math.pow(10, gain / 40);
        this.bilinear_transform(1, A/Q, 1, 1, 1/(A*Q), 1, fc);
    }
}
class NotchFilter extends BiquadFilter {
    set(fc, Q) {
        // H(s) = (s^2 + 1) / (s^2 + s/Q + 1)
        this.bilinear_transform(1, 0, 1, 1, 1/Q, 1, fc);
    }
}

return (() => {
    const fs = 48000;

    const lpf = new LowPassFilter();
    const hpf = new HighPassFilter();
    const lsf = new LowShelfFilter();
    const hsf = new HighShelfFilter();
    const pf = new PeakFilter();
    const nf = new NotchFilter();

    // サンプルごとの処理
    return t => {
        // let signal = Math.sin(2 * Math.PI * 440 * t);
	     // low.setLPF(1000+300*sin(2*PI*t), 1 / Math.sqrt(2));
        let signal = random()*2-1;
        signal *= 0.3;

        const Q0 = 1/ Math.sqrt(2);
        const gain0 = 10;
        const fc = 1000;
        lpf.set(fc, Q0);
        hpf.set(fc, Q0);
        lsf.set(fc, Q0, gain0);
        hsf.set(fc, Q0, gain0);
        pf.set(fc+300*sin(2*PI*t), 5, gain0);
        nf.set(fc, 5);

        signal = pf.run(signal);
        // signal = lpf.run(signal);
        // signal = hpf.run(signal);
        // signal = lsf.run(signal);
        // signal = hsf.run(signal);
        // signal = nf.run(signal);

        return signal;
    };
})();
