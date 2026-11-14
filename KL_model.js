class Glottis {
    constructor(fs=48000){
        this.fs = fs;
    }

    setup_u_in(){
        let u_in = 0;

        let f0 = 140;
        let tenseness = 0.6;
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

        let epsilon = 1/Ta;
        // t=1でout=0となるように設定
        let shift = Math.exp(-epsilon * (1-Te));
        // t=Teでout=-Ee=-1 となるように設定
        let Delta = 1 - shift; //divide by this to scale RHS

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

        this.alpha = alpha;
        this.E0 = E0;
        this.epsilon = epsilon;
        this.shift = shift;
        this.Delta = Delta;
        this.Te=Te;
        this.omega = omega;
    }

    get_u_in(t, f0=140){
        const amp = 0.2;
        if (true){
            const saw = (f0*t%1)*2-1;
            const noise = random()*2-1;
            let u_in = saw;
            // let u_in = noise;//saw;
        }
        else{
            let u_in_diff;
            if (t>this.Te) u_in_diff = (-Math.exp(-this.epsilon * (t-this.Te)) + this.shift)/this.Delta;
            else u_in_diff = this.E0 * Math.exp(this.alpha*t) * Math.sin(this.omega * t);
            this.u_in += u_in_diff;
        }
        return u_in * amp;
    }
}

class Tract {
    // calc_reflection で areaを引数にrを戻り値にして
    // run_step で rを引数にu_outを戻り値にすれば責任分散できる
    constructor(){
        this.n = 22;
        this.uR = Array(this.n+1).fill(0);
        this.uL = Array(this.n+1).fill(0);
        this.uR_next = Array(this.n+1);//.fill(0);
        this.uL_next = Array(this.n+1);//.fill(0);

        this.radius = Array(this.n);//.fill(0);
        this.area = Array(this.n);//.fill(0);
        this.r = Array(this.n+1);//.fill(0);
    }
    calc_area(){
        if (false){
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

    // area,r が不変の場合
    tract.calc_area();
    tract.calc_reflection();
// console.log(tract.r);
    return t => {
        u_in = glot.get_u_in(t, f0=140);
        u_out = tract.get_u_out(u_in);
        // u_out = tract.get_u_out(u_out);
        return u_out;
    };
})();
