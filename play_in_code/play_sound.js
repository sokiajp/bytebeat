
class MyAudioWorklet extends AudioWorkletProcessor {
  constructor(options) {
    // super();

    // options から引数を取得
    super(options);
    // this.area_input = options.processorOptions;
    const D = options.processorOptions;
    this.area_input = D.map(num => num ** 1);
    this.t = 0;
    this.sequential_process = this.code_context_sample();
  }

  process(inputs, outputs) {
    const fs = 48000;
    const output = outputs[0][0];
    for (let i = 0; i < output.length; i++) {
      output[i] = this.sequential_process(this.t / fs);
      this.t++;
    }
    return true;
  }
  code_context_sample() {
    const area_input = this.area_input;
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

class HighPassFilter_1 extends BiquadFilter{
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
        let Rd = 3*(1-tenseness);
        if (Rd<0.5) Rd = 0.5;
        if (Rd>2.7) Rd = 2.7;

        // normalized to time = 1, Ee = 1
        let Ra = -0.01 + 0.048*Rd;
        let Rk = 0.224 + 0.118*Rd;
        let Rg = (Rk/4)*(0.5+1.2*Rk)/(0.11*Rd-Ra*(0.5+1.2*Rk));

        let Ta = Ra;
        let Tp = 1 / (2*Rg);
        let Te = Tp + Tp*Rk;
        return [Ta, Tp, Te]
    }

    demo_get_u_glot(wave_length=2048){
        // 入力引数の受け取り
        this.wave_length = wave_length;
        const N = wave_length;
        // 可変パラメータ設定
        let Ta, Tp, Te;
        [Ta, Tp, Te] = this.get_LF_param(0.6);

// [Ta, Tp, Te] = [0.01, 0.5, 0.6];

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
        
        this.u_in_normalized = u_in_normalized;
        this.phase = 0;
    }

    setup_u_in(wave_length=2048){
        this.wave_length = wave_length;
        let Ta, Tp, Te;
        [Ta, Tp, Te] = this.get_LF_param(0.6);

        let epsilon = 1/Ta;
            // epsilon / Ta = 1 - exp(-epsilon (1 - Te)) ~ 1
            // という近似を使ってる
        let shift = Math.exp(-epsilon * (1-Te));
            // t=1で du_dt = 0 となるように設定
        let Delta = 1 - shift;
            // t=Teで du_dt = -Ee = -1 となるように設定
            // Delta = (1 - shift) / |Ee|

        // t=Te~1までの out の積分値 (RHS: right hand side) (解析的に解いた形)
        let RHSIntegral = ( (1/epsilon)*(shift - 1) + (1-Te)*shift ) / Delta;

        // - (Te-Tp)/2: t=Tp~Teでのoutの積分の近似
            // t=Te~Tp ではほぼ直線であるため、: 底辺 (Te-Tp) 高さ(-)1 の三角形の面積で近似
        // t=0~Tp はこの後計算
            // int_0~Tp(sin(pi/Tp t))=2Tp/pi, 
        let totalLowerIntegral = - (Te-Tp)/2 + RHSIntegral;
        let totalUpperIntegral = -totalLowerIntegral;

        let omega = Math.PI/Tp;
        let s = Math.sin(omega*Te);

        let y = -Math.PI*s*totalUpperIntegral / (Tp*2);
        let z = Math.log(y);
        let alpha = z/(Tp/2 - Te);
        let E0 = -1 / (s*Math.exp(alpha*Te));

        // this.alpha = alpha;
        // this.E0 = E0;
        // this.epsilon = epsilon;
        // this.shift = shift;
        // this.Delta = Delta;
        // this.Te=Te;
        // this.omega = omega;

        let u_in_derivative = new Array(wave_length);
        let sum_u_in_derivative = 0;
        for (let i=0; i<wave_length; i++){
            let t = i / wave_length;





            if (t>Te){
                u_in_derivative[i] = (-Math.exp(-epsilon * (t-Te)) + shift)/Delta;
            }else{
                u_in_derivative[i] = E0 * Math.exp(alpha*t) * Math.sin(omega * t);
            }
            sum_u_in_derivative += u_in_derivative[i]
        }
        const mean_u_in_derivative = sum_u_in_derivative / wave_length;
        
        let u_in_normalized = new Array(wave_length);
        let integral = 0;
        for (let i=0; i<wave_length; i++){
            integral += (u_in_derivative[i] - mean_u_in_derivative) / wave_length;
            u_in_normalized[i] = integral;
        }

// ローカット(ハイパス)で定常波が0に近づくからなくてもいい
if (false){
		  let amp = u_in_normalized[Math.floor(wave_length*Tp)];
        for (let i=0; i<wave_length; i++){
            u_in_normalized[i] -= amp/2;//sum / wave_length;
        }
}
        
        this.u_in_normalized = u_in_normalized;
        this.phase = 0;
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
    // calc_reflection で areaを引数にrを戻り値にして
    // run_step で rを引数にu_outを戻り値にすれば責任分散できる
    constructor(){
if (true){
    this.n = area_input.length;
} else {
    this.n = 22;
}
        this.uR = Array(this.n+1).fill(0);
        this.uL = Array(this.n+1).fill(0);
        this.uR_next = Array(this.n+1);//.fill(0);
        this.uL_next = Array(this.n+1);//.fill(0);

        this.radius = Array(this.n);//.fill(0);
        this.area = Array(this.n);//.fill(0);
        this.r = Array(this.n+1);//.fill(0);
    }
    calc_area(){
        if (true) {
            this.area = area_input;
        }
        else if (true){
        // if (false){
this.area = [
0.36,0.36,0.36,1.2100000000000002,1.2100000000000002,0.3931821460872255,0.344309996589237,0.40437988186317775,0.592317015062045,0.950290675510664,1.5164522800066151,2.293243857623179,3.225057738590055,4.195876215854027,5.0501029374130955,5.630927867182076,5.823633942588737,5.5889276482381245,4.78102685892356,2.25,2.25,2.25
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


                    // for (let i=tongue_start_index; i<=tongue_end_index; i++){
                    //     let theta = Math.PI / 1  * (i - narrow_index) / (tongue_end_index - tongue_start_index)
                    //     // this.radius[i] = max(R_max -R_tongue * Math.cos(theta), R_min) 
                    //     this.radius[i] = R_max -R_tongue * Math.cos(theta) 
                    // // console.log(i)
                    // // console.log(this.radius[i])
                    // }
                    // // this.area = this.radius.map(x => Math.PI * x**2);
        this.area = this.radius.map(x => Math.PI * x**2);
}

        // console.log(this.area)
    }
    calc_reflection(r_glot=-0.75, r_lip=-0.85){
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


return (() => {
    const fs = 48000;
    const glot = new Glottis(fs);
    const tract = new Tract();
    const hpf = new HighPassFilter_1();
    hpf.set(5400);
  
    // glot.setup_u_in();
glot.demo_get_u_glot();


    // area,r が不変の場合
    tract.calc_area();
    tract.calc_reflection();
return t => {
        const u_in = glot.get_u_in(t, 150);
        if(t<100/fs){
        // console.log(u_in);
        }
        let u_out = tract.get_u_out(u_in);
        // u_out = tract.get_u_out(u_out);

        u_out = hpf.run(u_out);


// if (wait<4800){              
// wait+=1;
// return u_out*10*wait/4800;
// }

        // return u_in*100;
        return u_out*100;
        
// return u_in*5-0.9;
        // return hpf.run(t*440%1)*0.38;
//     };
  }
})();


// return ()=>{
// let f0 = 440;
// f0 += 1;
// return  t=> Math.sin(2*Math.PI * f0 * t);





  }
}

registerProcessor("MyAudioWorklet", MyAudioWorklet);