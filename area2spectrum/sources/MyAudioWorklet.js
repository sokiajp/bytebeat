import { main } from "./KL_model.js";

class MyAudioWorklet extends AudioWorkletProcessor {
    constructor() {
        super();
        this.t = 0;
        const area = [
            0.36, 0.36, 0.36, 1.21, 1.21,
            0.39, 0.34, 0.4, 0.59, 0.95,
            1.52, 2.29, 3.23, 4.2, 5.05,
            5.63, 5.82, 5.59, 4.78, 2.25,
            2.25, 2.25
        ];
        const rg = -0.75;
        const rl = -0.85;
        const f0 = 120;
        const Rd = 0.6;
        this.audio = main(area, rg, rl, f0, Rd);
        // KL_model.js の main
        // ややこしいので名前を変えてもいい

        this.port.onmessage = (event) => {
            const data = event.data;
            const area = data.area;
            const rg = data.rg;
            const rl = data.rl;
            const f0 = data.f0;
            const Rd = data.Rd;
            this.audio.update_parameters(area, rg, rl, f0, Rd);
        };

    }

    process(inputs, outputs) {
        const fs = 48000;
        const output = outputs[0][0];
        for (let i = 0; i < output.length; i++) {
            output[i] = this.audio.process(this.t / fs);
            this.t++;
        }
        return true;
    }
}

registerProcessor("MyAudioWorklet", MyAudioWorklet);