import Chart from "https://esm.sh/chart.js/auto";
import dragDataPlugin from "https://esm.sh/chartjs-plugin-dragdata";

class InteractiveChart{
    constructor(initial_araa){
        this.area = initial_araa;
        this.x = Array.from({ length: this.area.length }, (_, i) => i);
        this.ctx = document.getElementById('interactive_chart');
    }
    run(callback_on_drag_end){
        this.chart = new Chart(this.ctx, {
            type: 'line',
            data: {
                labels: this.x,
                datasets: [{
                    label: '声道断面積',
                    data: this.area,
                    borderWidth: 2,
                    pointRadius: 10,
                    pointHoverRadius: 10,
                    pointBackgroundColor: 'blue',
                    tension: 0
                }]
            },
            options: {
                animation: false,
                responsive: false, // defaultでtrue: 画面サイズをウェブ画面の最大幅にする
                scales: {
                    //   x: {type: 'linear', min: -0.5,max: 4.5},
                    y: {min: 0,max: 6}
                },
                plugins: {
                    dragData: {
                        round: 2,//四捨五入
                        onDrag: (event, datasetIndex, index, value) => {
                        // onDragEnd: (event, datasetIndex, index, value)=> {
                            const area = this.chart.data.datasets[datasetIndex].data;
                            // console.log(area);
                            callback_on_drag_end(area);
                            // console.log(event, datasetIndex, index, value);
                        }
                    }
                }
            },
        });
    }
}

// const ch = new InteractiveChart(initial_araa=[1,2,3,2,3]);
// ch.run((area)=>console.log(area))

export {InteractiveChart};