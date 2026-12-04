import {Glottis} from "./KL_model_modified.js";
// import {fft, utli} from 'https://cdn.jsdelivr.net/npm/fft.js/+esm';
import {fft, util} from 'https://cdn.jsdelivr.net/npm/fft-js@0.0.12/+esm';

class DisplayUGlot{
    constructor(Rd = 0.5){
        // u_in の分析
        this.wave_sample_num = 2**10;
        this.t = [...Array(this.wave_sample_num).keys()] 
        const glot = new Glottis();

        const LF_param = glot.get_LF_param(Rd);
        glot.setup(LF_param, this.wave_sample_num);
        this.u_in = glot.u_in_normalized;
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
            this.t, this.u_in, chart_id
        );
    }
    display_spectrum(chart_id){ // chart_id == "chart_u_in_fft"
        const phasors = fft(this.u_in);
        this.f = util.fftFreq(phasors, this.wave_sample_num);
        const mag = util.fftMag(phasors);
        this.level = mag.map(
            n => 20 * Math.log10(n / this.wave_sample_num)
        );
        const chart_u_in_fft = this.get_chart(this.f, this.level, chart_id);
        chart_u_in_fft.options.scales.x.type = "logarithmic";
        chart_u_in_fft.update();
    }
    display_spectrum_slope(chart_id){ // chart_id == 
        const diff_spectrum = this.level.slice(2).map(
            (val, i) => val - this.level[i]
        );
        const chart_slope = this.get_chart(
            this.f, [null, null,  ...diff_spectrum], chart_id
        );
        chart_slope.options.scales.x.type = "logarithmic";
        chart_slope.options.scales.y = {min: -35, max: 10};
        chart_slope.update();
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
                plugins: {dragData: false}
            }
        });
        return chart;
    }
}

function main(){
    const Rd = 0.5;
    const display_u_glot = new DisplayUGlot(Rd);
    display_u_glot.display_wave("chart_u_in");
    display_u_glot.display_spectrum("chart_u_in_fft");
    display_u_glot.display_spectrum_slope("chart_u_in_fft_slope");
}

export {DisplayUGlot}