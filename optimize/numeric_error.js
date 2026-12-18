// 前方差分近似での最大誤差
    // 1/2 |f''(x)| h + ε/h * (|f(x+h)| + |f(x)|)
        // = sqrt(ε) * (1/2 |f''(x)| + |f(x+h)| + |f(x)|) )
    // hがfloatで表せないとき + ε/h
    // 

function grad_forword(x, func, h){
    return (func(x+h) - func(x)) / h;
} 
function grad_center(x, func, h){
        return (func(x+h) - func(x-h)) / (2*h);
} 

export function main(){
    // Number型は倍精度浮動小数点 (64bit)
    // console.log("epsilon", Number.EPSILON, "\n", 2**(-52) );
    console.log("\nepsilon^(1/2)", Math.sqrt(Number.EPSILON));
    // const gradiation = 1;
    // const f = (x) => x**2;
    const p = 3
    const f = (x)=> x ** p;
    const h = Math.sqrt(Number.EPSILON);
    // const x = 1;
    const eps = Number.EPSILON;
    // const x_list = [1,2];
    // for (const x of x_list){
    for (let i=0; i<10; i++){
        const x = Math.random() * 10**i;
        // const x = Math.random() * 1;
        const grad_f = grad_forword(x, f, h);
        const grad_ana = p*x**(p-1);
        const lap_ana = p*(p-1)*x**(p-2);
        const grad_f_error = Math.abs(grad_f - grad_ana);
        console.log("x:", x);
        console.log("grad_f_error: ", grad_f_error);
        console.log("log2 grad_f_error: ", Math.log2(grad_f_error));
        console.log("1/2 f^(2)(x) h: ", lap_ana / 2 * h);
        console.log("2*f(x)ε/h: ", 2*f(x) * eps / h);
        console.log("sum: ", lap_ana / 2 * h + 2*f(x) * eps / h);
        console.log("grad_f_error/sum: ", grad_f_error / (lap_ana / 2 * h + 2*f(x) * eps / h));
        console.log("C: ", lap_ana / 2 * h + 2*f(x));
    }
}