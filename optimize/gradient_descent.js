// 最適化問題
    // 最適解 x0 = argmin_x f(x) を求める
// 勾配降下法(最急降下法)
    // x_(n+1) = x_n - ∇f(x_n)
  
function grad(func, x, h = 0.01) {
    return x.map((_, i) => {
        const xPlus = [...x];
        const xMinus = [...x];
        xPlus[i] += h;
        xMinus[i] -= h;
        return (func(xPlus) - func(xMinus)) / (2 * h);
    });
}

function gradientDescent(func, x0, epochs, learningRate) {
    let x = x0;
    for (let i = 0; i < epochs; i++) {
        const gradient = grad(func, x);
        x = gradient.map((val, i) => x[i] - learningRate * val);
    }
    return x;
}

export function main() {
    function f(x) {
        const a = [3, 4];
        let out = 0;
        for (let i=0; i<a.length; i++){
            out += (x[i] - a[i]) ** 2;
        }
        return out;
        // return (x[0] - 3) ** 2 + (x[1] - 4) ** 2;
    };
    const x0 = [0, 0];
    const alpha = 0.2;
    const epochs = 10;

    const x_opt = gradientDescent(f, x0, epochs, alpha);

    console.log(`x_opt = ${x_opt}`);
    console.log(`x_ideal = [3, 4]`);
    console.log(`f(x_opt) = ${f(x_opt)}`);
    console.log(`f(x_ideal) = 0`);
}
