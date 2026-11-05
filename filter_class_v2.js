class Biquad {
    constructor() { //fsを入力にしてもいい
        this.fs = 48000;
        this.input_signal1 = 0;
        this.input_signal2 = 0;
        this.output_signal1 = 0;
        this.output_signal2 = 0;

        this.set_zcoef_directly(0, 0, 0, 0, 0, 0);
    }

    set_zcoef_directly(b0, b1, b2, a0, a1, a2) {
        this.b0 = b0 / a0;
        this.b1 = b1 / a0;
        this.b2 = b2 / a0;
        this.a1 = a1 / a0;
        this.a2 = a2 / a0;
    }

    set_zcoef_from_scoef(bs0, bs1, bs2, as0, as1, as2, fc) {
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

        this.set_zcoef_directly(b0, b1, b2, a0, a1, a2);
    }

    set_LPF(fc, Q) {
        // H(s) = 1 / (s^2 + s/Q + 1)
        this.set_zcoef_from_scoef(1, 0, 0, 1, 1/Q, 1, fc);
    }

    setHPF(fc, Q) {
        // H(s) = s^2 / (s^2 + s/Q + 1)
        this.set_zcoef_from_scoef(0, 0, 1, 1, 1/Q, 1, fc);
    }

    setPF(fc, Q, gain) {
        // H(s) = (s^2 + (A/Q)*s + 1) / (s^2 + s/(A*Q) + 1)
        const A = Math.pow(10, gain / 40);
        this.set_zcoef_from_scoef(1, A/Q, 1, 1, 1/(A*Q), 1, fc);
    }

    setLSF(fc, Q, gain) {
        // H(s) = (s^2 + (sqrt(A)/Q)*s + A) / (s^2 + s/(sqrt(A)*Q) + 1/A)
        const A = Math.pow(10, gain / 40);
        this.set_zcoef_from_scoef(A, Math.sqrt(A)/Q, 1, 1/A, 1/(Math.sqrt(A)*Q), 1, fc);
    }

    setHSF(fc, Q, gain) {
        // H(s) = (A*s^2 + (sqrt(A)/Q)*s + 1) / ((1/A)*s^2 + s/(sqrt(A)*Q) + 1)
        const A = Math.pow(10, gain / 40);
        this.set_zcoef_from_scoef(1, Math.sqrt(A)/Q, A, 1, 1/(Math.sqrt(A)*Q), 1/A, fc);
    }

    // サンプル1つを処理
    run(input_signal) {
        const output_signal =
            this.b0 * input_signal +
            this.b1 * this.input_signal1 +
            this.b2 * this.input_signal2 -
            this.a1 * this.input_signal1 -
            this.a2 * this.input_signal2;

        this.input_signal2 = this.input_signal1;
        this.input_signal1 = input_signal;
        this.output_signal2 = this.output_signal1;
        this.output_signal1 = output_signal;

        return output_signal;
    }
}


return (() => {
    const fs = 48000;

    // フィルタの生成
    const low = new Biquad();
    const mid = new Biquad();
    const high = new Biquad();

    // フィルタの設定
    low.setLPF(fs, 1000, 1 / Math.sqrt(2));
    mid.setPF(fs, 1500, 1, 6);
    high.setHPF(fs, 100, 1 / Math.sqrt(2));

    // サンプルごとの処理
    return t => {
        let x = Math.sin(2 * Math.PI * 440 * t);

        x = low.run(x);
        x = mid.run(x);
        x = high.run(x);

        return x;
    };
})();


return (() => {
    const fs = 8000;

    // フィルタの生成
    const low = new Biquad();
    const mid = new Biquad();
    const high = new Biquad();

    // フィルタの設定
    low.setLowpass(fs, 1000, 1 / Math.sqrt(2));
    mid.setPeaking(fs, 1500, 1, 6);
    high.setHighpass(fs, 100, 1 / Math.sqrt(2));

    // サンプルごとの処理
    return t => {
        let x = Math.sin(2 * Math.PI * 440 * t);

        x = low.process(x);
        x = mid.process(x);
        x = high.process(x);

        return x;
    };
})();
