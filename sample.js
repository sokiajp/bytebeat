export function main(){
    // listはオブジェクトに Arrayプロトタイプを加えたもの
    // const list = [10,20];
    // const obj = {0:10, 1:20};
    // console.log(
    //     list, obj
    // );

    const list2 = [1,2];
    const list3 = list2;
    list3[0]=100;
    console.log(list2);

    const list4 = [1,2];
    const list5 = [...list4];
    list5[0]=100;
    console.log(list4);

    let a1 = 1;
    let a2 = a1;
    a2=100;
    console.log(a1);
}
