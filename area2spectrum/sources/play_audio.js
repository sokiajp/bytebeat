import { get_line_chart } from "./Mychart.js";

export function play_audio(){
    let audioContext;
    let MyNode;
    let analyser;
    let animationId;

    const fs = 48000;
    const fft_size = 8192;
    const sample_size = fft_size;

    const freq = Array.from(
                    {length: fft_size / 2},
                    (_, i) => i * fs / fft_size
                )
    const spectrum = new Float32Array(fft_size / 2);

    const t = Array.from({length: sample_size}, (_, i) => i);
    const waveform = new Float32Array(sample_size);

    const waveChart = get_line_chart(
        t, waveform, "waveform", "u_out waveform", null, [-1, 1]
    );
        
    waveChart.options.scales.x.title = {display: true, text: "Sample"};
    waveChart.options.scales.y.title = {display: true, text: "Amp (Pa)"};
    // waveChart.data.datasets[0].pointRadius = 0;
    // waveChart.data.datasets[0].borderWidth = 1;
    waveChart.update()


    // const waveChart = new Chart(
    //     document.getElementById("waveform"),
    //     {
    //         type: "line",
    //         data: {
    //             labels: Array.from({length: N}, (_, i) => i),
    //             datasets: [{
    //                 data: waveform,
    //                 pointRadius: 0,
    //                 borderWidth: 1
    //             }]
    //         },
    //         options: {
    //             animation: false,
    //             scales: {
    //                 x: { title: {display: true, text: "Sample"} },
    //                 y: { title: {display: true, text: "Amplitude"} }
    //             }
    //         }
    //     }
    // );

    const fftChart = get_line_chart(
        freq, spectrum, "fft", "u_out spectrum", [0,freq.length/2], [-100, 0]
    );
        
    // fftChart.options.scales.x.title = {display: true, text: "Frequency (Hz)"};
    // fftChart.options.scales.y.title = {display: true, text: "Magnitude (dB)"};
    // fftChart.data.datasets[0].pointRadius = 0;
    // fftChart.data.datasets[0].borderWidth = 1;
    fftChart.update()


    // const fftChart = new Chart(
    //     document.getElementById("fft"),
    //     {
    //         type: "line",
    //         data: {
    //             labels: Array.from(
    //                 {length: fft_size / 2},
    //                 (_, i) => i * fs / fft_size
    //             ),
    //             datasets: [{
    //                 data: spectrum,
    //                 pointRadius: 0,
    //                 borderWidth: 1
    //             }]
    //         },
    //         options: {
    //             animation: false,
    //             scales: {
    //                 x: {
    //                     // type: "logarithmic",
    //                     max: 12000,
    //                     title: {display: true, text: "Frequency (Hz)"}
    //                 },
    //                 y: {
    //                     min: -100,
    //                     max: 0,
    //                     title: {display: true, text: "Magnitude (dB)"}
    //                 }
    //             }
    //         }
    //     }
    // );


    function update(){
        if (!analyser || audioContext.state !== "running") return;

        analyser.getFloatTimeDomainData(waveform);
        analyser.getFloatFrequencyData(spectrum);

        waveChart.update("none");
        fftChart.update("none");

        animationId = requestAnimationFrame(update);
    }

    document.getElementById("start").addEventListener("click", async () => {
        if (audioContext) {
            await audioContext.close();
            cancelAnimationFrame(animationId);
        }

        audioContext = new AudioContext();

        await audioContext.audioWorklet.addModule("MyAudioWorklet.js");

        MyNode = new AudioWorkletNode(audioContext, "MyAudioWorklet");

        // AnalyserNode
        analyser = audioContext.createAnalyser();
        analyser.fftSize = fft_size;
        analyser.smoothingTimeConstant = 0;

        MyNode.connect(analyser);
        analyser.connect(audioContext.destination);

        await audioContext.resume();

        update();
    });

    document.getElementById("stop").addEventListener("click", async () => {
        if (audioContext) {
            await audioContext.suspend();
            cancelAnimationFrame(animationId);
        }
    });
}