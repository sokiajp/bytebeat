import Chart from "https://esm.sh/chart.js/auto";
import { create, all } from "https://esm.sh/mathjs";
const math = create(all);

class Transfer{
    // 最後に周波数を代入する. Tが等間隔
    set_freq_parameter(freq_num=1000, T=1/48000, tube_num_buffer=25){
        // N = 10000 で 10ms (全体の10/300 = 1/30) 
        // Float64Array で 計算が 代入と同等の時間になり、約1/10 の 37ms になった
        // tube_num は過剰でもいい (25とか) (使わなくてもよいから)
        const fs = 48000;
        const f_max = fs/4;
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
            // console.log(this._cosh[i], math.cosh(theta));
        }

        const N = tube_num_buffer;
        this._cosh = _cosh;
        // const _cosh_n_comp = _cosh.map(val => math.pow(val, N));
        // this._cosh_n_re = new Float64Array(math.re(_cosh_n_comp));
        // this._cosh_n_im = new Float64Array(math.im(_cosh_n_comp));

        this._tanh_k_re = new Float64Array(freq_num * (N+1));
        this._tanh_k_im = new Float64Array(freq_num * (N+1));

        for (let i=0; i<freq_num; i++){
            for (let k=0; k<=N; k++){
                const val = math.pow(_tanh[i], k);
                this._tanh_k_re[freq_num*k + i] = math.re(val);
                this._tanh_k_im[freq_num*k + i] = math.im(val);
                // console.log(math.re(val));
            }
        }
        // console.log(this._tanh_k_im);
        this.freq_num = freq_num;
    }
    set_coefficient(area, rg=-0.75, rl=-0.85){ // rg=-1
        let a = [1];
        let b = [0];
        let c = [0];
        let d = [1];
        // for (let n=0; n<this.tube_num; n++){
        for (let n=0; n<area.length; n++){
            const a_next = [];
            const b_next = [];
            const c_next = [];
            const d_next = [];
            for (let k=0; k<=n+1; k++){
                // 偶奇で分けなくてもいい
                    // ただ計算量が2倍になる
                if( k % 2 == 0){
                    a_next[k] = (a[k] ?? 0) + (b[k-1] ?? 0) * area[n];
                    d_next[k] = (d[k] ?? 0) + (c[k-1] ?? 0) / area[n];
                } else{
                    b_next[k] = (b[k] ?? 0) + (a[k-1] ?? 0) / area[n];
                    c_next[k] = (c[k] ?? 0) + (d[k-1] ?? 0) * area[n];
                }
            }
            a = a_next;
            b = b_next;
            c = c_next;
            d = d_next;
        }
        // c_k^(area.length), d_k^(area.length)  (0<= k <= n) を返す
        // this.c = c;
        // this.d = d;
        const N = area.length;
        const Zl = 1 / area[area.length-1] * (1 + rl) / (1 - rl);
        let Zg;
        if (rg != -1){
            Zg = 1 / area[0] * (1 - rg) / (1 + rg);
        }
        this.coef = new Float64Array(N+1);
        for (let i=0; i<=N; i++){
            if (i%2 == 0){
                this.coef[i] = (rg != -1) ? d[i] + a[i] / Zg * Zl : d[i];
            } else {
                this.coef[i] = (rg != -1) ? c[i] * Zl + b[i] / Zg : c[i] * Zl;
            }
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

    get_transfer_function_light(){
        // H(omega) = 1/(d+cZl) 
        // = 1 / ( _cosh_n(omega) * sum(coef_k * _tanh_k(omega)) ) 
        // = 1 / ( _cosh_n(omega) * inner_prod(omega) )
        // const H_inv_re = new Float64Array(this.freq_num);
        // const H_inv_im = new Float64Array(this.freq_num);
        const gain = new Float64Array(this.freq_num);

        for (let i=0; i<this.freq_num; i++){
            let inner_prod_re = 0;
            let inner_prod_im = 0;
            for (let k=0; k<=this.tube_num; k++){
                inner_prod_re += this.coef[k] * this._tanh_k_re[k*this.freq_num + i];
                inner_prod_im += this.coef[k] * this._tanh_k_im[k*this.freq_num + i];
            }
            // inner_prod = math.dot(this.coef);
                // math.dot(a,b) : aの複素共役で内積をとる
            // this.H[i] = 1 / (this._cosh_n[i] * inner_prod);
            
            const [H_inv_re, H_inv_im] = this.my_comp_mul(
                this._cosh_n_re[i], this._cosh_n_im[i], 
                inner_prod_re, inner_prod_im
            );
            gain[i] = -10 * math.log10(H_inv_re**2 + H_inv_im **2);

            // console.log(this._cosh_n[i], inner_prod);
        }

        return gain;
        // const H_inv = H_inv_re
        // this.H = this._cosh_n.map(n=>math.divide(1, n));
        // const inner_prod = this._cosh_n.map(n=>math.divide(1, n));
        // console.log(this.H);
    }

    // 周波数ごとに計算する. Tが等間隔
    calcH(area, omega, T, rg, rl) {
        const decay = 0.99;
        const alpha = - math.log(decay);
            // 右向きの進行波 は exp(-jkx) のため、 減衰率は正
        const _cosh = math.cosh(math.complex(alpha, omega * T));
        let _sinh = math.sinh(math.complex(alpha, omega * T));

        let M_all = math.matrix([
            [math.complex(1, 0), math.complex(0, 0)],
            [math.complex(0, 0), math.complex(1, 0)]
        ]);

        for (let i = 0; i < area.length; i++) {
            const Z = 1 / area[i];
            const M = math.matrix([
                [_cosh, math.multiply(_sinh, Z)],
                [math.divide(_sinh, Z), _cosh]
            ]);
            M_all = math.multiply(M_all, M);
        }
        const c = M_all.get([1,0]);
        const d = M_all.get([1,1]);
        const Zl = 1 / area[area.length-1] * (1 + rl) / (1 - rl);
        // const H = math.divide(1, math.add(d, math.multiply(c, Zl)) );

        // modify (consider rg)
        const a = M_all.get([0,0]);
        const b = M_all.get([0,1]);
        let e,f;
        if (rg==-1){
            e=f=0;
        } else{
            const Zg = 1 / area[0] * (1 - rg) / (1 + rg)
            e = math.divide(b , Zg);
            f = math.divide(a , Zg);
        }
        const H_modified = math.divide(1, 
            math.add(
                math.add(d ,e), 
                math.multiply(
                    math.add(c, f), Zl
                )
            ) 
        );
        return H_modified;

        // return H;
    }
    // f0 を入力に倍音(0次から)のゲインを返す
    get_harmonics_gain(area, f0, f_max=48000/2, T=1/48000, rg=-0.75, rl=-0.85){
        let gain = [];
        const N = f_max / f0;
        for (let i=0; i<N; i++){
            const f = i * f0;
            const omega = 2 * Math.PI * f;
            const H = this.calcH(area, omega, T, rg, rl);
            // const H = this.calcH([1], omega, T, -0.75, -0.85);
            const val = 20*math.log10( math.abs(H) );
            gain.push(val);
        }
        return gain;
    }

    draw_chart(x, y){
        x = x.map(n => n.toFixed(2));
        y = y.map(n => n.toFixed(2));
        let ctx = document.getElementById("H_chart");
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: x,
                // datasets:{data: y}
                datasets:[{
                    label: "|H(f)| [dB]", 
                    data: y,
                    pointRadius: 0
                }],
            },   
            options: {
                animation: false,
                responsive: false,
                scale: {
                    y: {min: -10, max: 25}
                },
                plugins: {dragData: false}
            }
        });
    }
    update_chart(x, y){
        x = x.map(n => n.toFixed(2));
        y = y.map(n => n.toFixed(2));
        this.chart.data.labels = x;
        this.chart.data.datasets[0].data = y;
        this.chart.update();
        // this.chart.update('none'); // 'none': アニメーション無効
    }
    draw_gain(area){
        const fs = 48000;
        const T = 1 / fs;
        const f_max = fs/4;
        const N = 1000; // f_max=12000 だと処理が重い

        let H_abs_list = [];
        let f_list = [];
        
        for (let i=0; i<N; i++){
            const df = f_max / N;
            const f = i * df;
            f_list.push(f);
            const omega = 2 * Math.PI * f;
            const H = this.calcH(area, omega, T, -0.75, -0.85);
            // const H = this.calcH([1], omega, T, -0.75, -0.85);
            H_abs_list.push(math.abs(H));
        }

        const H_level = H_abs_list.map(n=>20*math.log10(n));
        if (this.chart){
            this.update_chart(f_list, H_level);
        }
        else{
            this.draw_chart(f_list, H_level);
        }
        // this.draw_chart(f_list, H_abs_list);
        this.display_formants();
        this.f = f_list;
        this.H_level = H_level;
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
        // これだと等しい時に間違う
        let local_max = [];
        let flag = false;
        let cur;
        let pre = y[0]

        for (let i = 1; i < y.length; i++) {
            cur = y[i];
            if (cur > pre) flag = true;
            if (cur < pre) {
                if (flag) {
                    // 上がって下がった
                    local_max.push({ x: x[i-1], y: y[i-1] });
                    // console.log(y[i-2],y[i-1],y[i])
                }
                flag = false;
            }
            // cur == pre なら　フラグの状態を維持
            pre = cur;
        }
        return local_max
    }
}

function main(){
    let time_start;
    let time_end;
    const area = [
        // 2, 1
        0.36,0.36,0.36,1.21,1.21,
        0.39,0.34,0.4,0.59,0.95,
        1.52,2.29,3.23,4.2,5.05,
        5.63,5.82,5.59,4.78,2.25,
        2.25,2.25
    ];
    const N = 1000; // f_max=12000 だと処理が重い
    const transfer = new Transfer();
    console.log("start");
    time_start = performance.now();

    // const transfer = new Transfer();
    transfer.set_freq_parameter(N);

    time_end = performance.now();
    console.log("end time: ", time_end - time_start, "ms");
    time_start = performance.now();

    transfer.set_coefficient(area);
    time_end = performance.now();
    console.log("end time: ", time_end - time_start, "ms");
    time_start = performance.now();
    // console.log(transfer.coef);
    const gain = transfer.get_transfer_function_light();
    time_end = performance.now();
    console.log("end time: ", time_end - time_start, "ms");


    
    const fs = 48000;
    const f_max = fs/4;

    let f_list = [];
    
    for (let i=0; i<N; i++){
        const df = f_max / N;
        const f = i * df;
        f_list.push(f);
    }
    transfer.draw_chart(f_list, gain);
}

export {Transfer, main};