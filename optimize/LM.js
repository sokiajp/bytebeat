import { create, all } from "https://esm.sh/mathjs";
const math = create(all);

// 多項式モデル
    // y = Σ a_j x^j
// function model(x, a) {
//     let y = 0;
//     for (let j = 0; j < a.length; j++) {
//         y += a[j] * x ** j;
//     }
//     return y;
// }
function model(x, a) {
    let y = 0;
    for (let j = 0; j < a.length; j++) {
        // y += Math.exp(-a[j]*x) + a[j]* x**j;
        // y += Math.exp(-a[j]*x);
        y += a[j]*Math.sin(2*Math.PI*x*0.3);
    }
    // console.log(y);
    return y;
}


// 残差ベクトル
    // r_i = y_i - f(x_i,a)
function residual(x, y, a) {
    return y.map((yi, i) => yi - model(x[i], a));
}

// ヤコビアン
    // 前方差分近似 による数値微分を使用
        // f'(x) ~ ( f(x+h) - f(x) ) / h
        // 中心差分近似より精度は落ちるが、
    // J[i,j] = dr_i / da_j
function jacobian(x, a, h = 1e-6) {
    // h は √ε = 2^(-26) ~ 1e(-7.8) のスケールで誤差が最小になる
    const n = x.length;
    const m = a.length;
    const J = Array.from(
        { length: n },
        () => new Array(m).fill(0)
    );

    const f_x = x.map(xi => model(xi, a));
    for (let j = 0; j < m; j++) {
        const a_plus = [...a]; // 値渡し かつ shallow copy
        a_plus[j] += h;
        for (let i = 0; i < n; i++) {
            J[i][j] = (model(x[i], a_plus) - f_x[i]) / h;
        }
    }
    return J;
}

// ガウス・ニュートン法
function gaussNewton(x, y, a, maxIter = 10, tolerance = 1e-6) {
let r_norm;
    for (let iter = 0; iter < maxIter; iter++) {
        // a(s+1) = a(s) + delta
        // delta = (J^T J)^(-1) J^T r

const I = math.identity(a.length).toArray();
        // 正規方程式
        const r = residual(x, y, a);
        const J = jacobian(x, a);
        const JT = math.transpose(J);

const lambda = 0.01;
const delta = math.chain(
    math.inv( 
        math.add(
            math.multiply(JT, J),
            math.multiply(I, lambda)
        )
    )
).multiply(JT).multiply(r).done();
        // const delta = math.chain(
        //     math.inv( math.multiply(JT, J) )
        // ).multiply(JT).multiply(r).done();

        // パラメータの更新
        for (let j = 0; j < a.length; j++) {
            a[j] += delta[j];
        }
        // 収束判定
        // const delta_norm = math.multiply(math.transpose(delta), delta);
r_norm = math.multiply(math.transpose(r), r);
// console.log("delta_norm:", delta_norm);
// console.log("a:", a);
        // if (delta_norm < tolerance ** 2) {
if (r_norm < tolerance ** 2) {
            return {
                a,
                iterations: iter + 1,
                converged: true,
                r_norm: r_norm
            };
        }
    }
// const r_norm = math.multiply(math.transpose(r), r);
    return {
        a,
        iterations: maxIter,
        converged: false,
        r_norm: r_norm
    };
}

export function main(){
    // const x = [-2, -1, 0, 1, 2, 3];
    const x = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
    const a = [1,2,3,4,5]
    const y = x.map( v => model(v, a))

    // const a0 = Array(a.length).fill(0);
    // const a0 = [2,3,4,5,6];
    const a0 = Array.from({length:5}, ()=>Math.random()*5);
console.log("a0:",a0);
    const N = 100;
    const tol = 1e-15;
    const result = gaussNewton(x, y, a0, N, tol);

    console.log("iteration:", result.iterations);
    // console.log(result.a);
    console.log("a: ", result.a.map(n=>n.toFixed(2)));
    console.log("r_norm", result.r_norm);
}