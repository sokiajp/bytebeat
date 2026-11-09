
return (() => {
    const fs = 48000;
    
    return t => {
        let f0 = 440;
        let sine = Math.sin(2 * Math.PI * f0 * t);
        let saw = (f0*t%1)*2-1;
        let noise = random()*2-1
        let signal = saw;
        signal *= 0.3;

        let tube_num = 2;
        let uR = [0,0,0];
        let uL = [0,0,0];
        let uR_next = [0,0,0];
        let uL_next = [0,0,0];
        let r = [1];
        let r_glot = 0.75;
        let r_lip = -0.85;

        uR_next[0] = u_in + r_glot * uL[0];
        uL_next[2] = r_lip * uR[1];

        uR_next[1] = (1 - r[0]) * uR[1] - r[0] * uL[1];
        uL_next[1] = r[0] * uR[2] + (1 + r[0]) * uL[1];
        u_out = uR[2]

        uR[1] = uR_next[0] * 0.999;
        uR[2] = uR_next[1] * 0.999;
        uL[0] = uL_next[1] * 0.999;
        uL[1] = uL_next[2] * 0.999;

        signal = u_out;

        return signal;
    };
})();
