
// import Chart from "https://esm.sh/chart.js/auto"
import {get_line_chart} from "../core/Mychart.js"

class GradientDecent{
    // constructor(func, x0, epochs, alpha){
    //     Object.assign(this, { func, x0, epochs, alpha });
    // }
    grad(func, x, h = 1e-6) {
        return (func(x + h) - func(x)) / h;
    }
    gradient_descent(func, x0, epochs, alpha) {
        let x = x0;
        const x_search = [x0]
        for (let i = 0; i < epochs; i++) {
            const gradient = this.grad(func, x);
            x = x - alpha * gradient;
            x_search.push(x);
        }
        this.x_search = x_search;
        this.func = func;
        return x;
    }
    display(){
        const bounds_x = [-10, 10];
        const N = 100;
        const x = Array.from(
            {length: N+1}, 
            (_,i)=> bounds_x[0] + i / N * (bounds_x[1] - bounds_x[0])
        );
        const data_ideal = x.map(
            val=>{return {x:val, y:this.func(val)}}
        );
        this.chart = get_line_chart(x, data_ideal, "chart", "chart");
        // this.chart.options.scales.x.type = "linear";

    }
}



function tmp(){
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

export function main() {
    function loss(x) {
        return Math.pow(x - 3, 2) + 2;
    };
    const x0 = 0;
    const alpha = 0.2;
    const epochs = 10;

    const GD = new GradientDecent();
    // const [x_opt, x_search] = gradientDescent_single(loss, x0, epochs, alpha);
    const x_opt = GD.gradient_descent(loss, x0, epochs, alpha);
    console.log("x_opt:", x_opt);
    GD.display();
}
