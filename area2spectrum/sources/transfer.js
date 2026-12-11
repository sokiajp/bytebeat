import {get_line_chart} from "./Mychart.js";
import { create, all } from "https://esm.sh/mathjs";
const math = create(all);

class Transfer{
    // 最後に周波数を代入する. Tが等間隔
    // 1000: 50ms
    // set_freq_parameter
    constructor(freq_num, f_max=48000/4, T=1/48000, tube_num_buffer=44){
        // N = 10000 で 10ms (全体の10/300 = 1/30) 
        // Float64Array で 計算が 代入と同等の時間になり、約1/10 の 37ms になった
        // tube_num は過剰でもいい (25とか) (使わなくてもよいから)
        // 0 <= ωT < pi/2 の時 cos ωT != 0
        const fs = 48000;
        const decay = 0.99;

        const alpha = - math.log(decay);
        // Float64Array は早いが実数のみ
        const _tanh = new Array(freq_num);
        const _cosh = new Array(freq_num);
        const d_omega = 2 * Math.PI * f_max / freq_num;

        for (let i=0; i<freq_num; i++){
            const theta = math.complex(alpha, d_omega * i * T);
            _cosh[i] = math.cosh(theta);
            _tanh[i] = math.tanh(theta);
        }
        this._cosh = _cosh;
        const N = tube_num_buffer;
        this._tanh_k_re = new Float64Array(freq_num * (N+1));
        this._tanh_k_im = new Float64Array(freq_num * (N+1));
        this._tanh_k_2_re = new Float64Array(freq_num * (N+1));
        this._tanh_k_2_im = new Float64Array(freq_num * (N+1));
        for (let i=0; i<freq_num; i++){
            for (let k=0; k<=N; k++){
                const val = math.pow(_tanh[i], k);
                this._tanh_k_re[freq_num*k + i] = math.re(val);
                this._tanh_k_im[freq_num*k + i] = math.im(val);
                // _tanh_k 2 は -jω を掛ける 
                // (a+bj)*(-j/ω) = b/ω -ja/ω
                const omega = (d_omega * i);
                this._tanh_k_2_re[freq_num*k + i] = math.im(val) / omega;
                this._tanh_k_2_im[freq_num*k + i] = - math.re(val) / omega;
            }
        }
this._tanh = _tanh;
        this.freq_num = freq_num;

        // グラフ表示に freqを使う
        this.freq = [];
        for (let i=0; i<freq_num; i++){
            const df = f_max / freq_num;
            const f = i * df;
            this.freq.push(f);
        }
    }
    // 1000: 2~3ms
    set_coefficient(area, rg){
        let a = [1];
        let b = [0];
        let c = [0];
        let d = [1];
        for (let n=0; n<area.length; n++){
const a_next = [];
const b_next = [];
const c_next = [];
const d_next = [];
// let a_next = new Float64Array(area.length+1).fill(0);
// let b_next = new Float64Array(area.length+1).fill(0);
// let c_next = new Float64Array(area.length+1).fill(0);
// let d_next = new Float64Array(area.length+1).fill(0);
            for (let k=0; k<=n+1; k++){
                // 偶奇で分けなくてもいい
                    // ただ計算量が2倍になる
                if( k % 2 == 0){
                    a_next[k] = (a[k] ?? 0) + (b[k-1] ?? 0) * area[n];
                    d_next[k] = (d[k] ?? 0) + (c[k-1] ?? 0) / area[n];
b_next[k] = 0;
c_next[k] = 0;
                } else{
                    b_next[k] = (b[k] ?? 0) + (a[k-1] ?? 0) / area[n];
                    c_next[k] = (c[k] ?? 0) + (d[k-1] ?? 0) * area[n];
a_next[k] = 0;
d_next[k] = 0;
                }
            }
            a = a_next;
            b = b_next;
            c = c_next;
            d = d_next;
        }
        // この時点で a~d は 偶奇が異なるなら 0が入ってる
        const N = area.length;
        const Zl = 1 / area[area.length-1];
        // const G = (rg == -1) ? 0 : area[0] * (1 + rg) / (1 - rg);
        
const Zg = 1 / area[0] * (1 - rg) / (1 + rg);
        // G := 1/Zg = 1 / (1 / area[0] * (1 - rg) / (1 + rg))
        this.coef1 = new Float64Array(N+1);
        this.coef2 = new Float64Array(N+1);
this.coef3 = new Float64Array(N+1);
this.coef4 = new Float64Array(N+1);
this.coef10 = new Float64Array(N+1);
        for (let i=0; i<=N; i++){
// this.coef1[i] = G*a[i] + c[i] + (G*b[i] + d[i]) / Zl;
// this.coef2[i] = (G*b[i] + d[i]) / Zl;
this.coef1[i] = a[i]/Zg + c[i] + (b[i]/Zg + d[i]) / Zl;
this.coef2[i] = (b[i]/Zg + d[i]) / Zl;
// this.coef3[i] = Zl * (a[i]/Zg + c[i] );
// this.coef4[i] = (b[i]/Zg + d[i]);
// this.coef10[i] = a[i]/Zg + c[i];
}

        const _cosh_n_comp = this._cosh.map(val => math.pow(val, N));
        this._cosh_n_re = new Float64Array(math.re(_cosh_n_comp));
        this._cosh_n_im = new Float64Array(math.im(_cosh_n_comp));

        this.tube_num = N;
    }
    my_comp_mul(x_re, x_im, y_re, y_im){
        return [
            x_re * y_re - x_im * y_im, 
            x_re * y_im + x_im * y_re
        ];
    }

    // 1000: 2~3ms
    get_tract_gain(area, rg){
        // rg=-0.75, rl=-0.85
        this.set_coefficient(area, rg);
        const area_lip = area[area.length-1];
        const radius_lip = Math.sqrt(area_lip / Math.PI);
        const omega_0 = 340 / (radius_lip * 10**(-2));
console.log(omega_0/2/Math.PI);
// const d_omega = 2 * Math.PI * 24000 / this.freq_num;
        // H(omega) = 1/(d + a/Zg*Zl + cZl + b/Zg)
        const gain = new Float64Array(this.freq_num);
        for (let i=0; i<this.freq_num; i++){
            let inner_prod_re = 0;
            let inner_prod_im = 0;
            for (let k=0; k<=this.tube_num; k++){
                inner_prod_re = inner_prod_re + this.coef1[k] * this._tanh_k_re[k*this.freq_num + i] + this.coef2[k] * this._tanh_k_2_re[k*this.freq_num + i] * 100*1000;
                inner_prod_im = inner_prod_im +  this.coef1[k] * this._tanh_k_im[k*this.freq_num + i] + this.coef2[k] * this._tanh_k_2_im[k*this.freq_num + i] * 100*1000;

// const omega = i * d_omega;
// inner_prod_re = inner_prod_re 
// + (this.coef3[k] * ( (omega**2) / (omega ** 2 + omega_0 ** 2) ) + this.coef4[k]) * this._tanh_k_re[k*this.freq_num + i]
// - this.coef3[k] * omega*omega_0 / (omega ** 2 + omega_0 ** 2) * this._tanh_k_im[k*this.freq_num + i];
// inner_prod_im = inner_prod_im 
// + (this.coef3[k] * omega*omega_0 / (omega ** 2 + omega_0 ** 2)) * this._tanh_k_re[k*this.freq_num + i]
// + (this.coef3[k] * ( (omega**2) / (omega ** 2 + omega_0 ** 2) ) + this.coef4[k]) * this._tanh_k_im[k*this.freq_num + i]




}
            const [H_inv_re, H_inv_im] = this.my_comp_mul(
                this._cosh_n_re[i], this._cosh_n_im[i], 
                inner_prod_re, inner_prod_im
            );
gain[i] = -10 * math.log10(H_inv_re**2 + H_inv_im **2);
// gain[i] = -10 * math.log10(H_inv_re**2 + H_inv_im **2) - 10;
        }
        return gain;
    }

    draw_chart(gain){
        this.chart = get_line_chart(
            this.freq, gain, "H_chart", "tract_gain", 
            // null, [-10,25]
            null, [-30,20]
        )
        return this.chart;
    }
    update_chart(area, rg, rl){
        const gain = this.get_tract_gain(area, rg);
        this.chart.data.datasets[0].data = gain;
        this.chart.update();
    }
    display_formants(){
        const formants = this.get_formants();
        let F = [0,0];
        F[0] = document.getElementById("F1");
        F[1] = document.getElementById("F2");
        F[0].textContent = "-";
        F[1].textContent = "-";
        for (let i=0; i<formants.length; i++){
            if (i==2) break;
            F[i].textContent = formants[i].x;
        }
    }
    get_formants(){
        const f = this.chart.data.labels.map(n=>Number(n));
        const H = this.chart.data.datasets[0].data.map(n=>Number(n));
        const formants = this.get_local_max(f, H);
        return formants;
    }
    get_local_max(x, y){
        // 極大値を得る
        let local_max = [];
        let flag = false;
        let cur;
        let pre = y[0]

        for (let i = 1; i < y.length; i++) {
            cur = y[i];
            if (cur > pre) flag = true;
            if (cur < pre) {
                if (flag) {
                    // 上がって下がった時
                    local_max.push({ x: x[i-1], y: y[i-1] });
                }
                flag = false;
            }
            pre = cur;
        }
        return local_max
    }
}

function main(){
    const area = [
        0.36,0.36,0.36,1.21,1.21,
        0.39,0.34,0.4,0.59,0.95,
        1.52,2.29,3.23,4.2,5.05,
        5.63,5.82,5.59,4.78,2.25,
        2.25,2.25
    ];
    const N = 1000; // f_max=12000 だと処理が重い
    const transfer = new Transfer(N);
    const gain = transfer.get_tract_gain(area);
    transfer.draw_chart(gain);


}

export {Transfer, main};