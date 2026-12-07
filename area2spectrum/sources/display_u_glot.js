import {Glottis} from "./KL_model_modified.js";
// import {fft, utli} from 'https://cdn.jsdelivr.net/npm/fft.js/+esm';
import {fft, util} from 'https://cdn.jsdelivr.net/npm/fft-js@0.0.12/+esm';
import Chart from "https://esm.sh/chart.js/auto";

class DisplayUGlot{
    constructor(N = 2**10){
        // u_in の分析
        this.wave_sample_num = N;
        this.t = [...Array(this.wave_sample_num).keys()] 
        this.glot = new Glottis();
    }
    set_u_glot(Rd=0.6){
        // u_glot
        const LF_param = this.glot.get_LF_param(Rd);
        this.glot.setup(LF_param, this.wave_sample_num);
        this.u_in = this.glot.u_in_normalized;

        // u_glot_fft
        const phasors = fft(this.u_in);
        this.f = util.fftFreq(phasors, this.wave_sample_num);
        let mag = util.fftMag(phasors);
        mag = mag.map(n => n / (this.wave_sample_num/2) )
            // 正の周波数の数で割る
        this.level = mag.map( n => 20 * Math.log10(n) );
        // this.level[0] = null;
            // 直流成分が低すぎるから見やすいように消しておく

        // u_glot_fft_slope
        this.diff_spectrum = Array(this.level.length).fill(null);
        for (let i=0; i<this.level.length / 2; i++){
            // 20*log10(i*2) - 20*log10(i) = 20*log10(2)
            const val = (this.level[i*2] - this.level[i]) / (20 * Math.log10(2));
            // const val = (this.level[i*2] - this.level[i]);
            this.diff_spectrum[i] = val;
        }
    }

    get_chart(x, y, chart_id){
        const ctx = document.getElementById(chart_id);
        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: x,
                datasets:[{
                    label: chart_id, 
                    data: y,
                    // pointRadius: 0
                }],
            },
            options: {
                animation: false,
                responsive: false,
                // scale: {
                //     y: {min: -15, max: 25}
                // },
                plugins: {dragData: false}
            }
        });
        return chart;
    }
    display_wave(chart_id){ // chart_id == "chart_u_in"
        this.chart_u_in = this.get_chart(
            this.t, this.u_in, chart_id, "u_glot (time domain) 音圧実効値一定"
        );
        this.chart_u_in.options.scales.y = {
            min: 0, max: 1
        }
        this.chart_u_in.update();
    }
    display_spectrum(chart_id){ // chart_id == "chart_u_in_fft"
        this.chart_u_in_fft = this.get_chart(
            this.f, this.level, chart_id, "u_glot spectrum (dB)"
        );
        this.chart_u_in_fft.options.scales.x.type = "logarithmic";
        this.chart_u_in_fft.options.scales.y = {
            min: -200, max: 0
        }
        this.chart_u_in_fft.update();
    }
    display_spectrum_slope(chart_id){ // chart_id == 
        this.chart_slope = this.get_chart(
            // this.f, [null, null,  ...this.diff_spectrum], chart_id
            this.f, this.diff_spectrum, chart_id, 
            "u_glot spectrum slope (y: fが2倍になると音圧[Pa]が2^y倍)"
        );
        this.chart_slope.options.scales.x.type = "logarithmic";
        this.chart_slope.options.scales.y = {
            min: -4, max: 0
        };
        this.chart_slope.update();
    }

    display_charts(Rd){
        this.set_u_glot(Rd);
        this.display_wave("chart_u_in");
        this.display_spectrum("chart_u_in_fft");
        this.display_spectrum_slope("chart_u_in_fft_slope");
    }
    
    update_charts(Rd){
        // chart.data.datasets[0].data = y;
        this.set_u_glot(Rd);
        this.chart_u_in.data.datasets[0].data = this.u_in;
        this.chart_u_in.update();
        this.chart_u_in_fft.data.datasets[0].data = this.level;
        this.chart_u_in_fft.update();
        this.chart_slope.data.datasets[0].data = this.diff_spectrum;
        this.chart_slope.update();
        // this.display_spectrum("chart_u_in_fft");
        // this.display_spectrum_slope("chart_u_in_fft_slope");
    }
    get_chart(x, y, chart_id, title){
        const ctx = document.getElementById(chart_id);
        const chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: x,
                datasets:[{
                label: title, 
                data: y,
                // pointRadius: 0
                }],
            },
            options: {
                animation: false,
                responsive: false,
                plugins: {dragData: false}
            }
        });
        return chart;
    }
}

function main(){
    const Rd = 0.5;
    const display_u_glot = new DisplayUGlot();
    display_u_glot.display_charts(Rd);
    // display_u_glot.set_u_glot(Rd);
    // display_u_glot.display_wave("chart_u_in");
    // display_u_glot.display_spectrum("chart_u_in_fft");
    // display_u_glot.display_spectrum_slope("chart_u_in_fft_slope");
}

export {DisplayUGlot}