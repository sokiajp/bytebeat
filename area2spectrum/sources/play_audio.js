import { get_line_chart } from "./Mychart.js";

export function play_audio(u_out_ideal){
    let audioContext;
    let MyNode;
    let analyser;
    let animationId;

    const fs = 48000;
    const fft_size = 8192;
    const sample_size = fft_size;

    const t = Array.from({length: sample_size}, (_, i) => i);
    const waveform = new Float32Array(sample_size);

    const freq = Array.from(
                    {length: fft_size / 2},
                    (_, i) => i * fs / fft_size
                )
    const spectrum = new Float32Array(fft_size / 2);


    const waveChart = get_line_chart(
        t, waveform, "waveform", "u_out waveform", null, [-1, 1]
    );
        
    waveChart.options.scales.x.title = {display: true, text: "Sample"};
    waveChart.options.scales.y.title = {display: true, text: "Amp (Pa)"};
    waveChart.update()


    // ブラックマン窓で13.5dB低くなる
    const fftChart = get_line_chart(
        freq, spectrum, 
        // "fft", "u_out spectrum", [0,freq.length/2], [-100, 0]
        "fft", "u_out spectrum", null, [-120, 0]
    );

    // 理論値を実測値と同時に表示
    fftChart.data.datasets.push({
            label: "ideal", 
            data: u_out_ideal,
            pointRadius: 0,
            borderWidth: 1,
            borderColor: '#FF0000',
    });
    fftChart.options.scales.x.type = "linear";
    fftChart.update();


    function update(){
        if (!analyser || audioContext.state !== "running") return;

        analyser.getFloatTimeDomainData(waveform);
        analyser.getFloatFrequencyData(spectrum);

        waveChart.update();
        fftChart.update();

        animationId = requestAnimationFrame(update);
    }

    const start_button = document.getElementById("start");
    start_button.addEventListener("click", async () => {
        if (audioContext) {
            await audioContext.close();
            cancelAnimationFrame(animationId);
        }
        audioContext = new AudioContext();
        await audioContext.audioWorklet.addModule("MyAudioWorklet.js");
        MyNode = new AudioWorkletNode(audioContext, "MyAudioWorklet");

        analyser = audioContext.createAnalyser();
        analyser.fftSize = fft_size;
        analyser.smoothingTimeConstant = 0;

        MyNode.connect(analyser);
        analyser.connect(audioContext.destination);

        await audioContext.resume();

        update();
    });

    const stop_button = document.getElementById("stop");
    stop_button.addEventListener("click", async () => {
        if (audioContext) {
            await audioContext.suspend();
            cancelAnimationFrame(animationId);
        }
    });
}