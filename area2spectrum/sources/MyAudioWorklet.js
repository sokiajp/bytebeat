import { main } from "./KL_model_modified.js";

class MyAudioWorklet extends AudioWorkletProcessor {
  constructor() {
    super();

    this.port.onmessage = (event)=>{
        const data = event.data;
        this.area = data.area;
        this.rg = data.rg;
        this.rl = data.rl;
        this.f0 = data.f0;
        this.Rd = data.Rd;
    this.t = 0;
    this.sequential_process = this.code_context_sample();

      };

  }

  process(inputs, outputs) {
    const fs = 48000;
    const output = outputs[0][0];
    for (let i = 0; i < output.length; i++) {
      output[i] = this.sequential_process(this.t / fs);
      this.t++;
    }
    return true;
  }
  code_context_sample() {
// console.log(this);
// console.log(this.area);
    // const area = [
    //   0.36,0.36,0.36,1.21,1.21,
    //   0.39,0.34,0.4,0.59,0.95,
    //   1.52,2.29,3.23,4.2,5.05,
    //   5.63,5.82,5.59,4.78,2.25,
    //   2.25,2.25
    // ]
    return main(this.area, this.rg, this.rl, this.f0, this.Rd);
  }
}

registerProcessor("MyAudioWorklet", MyAudioWorklet);