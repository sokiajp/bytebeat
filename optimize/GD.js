// Gradient Descent Least Square method
// 勾配法　最小二乗法

// a(n+1) = a(n) - alpha * 2 * J^T * r
// J : ヤコビアン, r: 残差ベクトル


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
const data = Array.from({ length: 5 }, (_, i) => {
    const _x = i * 1;
    return {
        x: _x,
        y: model(_x, [1,2,3,4,5])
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
function grad(a, func, h=1e-5) {
    return a.map((_, i) => {
        const aPlus = [...a];
        const aMinus = [...a];
        aPlus[i] += h;
        aMinus[i] -= h;
        return (func(aPlus) - func(aMinus)) / (2 * h);
    });
}

// 勾配降下法
function gradientDescent(a, alpha, iterations) {
    for (let i = 0; i < iterations; i++) {
        const g = grad(a, loss);
        a = a.map((v, j) =>
            v - alpha * g[j]
        );
        // if (i % 1000 === 0) console.log(i, loss(a), a);
        
        // loss が一定以下になったら終了
        if (Math.sqrt(loss(a)) < 0.01){
            console.log(i);
            break;
        }
    }
    return a;
}

export function main(){
    // 実行
    const a_init = [0,0,0,0,0];
    const alpha = 1e-5;
    const iter = 1e4;
    const result = gradientDescent(a_init, alpha, iter);
    console.log("推定結果:", result);
    console.log("最終誤差:", loss(result));
    // console.log(0.23e3); // ex. 3e-2 = 3 * 10^(-2)
}
