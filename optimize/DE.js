// 差分進化 Differential Evolution
    // 大域的最適化、ヒューリスティック、進化的、並列的

function differentialEvolution(f, bounds, options = {}) {
    const {
        agentSize = 50,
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
    let agent = Array.from(
        { length: agentSize },
        randomIndividual
    );
        // agent: agentSize x parameter

    let scores = agent.map(f);
        // ex. f: ([x, y]) => (x-2)**2 + (y-3)**2;

    let bestIndex = scores.indexOf(Math.min(...scores));
    let best = [...agent[bestIndex]]; // 値渡し 
    let bestScore = scores[bestIndex];

    // 世代交代
    for (let generation = 0; generation < maxGenerations; generation++) {

        for (let i = 0; i < agentSize; i++) {
            // 異なる3個体を選択（i自身を除く）
            const indices = [];
            while (indices.length < 3) {
                const r = Math.floor(Math.random() * agentSize);
                if (r !== i && !indices.includes(r)) {
                    // i 自身でない かつ 既に選んでない 
                    indices.push(r);
                }
            }
            const [r1, r2, r3] = indices;

            // 変異
                // 各パラメータで差分による変異種(mutant)を作成
            const mutant = [];
            for (let j=0; j<dimention; j++){
                mutant[j] = agent[r1][j] + F * (agent[r2][j] - agent[r3][j]);
            }

            // 交叉
                // i番目のagentに対し、
                // 各パラメータにおいて、確率CRで(ただし最低1つを保証)
                // mutantのパラメータに置き換える
            const j_rand = Math.floor(Math.random() * dimention);
            const trial_agent = agent[i].map((x, j) => {
                if (Math.random() < CR || j === j_rand) {
                    return Math.max(
                        bounds[j][0],
                        Math.min(bounds[j][1], mutant[j])
                    ); // clamp
                }
                return x;
            });

            // 選択
            const trialScore = f(trial_agent);
            if (trialScore < scores[i]) {
                agent[i] = trial_agent;
                scores[i] = trialScore;

                if (trialScore < bestScore) {
                    best = [...trial_agent];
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
        // bounds: parameter x [min, max]
    const options = {
            agentSize: 30,
            F: 0.8,
            CR: 0.9,
            maxGenerations: 1000
    }
    const result = differentialEvolution(
        f, bounds, options
    );
    console.log(result);
}