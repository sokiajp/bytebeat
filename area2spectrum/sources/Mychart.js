// import {Chart} from "https://code4fukui.github.io/Chart-es/Chart.js"
import Chart from "https://esm.sh/chart.js/auto";
// "https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js";
// "https://cdn.jsdelivr.net/npm/chartjs-plugin-dragdata"
import dragDataPlugin from "https://esm.sh/chartjs-plugin-dragdata";

// export class MyChart{
export function get_line_chart(x, y, chart_id, title, x_range=null, y_range=null){
    const ctx = document.getElementById(chart_id);
    const chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: x,
            datasets:[{
            label: title, 
            data: y,
            pointRadius: 0,
            borderWidth: 1
            }],
        },
        options: {
            animation: false,
            // maintainAspectRatio: false,
            plugins: {dragData: false}
        }
    });
    if (x_range){
        chart.options.scales.x = {
            min: x_range[0],
            max: x_range[1]
        }
        chart.update();
    }
    if (y_range){
        chart.options.scales.y = {
            min: y_range[0],
            max: y_range[1]
        }
        chart.update();
    }

    return chart;
}