class Transfer{
    // constructor(){}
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
        const H = math.divide(1, math.add(d, math.multiply(c, Zl)) );
        return H;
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
                    label: "20*log_10 |H(f)|", 
                    data: y,
                    pointRadius: 0
                }],

            },   
            options: {
                scale: {
                    y: {min: -15, max: 25}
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
        this.chart.update('none'); // 'none': アニメーション無効
    }
    draw_gain(area){
        const fs = 48000;



        const T = 1 / fs;
        const f_max = fs/4;
        const N = 1000;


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

        if (this.chart){
            this.update_chart(f_list, H_abs_list.map(n=>20*math.log10(n)));
        }
        else{
            this.draw_chart(f_list, H_abs_list.map(n=>20*math.log10(n)));
        }
        // this.draw_chart(f_list, H_abs_list);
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
transfer = new Transfer();
transfer.draw_gain(area);

}
