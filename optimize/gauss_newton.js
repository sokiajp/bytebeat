// import { create, all } from "https://esm.sh/mathjs";
// const math = create(all);

// Gradient Descent Least Square method
// 勾配法　最小二乗法

// a(n+1) = a(n) -  * J^T * r
// J : ヤコビアン, r: 残差ベクトル

// const FLOAT_MACHINE_EPSILON = 2**(-52);
// 2^(-23) : 約 1.2*10^-7 
// const SQRT_FLOAT_MACHINE_EPSILON = Math.sqrt(FLOAT_MACHINE_EPSILON);
// 2**(-23/2) : 約 3*10^-4 

// モデル関数
function model(x, a) {
    // const [a1, a2] = a;
    // return a1 * Math.exp(a2 * x);
    let out = 0;
    for (let i=0; i<a.length; i++){
        out += a[i] * x ** i;
    }
    return out;
}

// 観測データ
const data = Array.from({ length: 10 }, (_, i) => {
    const _x = i * 0.1;
    return {
        x: _x,
        y: model(_x, [2, 3, 4,5])
        // y: model(_x, [2,3])
    };
});

// 残差平方和
function loss(a) {
    let E = 0;
    for (const { x, y } of data) {
        const r = model(x, a) - y;
        E += r ** 2;
    }
    return E;
}

// 勾配
function grad(a, func, h=Math.sqrt(Number.EPSILON)) {
    return a.map((_, i) => {
        const aPlus = [...a];
        const aMinus = [...a];
        aPlus[i] += h;
        return (func(aPlus) - func(a)) / h;
        // aMinus[i] -= h;
        // return (func(aPlus) - func(a)) / (2 * h);
    });
}

function get_jacobiann(a, func_model, data){
    const rows = a.length;
    const cols = data.length;
    const J = Array.from({length:rows}, ()=>Array(cols).fill(0));
    for (let i=0; i<rows; i++){
        
    }
}

// 勾配降下法
function gradientDescent(a, alpha, iterations) {
    // let _loss = Infinity;
    for (let i = 0; i < iterations; i++) {
        const g = grad(a, loss);
        console.log(g);
        console.log(i);
        a = a.map((v, j) =>
            v - alpha * g[j]
        );

        // if (loss(a) < Math.sqrt(Number.EPSILON)){
            // 二乗平均 < ε^(1/2)
                // つまり 二乗平均平方根 < ε^(1/4) = 2^(-13)

        // loss が一定以下になったら終了
        // if (Math.sqrt(loss(a)) < 0.01){
        //     console.log(i);
        //     break;
        // }

        // loss の変化量が一定以下になったら終了
        // if (_loss - loss(a) < 0.0001){
        //     console.log(i);
        //     break;
        // }
        // _loss = loss(a);

        // if (i%1000==0){
        //     console.log(loss(a));
        // }

    }
    return a;
}

export function main(){
    // 実行
    const a_init = [0, 0, 0, 0 ];
    const alpha = 1e-3;
    const iter = 1;
    const result = gradientDescent(a_init, alpha, iter);
    console.log("推定結果:", result);
    console.log("最終誤差:", loss(result));
    // console.log("最終誤差:", Math.log2(Math.sqrt(loss(result))));
    // console.log(0.23e3); // ex. 3e-2 = 3 * 10^(-2)
}
