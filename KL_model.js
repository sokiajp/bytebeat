
return (() => {
    const fs = 48000;
    

    let tube_num = 20;
    let uR = new Array(tube_num + 1).fill(0);
    let uL = new Array(tube_num + 1).fill(0);
    let uR_next = new Array(tube_num + 1).fill(0);
    let uL_next = new Array(tube_num + 1).fill(0);
    let r = new Array(tube_num + 1).fill(0);
    let r_glot = -0.75;
    let r_lip = -0.85;
    let area = new Array(tube_num).fill(1);
    let decay = 1;


    // area = [0.36,0.36,0.36,1.21,1.21, 1.21,2.25,2.25,2.25,2.25, 2.25,2.25,2.25,2.25,2.25, 2.25,2.25,2.25,2.25,2.25, 2.25,2.25];
        // let a = 1;
        // let b = 1;
    // area = [a,a,a,a,a, b,b,b,b,b, b,b,b,b,b, b,b,a,a,a];
    r[0] = r_glot;
    r[tube_num] = r_lip;
    uL[tube_num] = 0;

    for (let i=1; i<tube_num; i++){
        r[i] = (area[i-1] - area[i]) / (area[i-1] + area[i]);
    }

    return t => {
        let f0 = 180;
        let sine = Math.sin(2 * Math.PI * f0 * t);
        let saw = (f0*t%1)*2-1;
        let noise = random()*2-1
        let signal = saw;
//         let signal = 0;
//         for (let n=1; n<64; n++){
//         signal += 1/n/n * Math.sin(2 * Math.PI * n * f0 * t);
// }
        signal *= 0.3;
        u_in = signal;
        uR[0] = u_in;


        for (let i=0; i<tube_num+1; i++){
            uR_next[i] = (1 - r[i]) * uR[i] - r[i] * uL[i];
            uL_next[i] = r[i] * uR[i] + (1 + r[i]) * uL[i];
        }

        // u_out = uR[2];
        // u_out = (1 - r[2]) * uR[2] - r[2] * uL[2];

        // update uR,uL
        for (let i=0; i<tube_num; i++){
            uR[i+1] = uR_next[i] * decay;
            uL[i] = uL_next[i+1] * decay;
        }

        u_out = uR[2];

        signal = u_out;
        // signal = saw*0.5;

        return signal;
    };
})();
