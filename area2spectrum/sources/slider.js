class Slider{
    constructor(slider_id){
        const slider = document.getElementById(slider_id + "_slider");
        const number = document.getElementById(slider_id + "_number");
    
        number.min = slider.min;
        number.max = slider.max;
        number.step = slider.step;
        number.value = slider.value;
        this.value = Number(number.value);

        // スライダー → 数値入力
        slider.addEventListener("input", () => {
            this.value = Number(this.slider.value);
            this.number.value = this.value;
        });
        // 数値入力 → スライダー
        number.addEventListener("change", () => {
            // numberが範囲外に設定されたら最大か最小にする
            this.value = Math.min(Math.max(Number(this.number.value), 
                Number(this.number.min)), Number(this.number.max));
            this.slider.value = this.number.value = this.value;
        });

        this.slider = slider;
        this.number = number;
    }
    set_callback(callback){
        this.slider.addEventListener("input", () => {
            callback(this.value);
        });
        this.number.addEventListener("change", () => {
            callback(this.value);
        });
    }
}

export {Slider};