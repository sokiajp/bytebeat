class Biquad {
    constructor(fs = 48000) {
        this.fs = fs;
        this.input = [0, 0]; // t-1, t-2
        this.output = [0, 0]; // t-1, t-2
    }

    set_coef_from_analog(bs0, bs1, bs2, as0, as1, as2, fc) {
        const w0 = 2 * Math.PI * fc / this.fs;
        const c = Math.cos(w0);
        const s = Math.sin(w0);

        const transform = (n0, n1, n2) => {            
            const m0 = (1 - c) * n0;
            const m1 = s * n1;
            const m2 = (1 + c) * n2;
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

    setLPF(fc, Q) {
        // H(s) = 1 / (s^2 + s/Q + 1)
        this.set_coef_from_analog(1, 0, 0, 1, 1/Q, 1, fc);
    }

    setHPF(fc, Q) {
        // H(s) = s^2 / (s^2 + s/Q + 1)
        this.set_coef_from_analog(0, 0, 1, 1, 1/Q, 1, fc);
    }

    setPF(fc, Q, gain) {
        // H(s) = (s^2 + (A/Q)*s + 1) / (s^2 + s/(A*Q) + 1)
        const A = Math.pow(10, gain / 40);
        this.set_coef_from_analog(1, A/Q, 1, 1, 1/(A*Q), 1, fc);
    }

    setLSF(fc, Q, gain) {
        // H(s) = (s^2 + (sqrt(A)/Q)*s + A) / (s^2 + s/(sqrt(A)*Q) + 1/A)
        const A = Math.pow(10, gain / 40);
        this.set_coef_from_analog(A, Math.sqrt(A)/Q, 1, 1/A, 1/(Math.sqrt(A)*Q), 1, fc);
    }

    setHSF(fc, Q, gain) {
        // H(s) = (A*s^2 + (sqrt(A)/Q)*s + 1) / ((1/A)*s^2 + s/(sqrt(A)*Q) + 1)
        const A = Math.pow(10, gain / 40);
        this.set_coef_from_analog(1, Math.sqrt(A)/Q, A, 1, 1/(Math.sqrt(A)*Q), 1/A, fc);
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


return (() => {
    const fs = 48000;

    // フィルタの生成
    // const low = new Biquad(type='LPF', fc=1000*, Q=1/Math.sqrt(2));
    // const peak = new Biquad(type='PF', fc=2000, Q=10, gain=2);
    const low = new Biquad();
    const peak = new Biquad();

    // // フィルタの設定
    // peak.setPF(1500, 1, 6);

    // サンプルごとの処理
    return t => {
        // let signal = Math.sin(2 * Math.PI * 440 * t);
	     // low.setLPF(1000+300*sin(2*PI*t), 1 / Math.sqrt(2));
	    peak.setPF(1500+300*sin(2*PI*t), 5, 20);
        let signal = random()*2-1;
        signal *= 0.3;

        // signal = low.run(signal);
        signal = peak.run(signal);

        return signal;
    };
})();
