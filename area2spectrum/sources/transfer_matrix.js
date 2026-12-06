// import mathjs ?

class Transfer{
    // constructor(){}
    calcH(area, omega, T, rg, rl) {
        const decay = 0.99;
        const alpha = - math.log(decay);
            // 右向きの進行波 は exp(-jkx) のため、 減衰率は正
        const _cosh = math.cosh(math.complex(alpha, omega * T));
        let _sinh = math.sinh(math.complex(alpha, omega * T));


        // glot の行列が初期値
        // const Zg = 1 / area[0] * (1-rg) / (1+rg);
        // let M_all = math.matrix([
        //     [_cosh, math.multiply(_sinh, Zg)],
        //     [math.divide(_sinh, Zg), _cosh]
        // ]);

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
        const H = math.divide(1, math.add(d, math.multiply(c, Zl)) );
        return H;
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
        let ctx = document.getElementById("myChart");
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
    const area = [
        // 2, 1
        0.36,0.36,0.36,1.21,1.21,
        0.39,0.34,0.4,0.59,0.95,
        1.52,2.29,3.23,4.2,5.05,
        5.63,5.82,5.59,4.78,2.25,
        2.25,2.25
    ];
    // const area = d.map(n=>n**2);
    const transfer = new Transfer();
    transfer.draw_gain(area);
}
