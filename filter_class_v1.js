
class Biquad {
    constructor() {
        this.fs = 48000;
        this.x1 = 0;
        this.x2 = 0;
        this.y1 = 0;
        this.y2 = 0;

        this.setCoefficients(1, 0, 0, 0, 0);
    }

    setCoefficients(b0, b1, b2, a0, a1, a2) {
        this.b0 = b0 / a0;
        this.b1 = b1 / a0;
        this.b2 = b2 / a0;
        this.a1 = a1 / a0;
        this.a2 = a2 / a0;
    }

    setVariable(fc=0, Q=0, gain=0) {
        this.w = 2 * Math.PI * fc / this.fs;
        this.c = Math.cos(this.w);
        this.alpha = Math.sin(this.w) / (2 * Q);
        this.A = Math.pow(10, gain / 40);
    }


    setLowpass(fc, Q) {
        this.setVariable(fc, Q);

        this.setCoefficients(
            (1 - this.c) / 2,
            1 - this.c,
            (1 - this.c) / 2,
            1 + this.alpha,
            -2 * this.c,
            1 - this.alpha
        );
    }

    // ハイパス
    setHighpass(fc, Q) {
        this.setVariable(fc, Q);

        this.setCoefficients(
            (1 + this.c) / 2,
            -(1 + this.c),
            (1 + this.c) / 2,
            1 + this.alpha,
            -2 * this.c,
            1 - this.alpha
        );
    }

    // ピーキングEQ
    setPeaking(fc, Q, gain) {
        this.setVariable(fc, Q, gain);

        this.setCoefficients(
            1 + this.alpha * this.A,
            -2 * this.c,
            1 - this.alpha * this.A,
            1 + this.alpha / this.A,
            -2 * this.c,
            1 - this.alpha / this.A
        );
    }

    // ローシェルフ
    setLowShelf(fc, Q, gain) {
        this.setVariable(fc, Q, gain);

        const beta = 2 * Math.sqrt(this.A) * this.alpha;
        const Ap = A+1

        this.setCoefficients(
            A * ((A + 1) - (A - 1) * c + beta),
            2 * A * ((A - 1) - (A + 1) * c),
            A * ((A + 1) - (A - 1) * c - beta),
            (A + 1) + (A - 1) * c + beta,
            -2 * ((A - 1) + (A + 1) * c),
            (A + 1) + (A - 1) * c - beta
        );
    }

    // ハイシェルフ
    setHighShelf(fc, gainDB, S = 1) {
        const w = 2 * Math.PI * fc / this.fs;
        const c = Math.cos(w);
        const s = Math.sin(w);
        const A = Math.pow(10, gainDB / 40);

        const alpha = s / 2 *
            Math.sqrt(
                (A + 1 / A) * (1 / S - 1) + 2
            );
        const beta = 2 * Math.sqrt(A) * alpha;

        this.setCoefficients(
            A * ((A + 1) + (A - 1) * c + beta),
            -2 * A * ((A - 1) + (A + 1) * c),
            A * ((A + 1) + (A - 1) * c - beta),
            (A + 1) - (A - 1) * c + beta,
            2 * ((A - 1) - (A + 1) * c),
            (A + 1) - (A - 1) * c - beta
        );
    }

    // サンプル1つを処理
    process(x) {
        const y =
            this.b0 * x +
            this.b1 * this.x1 +
            this.b2 * this.x2 -
            this.a1 * this.y1 -
            this.a2 * this.y2;

        this.x2 = this.x1;
        this.x1 = x;
        this.y2 = this.y1;
        this.y1 = y;

        return y;
    }
}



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
