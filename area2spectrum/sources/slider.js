function set_slider(slider_id, callback = null) {
// function set_slider(slider_id) {
    const slider = document.getElementById(slider_id + "_slider");
    const number = document.getElementById(slider_id + "_number");
    
    number.min = slider.min;
    number.max = slider.max;
    number.step = slider.step;
    number.value = slider.value;

    // スライダー → 数値入力
    slider.addEventListener("input", () => {
        number.value = slider.value;
        if (callback) callback(slider.value);
    });

    // 数値入力 → スライダー
    number.addEventListener("change", () => {
        slider.value = number.value = Number(number.value);
        if (callback) callback(slider.value);
    });

    return slider;
}


export {set_slider};