import { get_line_chart } from "./Mychart.js";

function play_audio(u_out_ideal){
    let audioContext;
    let my_node;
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
        my_node = new AudioWorkletNode(audioContext, "MyAudioWorklet");

        analyser = audioContext.createAnalyser();
        analyser.fftSize = fft_size;
        analyser.smoothingTimeConstant = 0;

        my_node.connect(analyser);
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


class PlayAudio{
    constructor(){
        this.fs = 48000;
        this.fft_size = 8192;
        this.draw_waveform();
        this.draw_spectrum();
        this.run();
    }
    draw_waveform(){
        const sample_size = this.fft_size;
        const t = Array.from({length: sample_size}, (_, i) => i);
        // this.waveform は this.analizer で更新
        this.waveform = new Float32Array(sample_size);
        this.wave_chart = get_line_chart(
            t, this.waveform, "waveform", "u_out waveform", null, [-1, 1]
        );
        this.wave_chart.options.scales.x.title = {display: true, text: "Sample"};
        this.wave_chart.options.scales.y.title = {display: true, text: "Amp (Pa)"};
        this.wave_chart.update()
    }
    draw_spectrum(){
        const freq = Array.from(
                        {length: this.fft_size / 2},
                        (_, i) => i * this.fs / this.fft_size
                    )
        this.spectrum = new Float32Array(this.fft_size / 2);

        this.fft_chart = get_line_chart(
            freq, this.spectrum, 
            "fft", "u_out spectrum", null, [-120, 0]
        );

        // 理論値を実測値と同時に表示
        this.fft_chart.data.datasets.push({
                label: "ideal", 
                // data: u_out_ideal,
                pointRadius: 0,
                borderWidth: 1,
                borderColor: '#FF0000',
        });
        this.fft_chart.options.scales.x.type = "linear";
        this.fft_chart.update();
    }
    update_ideal_spectrum(u_out_ideal){
        this.fft_chart.data.datasets[1].data = u_out_ideal;
        this.fft_chart.update();
    }
    
    update_animation(){
        if (!this.analyser || this.audioContext.state !== "running") return;

        this.analyser.getFloatTimeDomainData(this.waveform);
        this.analyser.getFloatFrequencyData(this.spectrum);
        this.wave_chart.update();
        this.fft_chart.update();

        this.animationId = requestAnimationFrame(()=>this.update_animation());
    }
    run(){
        const start_button = document.getElementById("start");
        start_button.addEventListener("click", async () => {
            if (this.audioContext) {
                await this.audioContext.close();
                cancelAnimationFrame(this.animationId);
            }
            this.audioContext = new AudioContext();
            await this.audioContext.audioWorklet.addModule("MyAudioWorklet.js");
            this.my_node = new AudioWorkletNode(this.audioContext, "MyAudioWorklet");
            this.my_node.port.postMessage(this.parameters);

            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = this.fft_size;
            this.analyser.smoothingTimeConstant = 0;

            this.my_node.connect(this.analyser);
            this.analyser.connect(this.audioContext.destination);

            await this.audioContext.resume();

            this.update_animation();
        });

        const stop_button = document.getElementById("stop");
        stop_button.addEventListener("click", async () => {
            if (this.audioContext) {
                await this.audioContext.suspend();
                cancelAnimationFrame(this.animationId);
            }
        });
    }
    update_audio_parameters(area, rg, rl, f0, Rd){
        this.parameters = {
            area: area,
            rg: rg,
            rl: rl,
            f0: f0,
            Rd: Rd
        }

        if (this.audioContext){
            this.my_node.port.postMessage(this.parameters);
        }
    }
}

export {PlayAudio}