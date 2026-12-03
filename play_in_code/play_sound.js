import { main } from "../area2spectrum/sources/KL_model_modified.js";


class MyAudioWorklet extends AudioWorkletProcessor {
  constructor(options) {
    // super();

    // options から引数を取得
    super(options);
    // this.area_input = options.processorOptions;
    const D = options.processorOptions;
    this.area_input = D.map(num => num ** 1);
    this.t = 0;
    this.sequential_process = this.code_context_sample();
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
    const area_input = this.area_input;
    // const glot = Glottis();
    return main(area_input);
  }
}

registerProcessor("MyAudioWorklet", MyAudioWorklet);