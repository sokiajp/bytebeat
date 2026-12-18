// 差分進化 Differential Evolution
    // 大域的最適化、ヒューリスティック、進化的、並列的

function differentialEvolution(f, bounds, options = {}) {
    const {
        populationSize = 50,
        F = 0.8,
        CR = 0.9,
        maxGenerations = 100,
        tolerance = 1e-10
    } = options; // default設定あり

    const dimention = bounds.length;

    // 一様乱数による個体生成
    function randomIndividual() {
        return bounds.map(([min, max]) =>
            min + Math.random() * (max - min)
        );
    }

    // 初期集団
    let population = Array.from(
        { length: populationSize },
        randomIndividual
    );
        // population: [[x_1,y_1], ..., [x_populationSize, y_populationSize]]

// const list = [10,20];
// const obj = {0:10, 1:20};
// console.log(
//     list, 
// );

    let scores = population.map(f);
        // ex. f: ([x, y]) => (x-2)**2 + (y-3)**2;

    let bestIndex = scores.indexOf(Math.min(...scores));
    let best = [...population[bestIndex]]; // 値渡し ()
    let bestScore = scores[bestIndex];

    // 世代交代
    for (let generation = 0; generation < maxGenerations; generation++) {

        for (let i = 0; i < populationSize; i++) {

            // 異なる3個体を選択（i自身を除く）
            const indices = [];

            while (indices.length < 3) {
                const r = Math.floor(Math.random() * populationSize);

                if (r !== i && !indices.includes(r)) {
                    indices.push(r);
                }
            }

            const [r1, r2, r3] = indices;

            // 変異
            const mutant = bounds.map(([min, max], j) =>
                population[r1][j] +
                F * (population[r2][j] - population[r3][j])
            );

            // 交叉
            const jRand = Math.floor(Math.random() * dimention);

            const trial = population[i].map((x, j) => {
                if (Math.random() < CR || j === jRand) {
                    return Math.max(
                        bounds[j][0],
                        Math.min(bounds[j][1], mutant[j])
                    ); // clamp
                }
                return x;
            });

            // 選択
            const trialScore = f(trial);

            if (trialScore < scores[i]) {
                population[i] = trial;
                scores[i] = trialScore;

                if (trialScore < bestScore) {
                    best = [...trial];
                    bestScore = trialScore;
                }
            }
        }

        // 終了判定
        if (bestScore < tolerance) break;
    }

    return {
        x: best,
        fx: bestScore
    };
}

export function main(){
    const f = ([x, y]) => (x-2)**2 + (y-3)**2;
    const bounds = [[-10, 10],[-10, 10]];
    const options = {
            populationSize: 30,
            F: 0.8,
            CR: 0.9,
            maxGenerations: 1000
    }
    const result = differentialEvolution(
        f, bounds, options
    );
    console.log(result);
}