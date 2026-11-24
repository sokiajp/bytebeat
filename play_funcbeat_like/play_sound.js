
class MyAudioWorklet extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.t = 0;
    const code_text = options.processorOptions.code;
    this.function_code = new Function(code_text)();
  }

  process(inputs, outputs) {
    const output = outputs[0][0];
    for (let i = 0; i < output.length; i++) {
      output[i] = this.function_code(this.t);
      // output[i] = this.code_context_sample(this.t);
      this.t++;
    }
    return true;
  }
  code_context_sample(t) {
    const fs = sampleRate;
    return Math.sin(2 * Math.PI * 440 * t / fs);
  }
}

registerProcessor("MyAudioWorklet", MyAudioWorklet);