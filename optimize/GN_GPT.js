import { create, all } from "https://esm.sh/mathjs";
const math = create(all);

// 多項式モデル
    // y = Σ a_j x^j
function model(x, a) {
    let y = 0;
    for (let j = 0; j < a.length; j++) {
        y += a[j]* x**j; // ok
        // y += a[j] * Math.sin(x * (j+1)); // ok
    }
    // return a[0]*Math.exp(a[1]*x);
    // return y**2/(1+Math.sqrt(math.abs(y))); // ok
    // return Math.sqrt(math.abs(y)) / (1+y); // たまに合うが大体発散する
    // return y**2; // ok
    return Math.sin(y); // NG
    // return 1 / (2+Math.sin(y)); // NG
    // return y; // ok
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
        const a_plus = [...a]; // 値渡し
        a_plus[j] += h;
        for (let i = 0; i < n; i++) {
            J[i][j] = (model(x[i], a_plus) - f_x[i]) / h;
        }
    }
    return J;
}

// ガウス・ニュートン法
function gaussNewton(x, y, a, maxIter = 10, tolerance = 1e-4) {
    for (let iter = 0; iter < maxIter; iter++) {
        // a(s+1) = a(s) + delta
        // delta = (J^T J)^(-1) J^T r

        // 正規方程式
        const r = residual(x, y, a);
        const J = jacobian(x, a);
        const JT = math.transpose(J);
        const delta = math.chain(
            math.inv( math.multiply(JT, J) )
        ).multiply(JT).multiply(r).done();

        // パラメータの更新
        for (let j = 0; j < a.length; j++) {
            a[j] += delta[j];
        }
        // 収束判定
        const delta_norm = math.multiply(math.transpose(delta), delta);
console.log("iter:",iter, ", delta_norm:", delta_norm);
        if (delta_norm < tolerance ** 2) {
            return {
                a,
                iterations: iter,
                converged: true,
            };
        }
    }
    return {
        a,
        iterations: maxIter,
        converged: false,
    };
}

export function main(){
    // const x = [-2, -1, 0, 1, 2, 3];
    // const x = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15];
const x = [];
for (let _x = 0; _x <= 2; _x += 0.1) {
    x.push(_x);
}
    // const x = [0,1,2,3,4];
// const a = Array.from({length:2}, ()=>Math.random()*10-5);
    const a = [1,2,3,4,5]
    // const a = [2,3]
    // const a0 = Array(a.length).fill(0);
const a0 = Array.from({length:5}, ()=>Math.random()*5);
// console.log("a0:",a0);

    const y = x.map( v => model(v, a));

    const N = 100;
    const tol = 1e-4;
    const result = gaussNewton(x, y, a0, N, tol);

    console.log("iteration:", result.iterations);
    // console.log(result.a);
    console.log("a    :", a.map(n=>n.toFixed(2)))
    console.log("a_opt:", result.a.map(n=>n.toFixed(2)));
}