// 最適化問題
    // 最適解 x0 = argmin_x f(x) を求める
// 勾配降下法(最急降下法)
    // x_(n+1) = x_n - df/dx(x_n) 

import Chart from "https://esm.sh/chart.js/auto"

function get_scatter_chart(data, chart_id, title, x_range=null, y_range=null){
    const ctx = document.getElementById(chart_id);
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            datasets:[{
            label: title, 
            data: data,
        //     data:  [
        //   { x: -10, y: 0 },
        //   { x: 0, y: 10 },
        //   { x: 10, y: 5 },
        //   { x: 0.5, y: 5.5 }
        // ],
            pointRadius: 0,
            borderWidth: 1
            }],
        },
        options: {
            scales: {
                x: { type: 'linear' },
                // y: { beginAtZero: false }
            },
            animation: false,
        }
    });
    return chart;
}

function grad(func, x, h = 0.01) {
    return (func(x + h) - func(x - h)) / (2 * h)
}
function gradientDescent_single(func, x0, epochs, alpha) {
    let x = x0;
    const x_search = [x0]
    for (let i = 0; i < epochs; i++) {
        const gradient = grad(func, x);
        x = x - alpha * gradient;
        x_search.push(x);
    }
    return [x, x_search];
}

export function main() {
    function loss(x) {
        return Math.pow(x - 3, 2) + 2;
    };
    const x0 = 0;
    const alpha = 0.2;
    const epochs = 10;
    const [x_opt, x_search] = gradientDescent_single(loss, x0, epochs, alpha);

    console.log(`x_opt = ${x_opt} \nx_ideal = 3`);
    // console.log(`f(x_opt) = ${f(x_opt)} \nf(x_ideal) = 2`);
    const x = Array.from({length:200}, (_,i)=>-10+i*0.1);
    const data_ideal = x.map(v=>{return {x:v, y:loss(v)}});
    console.log(data_ideal);
    get_scatter_chart(data_ideal, "chart", "chart", [-10,10]);
    console.log()
}
