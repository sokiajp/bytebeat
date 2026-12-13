import { Transfer } from "./transfer.js"
import { DisplayUGlot } from "./display_u_glot.js"
import { Slider } from "./slider.js"
import { PlayAudio } from "./play_audio.js"
import { get_line_chart } from "./Mychart.js"
// import {DrawRadiation} from "./draw_radiation.js"

const f0_slider = new Slider("f0");
const rg_slider = new Slider("rg");
// const rl_slider = new Slider("rl");
const area_num_slider = new Slider("area_num");
// const T_inv_slider = new Slider("T_inv");
// tract_length = 
const Rd_slider = new Slider("Rd");

const area = [
    0.36, 0.36, 0.36, 1.21, 1.21,
    0.39, 0.34, 0.4, 0.59, 0.95,
    1.52, 2.29, 3.23, 4.2, 5.05,
    5.63, 5.82, 5.59, 4.78, 2.25,
    2.25, 2.25
];

const fs = 48000;
const f_max = fs / 2;
// freq_smoothとfreq_harmonics を用意

// transfer function
const rg = rg_slider.value;
// const rl = rl_slider.value;
const transfer_smooth = new Transfer(f_max / 2 / 10);
const gain = transfer_smooth.get_tract_gain(area, rg);
transfer_smooth.draw_chart(gain);

// radiation
// const draw_radiation = new DrawRadiation();
// draw_radiation.draw(area);

// area
const area_x = Array.from(
    { length: area.length }, (_, i) => i
);
const area_graph = get_line_chart(
    area_x, area, "area_chart", "area", null, [0, 6]
);
area_graph.data.datasets[0].borderWidth = 2;
area_graph.data.datasets[0].pointRadius = 10;
area_graph.data.datasets[0].pointHoverRadius = 10;
area_graph.options.plugins = {
    dragData: {
        onDrag: (event, datasetIndex, index, value) => {
            const area = area_graph.data.datasets[datasetIndex].data;
            const rg = rg_slider.value;
            // const rl = rl_slider.value;
            transfer_smooth.update_chart(area, rg);
            // if (index == area.length - 1){
            //   draw_radiation.update(area);
            // }
            update_u_out();
        }
    }
}
area_graph.update();

rg_slider.set_callback((rg) => {
    const area = area_graph.data.datasets[0].data;
    // const rl = rl_slider.value;
    transfer_smooth.update_chart(area, rg);
    update_u_out();
})
//       rl_slider.set_callback((rl)=>{
//         const area = area_graph.data.datasets[0].data;
//         const rg = rg_slider.value;
//         transfer_smooth.update_chart(area, rg);
// update_u_out();
//       })

const tract_length_element = document.getElementById("tract_length");

area_num_slider.set_callback((n) => {
    // area graph
    const area_x = Array.from(
        { length: n }, (_, i) => i
    );
    const initial_area = Array(n).fill(1);
    area_graph.data.labels = area_x;
    area_graph.data.datasets[0].data = initial_area;
    area_graph.update();
    // tract filter
    const rg = rg_slider.value;
    // const rl = rl_slider.value;
    transfer_smooth.update_chart(initial_area, rg);
    // radiation
    // draw_radiation.update(initial_area);
    // tract length
    tract_length_element.textContent = Math.round(340 / 48000 * n * 100 * 100) / 100;
    update_u_out();
});
tract_length_element.textContent = Math.round(340 / 48000 * area_num_slider.value * 100 * 100) / 100;


Rd_slider.set_callback((Rd) => {
    display_u_glot.update_charts(Rd);
    update_u_out();
});
const Rd = Rd_slider.value;
const display_u_glot = new DisplayUGlot();
display_u_glot.display_charts(Rd);

// let fn = [];
let transfer_harmonics;
// let radiation_harmonics;

// 二重で書いてる
const f0 = f0_slider.value;
// fn = Array.from({length: f_max/f0}, (_, i) => i * f0);
transfer_harmonics = new Transfer(f_max / f0, f_max);
// radiation_harmonics = new DrawRadiation(f_max/f0);


f0_slider.set_callback((f0) => {
    const N = Math.floor(f_max / f0);
    // fn = Array.from({length: N}, (_, i) => i * f0);
    transfer_harmonics = new Transfer(N, f_max);
    // radiation_harmonics = new DrawRadiation(N);
    update_u_out();
})

const play_audio = new PlayAudio();

update_u_out();
// 理論 u_out スペクトル
function update_u_out() {
    const f0 = f0_slider.value;
    const area = area_graph.data.datasets[0].data;
    const rg = rg_slider.value;
    // const rl = rl_slider.value;
    const N = Math.floor(f_max / f0);
    let u_out_ideal = Array(N);

    const harmonics_gain = transfer_harmonics.get_tract_gain(area, rg);

    // radiation_harmonics.setup(area);
    // const radiation_harmonics_level = radiation_harmonics.radiation_level;

    for (let i = 0; i < N; i++) {
        u_out_ideal[i] =
            display_u_glot.level[i]
            + harmonics_gain[i]
            // + radiation_harmonics_level[i]
            + 20 * Math.log10(10);
    }
    // 音声出力
    // ブラックマン窓で13.5dB低くなる
    const correction = 20 * Math.log10(0.42) + 20 * Math.log10(1 / 2); // -13;
    u_out_ideal = u_out_ideal.map((val, i) => { return { x: i * f0, y: val + correction } });
    // play_audio(u_out_ideal);
    play_audio.update_ideal_spectrum(u_out_ideal);
    play_audio.update_audio_parameters(area, rg, f0, Rd_slider.value);
}