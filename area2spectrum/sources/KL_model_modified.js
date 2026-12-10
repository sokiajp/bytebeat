export { Glottis, main };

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

class HighPassFilter_linear extends BiquadFilter{
    set(fc) {
        // H(s) = s / (s + 1)
        this.bilinear_transform(0, 1, 0, 1, 1, 0, fc);
    }
}

class Glottis {
    constructor(fs=48000){
        this.fs = fs;
    }

    get_LF_param(tenseness = 0.6){
        // LF_param: Ta, Tp, Te
        let Rd = 3*(1-tenseness);
        if (Rd<0.5) Rd = 0.5;
        if (Rd>2.7) Rd = 2.7;
            // 0.1 <= tenseness <= 5/6 = 0.833 ...

        // normalized to time = 1, Ee = 1
        let Ra = -0.01 + 0.048*Rd;
        let Rk = 0.224 + 0.118*Rd;
        let Rg = (Rk/4)*(0.5+1.2*Rk)/(0.11*Rd-Ra*(0.5+1.2*Rk));

        let Ta = Ra;
        let Tp = 1 / (2*Rg);
        let Te = Tp + Tp*Rk;
        return [Ta, Tp, Te]
    }

    setup([Ta, Tp, Te], wave_length=48000){
        this.wave_length = wave_length;
        const N = wave_length;
        this.phase = 0;

        // 可変パラメータ設定
        // let Ta, Tp, Te;
        // [Ta, Tp, Te] = this.get_LF_param(0.6);

        // 固定パラメータ設定
        let epsilon = 1/Ta;
            // t=Te での du_dt の接線とt軸の交点からt=Te までの距離が Ta となるように設定
            // epsilon / Ta = 1 - exp(-epsilon (1 - Te)) ~ 1
            // という近似を使ってる
        let shift = Math.exp(-epsilon * (1-Te));
            // t=1で du_dt = 0 となるように設定
        let delta = 1 - shift;
            // t=Teで du_dt = -Ee = -1 となるように設定
            // Delta = (1 - shift) / |Ee|
        let omega = Math.PI/Tp;
            // E0 の関数 -> u1 の決定 -> alpha の決定 -> E0 の決定 -> u の決定　という順
        function get_E0(_alpha){
            return -1 / (Math.exp(_alpha * Te) * Math.sin(omega*Te));
            // return -1 / (_sin * Math.exp(_alpha * Te));
        }
        function get_u1(_alpha, time){
            const _E0 = get_E0(_alpha);
            return _E0 / (_alpha ** 2 + omega ** 2) * ( Math.exp(_alpha * time) 
                    * (_alpha * Math.sin(omega * time) - omega * Math.cos(omega * time)) + omega);
        }
        function get_u2(_alpha, time){
            return get_u1(_alpha, Te) + ( shift * (time - Te) + (1 - shift) / (epsilon * delta) * (Math.exp(- epsilon * (time - Te)) - 1) ) / delta;
        }
        // newton
        let alpha_cand = 1/Te; // E0 e^((Te/Te)t) sin(ωt) くらいという粗い近似でスタートする
        let iteration = 5; // α0 = 0 からスタートすると 理想値が α=8.7 くらいの時 5回以上で精度がよくなる 
        for (let i=0; i<iteration; i++){
            let h = 0.001;
            let f = get_u2(alpha_cand, 1); // f(alpha): integral_0^1(du/dt(alpha))dt
            let f_diff = ( get_u2(alpha_cand + h, 1) - get_u2(alpha_cand - h, 1) ) / (2 * h); // f'(alpha) = (f(alpha+h) - f(alpha-h)) / (2h)
            alpha_cand = alpha_cand - f / f_diff;
        }
        let alpha = alpha_cand;
    
        // 固定長で t=0~1 で正規化した u_in_normalized を作成
        let u_in_normalized = new Array(wave_length);
        // t: 0 ~ 1
        // in: E0, wave_length, alpha, omega, epsilon, Te, shift, delta
        for (let i=0; i<N; i++){
            let time = i / N;
            if (time < Te){
                u_in_normalized[i] = get_u1(alpha, time);
                // integral E0 * Math.exp(alpha*t) * Math.sin(omega * t);
            }else{
                u_in_normalized[i] = get_u2(alpha, time);
                // inteftal (-Math.exp(-epsilon * (t-Te)) + shift)/Delta;
            }
        }
        
        
        // 直流成分の除去 をするとクリップ音が鳴る

        // 音圧レベル実効値(二乗平均平方根)を一定にする
        let data = u_in_normalized;
        const sum = data.reduce((acc, cur) => acc + cur, 0);
        const average =  sum / data.length;
        data = data.map((n) => n - average);

        const targetRMS = 0.3;
        const RMS = Math.sqrt(
            data.reduce((acc, cur) => acc + cur ** 2, 0) / data.length
        );
        const gain = targetRMS / RMS;
        u_in_normalized = u_in_normalized.map(x => x * gain);

        this.u_in_normalized = u_in_normalized;
    }

    get_u_in(t, f0=140){
        let u_in;
        const amp = 1;
        if (false){
            const saw = (f0*t%1)*2-1;
            const noise = random()*2-1;
            u_in = saw*0.05;
            // let u_in = noise;//saw;
        }
        else{
            // 線形補間してもいい

            // phase: 0~1, 1周期で1になる 
            this.phase += f0 / this.fs;
            // this.phase = t * f0;
            this.phase %= 1;
            const index = Math.floor(this.wave_length * this.phase);
            u_in = this.u_in_normalized[index];
        }
// return this.u_in_normalized[0];
        return u_in * amp;
    }
}

class Tract {
    // set_reflection で areaを引数にrを戻り値にして
    // run_step で rを引数にu_outを戻り値にすれば責任分散できる
    constructor(num_tube){
        this.n = num_tube;
        this.uR = Array(this.n+1).fill(0);
        this.uL = Array(this.n+1).fill(0);
        this.uR_next = Array(this.n+1);//.fill(0);
        this.uL_next = Array(this.n+1);//.fill(0);

        this.radius = Array(this.n);//.fill(0);
        this.area = Array(this.n);//.fill(0);
        this.r = Array(this.n+1);//.fill(0);
    }
    set_area(area){
        this.area = area;
    }
    calc_area(){
        if (true){
            this.area = [
                0.36,0.36,0.36,1.21,1.21,
                0.39,0.34,0.4,0.59,0.95,
                1.52,2.29,3.23,4.2,5.05,
                5.63,5.82,5.59,4.78,2.25,
                2.25,2.25
            ]
        }
        else{
            let narrow_index = 5;
            const tongue_start_index = 5;//floor(10/44*this.n)
            const tongue_end_index = 19;//floor(39/44*this.n)
            const R_max = 5;
            // const R_min = R_max * 0.3;
            const R_tongue = 0.6;

            for (let i=0; i<this.n; i++){
                if (i<3){
                    this.radius[i] = 0.6;
                }
                else if(i<tongue_start_index){
                    this.radius[i] = 1.1;
                }
                else if (i<tongue_end_index){
                    let theta = Math.PI / 1  * (i - narrow_index) / (tongue_end_index - tongue_start_index)
                    // this.radius[i] = max(R_max -R_tongue * Math.cos(theta), R_min) 
                    this.radius[i] = R_max -R_tongue * Math.cos(theta) 
                }
                else {
                    this.radius[i] = 1.5;
                }
            }
            this.area = this.radius.map(x => Math.PI * x**2);
        }
    }
    set_reflection(r_glot=-0.75, r_lip=-0.85){
        this.r[0] = r_glot;
        this.r[this.n] = r_lip;

        for (let i=1; i<this.n; i++){
            this.r[i] = (this.area[i-1] - this.area[i]) / (this.area[i-1] + this.area[i]);
        }
    }
    get_u_out(u_in){
        const decay = 0.99;
        this.uL[this.n] = 0; //初期化で0で更新されないからなくてもいいけど処理に重要なため一応書いておく
        this.uR[0] = u_in;
        // process
        for (let i=0; i<this.n+1; i++){
            this.uR_next[i] = (1 - this.r[i]) * this.uR[i] - this.r[i] * this.uL[i];
            this.uL_next[i] = this.r[i] * this.uR[i] + (1 + this.r[i]) * this.uL[i];
            // this.uR_next[i] = (1 + this.r[i]) * this.uR[i] - this.r[i] * this.uL[i];
            // this.uL_next[i] = this.r[i] * this.uR[i] + (1 - this.r[i]) * this.uL[i];
        }

        // update uR,uL
        for (let i=0; i<this.n; i++){
            this.uR[i+1] = this.uR_next[i] * decay;
            this.uL[i] = this.uL_next[i+1] * decay;
        }
        // const u_out = this.uR[this.n-1];
        const u_out = this.uR[this.n];
        return u_out;
    }
}

function main(area, rg, rl, f0, Rd){
console.log(area, rg, rl, f0, Rd);

// function main(area){
    const fs = 48000;
    const glot = new Glottis(fs);
    const LF_param = glot.get_LF_param(Rd);
    glot.setup(LF_param);
    const tract = new Tract(area.length);
    tract.set_area(area);
    // tract.calc_area();
    tract.set_reflection(rg, rl);

    const hpf = new HighPassFilter_linear();
    const area_lip = tract.area[tract.area.length-1];
    const radius_lip = Math.sqrt(area_lip / Math.PI);
    const fc = 340 / (2 * Math.PI * radius_lip * 10**(-2));
    // console.log("fc:", fc, "Hz"); // radius_lip = 1cm の時 fc = 5411 Hz
    hpf.set(fc);

    return t => {
        const u_in = glot.get_u_in(t, f0);
        let u_out = tract.get_u_out(u_in);
        u_out = hpf.run(u_out);
        // return u_in;
        return u_out * 30;
        // return Math.sin(2*Math.PI*150*t);
    };
}


// const fs = 48000;
// const area = [
//     0.36,0.36,0.36,1.21,1.21,
//     0.39,0.34,0.4,0.59,0.95,
//     1.52,2.29,3.23,4.2,5.05,
//     5.63,5.82,5.59,4.78,2.25,
//     2.25,2.25
// ]

// const glot = new Glottis(fs);
// const LF_param = get_LF_param(tenseness=0.4);
// glot.setup(LF_param);
// const tract = new Tract();
// tract.set_area(area);
// // tract.calc_area();
// tract.set_reflection();
// const hpf = new HighPassFilter_linear();

// const area_lip = tract.area[tract.area.length-1];
// const radius_lip = Math.sqrt(area_lip / Math.PI);
// const fc = 340 / (2 * Math.PI * radius_lip * 10**(-2));
// console.log("fc:", fc, "Hz"); // radius_lip = 1cm の時 fc = 5411 Hz
// hpf.set(fc);

// for (let t=0; t<100; t++){
//     u_in = glot.get_u_in(t, f0=150);
//     u_out = tract.get_u_out(u_in);
//     u_out = hpf.run(u_out);
//     // console.log(u_out);
//     // return u_out*150;
// };

//     // return (() => {  })();

// // funcbeat
// // return main();

