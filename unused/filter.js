// return (() => {
//     let y = 0;
//     const cutoff = 1000;
//     const sr = 48000;
//     const a = 1 - exp(-2 * PI * cutoff / sr);

//     return t => {
// //        const x = sin(2 * PI * 440 * t);
// 			// const x = (t*700%1)*2-1;
// 			x=random()*2-1;
//         y += a * (x - y);
//         return y;
//     };
// })();

return (() => {
    const fs = 48000;
    const f0 = 1000;
    const Q = 1 / sqrt(2);

    const w = 2 * PI * f0 / fs;
    const alpha = sin(w) / (2 * Q);

    const b0 = (1 - cos(w)) / (2 * (1 + alpha));
    const b1 = (1 - cos(w)) / (1 + alpha);
    const b2 = b0;

    const a1 = -2 * cos(w) / (1 + alpha);
    const a2 = (1 - alpha) / (1 + alpha);

    let x1 = 0, x2 = 0;
    let y1 = 0, y2 = 0;

    return t => {
        // const x0 = ((t * 440 / fs) % 256) - 128;
		  x0=random()*2-1;

        const y0 =
            b0 * x0 +
            b1 * x1 +
            b2 * x2 -
            a1 * y1 -
            a2 * y2;

        x2 = x1;
        x1 = x0;
        y2 = y1;
        y1 = y0;

        return y0;
    };
})();


// return (() => {
//     let y = 0;
//     const cutoff = 1000;
//     const sr = 48000;
//     const a = 1 - exp(-2 * PI * cutoff / sr);

//     return t => {
// //        const x = sin(2 * PI * 440 * t);
// 			// const x = (t*700%1)*2-1;
// 			x=random()*2-1;
//         y += a * (x - y);
//         return y;
//     };
// })();
