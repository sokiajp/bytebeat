// 放射インピーダンス
    // Z_rad := P/U
    // |P| = |Z_rad| * |U|
    // https://www.ne.jp/asahi/shiga/home/MyRoom/9522soundimpedance.pdf

// 呼吸球
    // Z_rad = (ρc/S) ((ka)^2 + ika) / (1+(ka)^2)
    // |Z_rad|^2 = (ρc/S) ((ka)^4 + (ka)^2) / (1+(ka)^2)^2
        // = (ρc/S) (ka)^2 ((ka)^2 + 1) / (1+(ka)^2)^2
        // = (ρc/S) (ka)^2 /(1 + (ka)^2)
    // n次ハイパス(バターワース)
        // |H(w)|^2 = w^(2n) / (1 + (w/w_c)^(2n))
    // よって 呼吸球の場合、1次ハイパス(バターワース) で書ける

// 円形ピストン
    // Z_rad = (ρc/S) (R + iX)
        // S = pi a^2
        // ka = 2 pi a / λ
        // R(ka) = 1 - J_1 (2ka) / (ka)
            // ~ (ka)^2 / 2
        // X(ka) = H_1(2ka) / (ka)
            // フランジなしの場合
                // ~ 0.6133 ka
        // Z_rad ~ (ρc/S) ( 0.5(ka)^2 + i 0.6133 ka)

import {get_line_chart} from "../Mychart.js"

class DrawRadiation{
    constructor(N=1000, fs=48000){
        const f_max = fs / 2;
        const df = f_max / N;
        this.freq = Float64Array.from({length: N}, (_, i) => df * i);
        // this.radiation_level;
    }
    setup(area){
        const area_lip = area[area.length-1];
        const radius_lip = Math.sqrt(area_lip / Math.PI);




        // const fc = 340 / (2 * Math.PI * radius_lip * 10**(-2));
        const fc = 0.5 * 340 / (2 * Math.PI * radius_lip * 10**(-2));



        // 20 * Math.log10(f / Math.sqrt(f**2 + fc**2))
        // = 10 * Math.log10(f ** 2 / f**2 + fc**2)
        this.radiation_level = this.freq.map(f => 
            10 * Math.log10(f ** 2 / (f**2 + fc**2))
        );
    }
    draw(area){
        this.setup(area);
        this.radiation_chart = get_line_chart(
            this.freq, this.radiation_level, "radiation_chart", "radiation_chart"
        );
        // this.radiation_chart.options.scales.x.type = "logarithmic";
        this.radiation_chart.options.scales.y = {
            min: -100,
            max: 0
        };
        this.radiation_chart.update();
    }
    update(area){
        this.setup(area);
        this.radiation_chart.data.datasets[0].data = this.radiation_level;
        this.radiation_chart.update();
    }
}

export {DrawRadiation};