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

        this.diameter = Array(this.n);//.fill(0);
        this.area = Array(this.n);//.fill(0);
        this.r = Array(this.n+1);//.fill(0);
    }
    calc_area(){
        this.diameter.fill(1);
        this.area = this.diameter.map(x => x**2);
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
        const u_out = this.uR[2];
        return u_out;
    }
}


return (() => {
    const fs = 48000;
    const glot = new Glottis(fs);
    const tract = new Tract();

    tract.calc_area();
    tract.calc_reflection();
    // area,r が不変の場合
    return t => {
        u_in = glot.get_u_in(t, f0=180);
        u_out = tract.get_u_out(u_in);
        return u_out;
    };
})();
