class Glottis {
    constructor(fs=48000){
        this.fs = fs;
    }
    get_u_in(t, f0=180){
        const amp = 0.3;
        const saw = (f0*t%1)*2-1;
        const noise = random()*2-1;
        const u_in = saw;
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
            this.radius.fill(1);
        }
        let narrow_index = 10;
        const tongue_start_index = floor(10/44*this.n)
        const tongue_end_index = floor(39/44*this.n)
        const R_max = 1;
        const R_min = R_max * 0.5;
        const R_tongue = R_max * 0.9;

        this.radius.fill(R_min);
        for (let i=tongue_start_index; i<=tongue_start_index; i++){
            let theta = Math.PI / 2  * (i - narrow_index) / (tongue_end_index - tongue_start_index)
            this.radius[i] = max(R_max -R_tongue * Math.cos(theta), R_min) 
        }
        this.area = this.radius.map(x => Math.PI * x**2);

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
    return t => {
        u_in = glot.get_u_in(t, f0=180);
        u_out = tract.get_u_out(u_in);
        return u_out;
    };
})();
