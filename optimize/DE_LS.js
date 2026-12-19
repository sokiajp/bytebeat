class DifferentialEvolution {
    constructor(model, data, bounds, options = {}) {
        this.model = model;
        this.data = data;
        this.bounds = bounds;
        // D: パラメータ数
        this.D = bounds.length;

        this.x_vec = data.map(([x, y]) => x);
        this.y_vec = data.map(([x, y]) => y);

        // N: 個体数
        this.N = options.agentSize ?? 50;
        this.F = options.F ?? 0.8;
        this.CR = options.CR ?? 0.9;
        this.maxGenerations = options.maxGenerations ?? 1000;
        this.tolerance = options.tolerance ?? 1e-5;

        // agent: N × D
        this.agent = [];
        // scores: N
        this.scores = [];
        this.best = null;
        this.bestScore = Infinity;
    }

    loss(a) {
        let error = 0;
        // x をまとめて
            // // const x_vec = this.data.map(([x,y]) => x);
            // // const f_x_vec = this.model(x_vec, a);
            // // const residual = this.data.map(([x,y], i)=>
            // //     y - f_x_vec[i]
            // // );
            // // for (const r of residual) {
            // //     error += r * r;
            // // }

            // const f_x_vec = this.model(this.x_vec, a);
            // for (let i = 0; i < this.y_vec.length; i++) {
            //     const r = this.y_vec[i] - f_x_vec[i];
            //     error += r * r;
            // }
        // x を一つずつ
            for (const [x, y] of this.data) {
                const residual = y - this.model(x, a);
                error += residual * residual;
            }
        return Number.isFinite(error) ? error : Infinity;
    }

    randomIndividual() {
        return this.bounds.map(([min, max]) =>
            min + Math.random() * (max - min)
        );
    }

    clamp(value, min, max){
        return Math.max( min, Math.min(max, value) );
    }

    initialize() {
        this.agent = Array.from(
            { length: this.N },
            () => this.randomIndividual()
        );

        this.scores = this.agent.map(
            a => this.loss(a)
        );
        const index = this.scores.indexOf(
            Math.min(...this.scores)
        );
        this.best = [...this.agent[index]];
        this.bestScore = this.scores[index];
    }

    // 変異・交叉・選択
    evolve() {
        for (let i = 0; i < this.N; i++) {

            // 異なる3個体を選択
            const indices = [];
            while (indices.length < 3) {
                const r = Math.floor(Math.random() * this.N);
                if (r !== i && !indices.includes(r)) {
                    // i 自身でない かつ 既に選んでない ならば
                    indices.push(r);
                }
            }
            const [r1, r2, r3] = indices;

            // 変異
                // 各パラメータで差分による変異種(mutant)を作成
            const mutant = [];
            for (let j=0; j<this.D; j++){
                mutant[j] = this.agent[r1][j] 
                    + this.F * (this.agent[r2][j] - this.agent[r3][j]);
            }

            // 交叉
                // i番目のagentに対し、
                // 各パラメータにおいて、確率CRで(ただし最低1つを保証)
                // mutantのパラメータに置き換える
            const jRand = Math.floor(Math.random() * this.D);
            const trial_agent = this.agent[i].map((x, j) => {
                if (Math.random() < this.CR || j === jRand) {
                    return this.clamp(
                        mutant[j], this.bounds[j][0], this.bounds[j][1]
                    )
                }
                return x; // else
            });

            // 選択
                // 交叉したもの(trial_agent)がスコアがよいなら採用
            const trial_score = this.loss(trial_agent);
            if (trial_score < this.scores[i]) {
                this.agent[i] = trial_agent;
                this.scores[i] = trial_score;
                // 最良スコアなら情報を保存
                if (trial_score < this.bestScore) {
                    this.best = [...trial_agent];
                    this.bestScore = trial_score;
                }
            }
        }
    }

    solve() {
        this.initialize();
        const history = [];
        this.stop_generation = this.maxGenerations;

        for (let gen=0; gen<this.maxGenerations; gen++) {
            this.evolve();
            history.push({
                gen,
                error: this.bestScore,
                parameters: [...this.best]
            });

            if (this.bestScore < this.tolerance ** 2) {
                this.stop_generation = gen;
                break;
            }
        }
        return {
            parameters: this.best,
            error: this.bestScore,
            stop_generation: this.stop_generation,
            history
        };
    }
}

export function main(){
    
    // 1つずつ  1.1s
        function model(x, a){ 
            let y = 0;
            for (let j = 0; j < a.length; j++) {
                y += a[j]* x**j;
            }
            // let smooth = 0;
            // for (let j = 1; j < a.length-1; j++) {
            //     smooth += (a[j+1]-2*a[j]+a[j-1]) ** 2;
            // }
            // return Math.sin(y*x);
            // return Math.sqrt(Math.abs(y));
            return y;
            // return y**2 + 1 * Math.sqrt(smooth);
        }
    // まとめて 5.5s
        // function model(x_vec, a){ 
        //     const y_vec = []
        //     for (const x of x_vec){
        //         let y = 0;
        //         for (let j = 0; j < a.length; j++) {
        //             y += a[j]* x**j;
        //         }
        //         y_vec.push(y);
        //     }
        //     return y_vec;
        // }

    // データ生成
    const a = [1,-2,3,-4,5,1,-2,3,-4,5];
    // const a = [1,-2,3,-4,5,1,-2,3,-4,5,1,-2,3,-4,5,1,-2,3,-4,5];
    // const a = [1,2,3,4,5, 4,3,2,1,0, -1,-2,-3,-4,-5, -4,-3,-2,-1,-0];
    // const a = [1,2,3,4,5, 4,3,2,1,0];
    // const a = [1,2];

    // 1つずつ
        const data = [];
        for (let x = 0; x <= 4; x += 0.1) {
            const y = model(x, a);
            data.push([x, y]);
        }
    // まとめて
        // const x_vec = Array.from(
        //     {length: 200},
        //     (_, i) => 0.1 * i
        // )
        // const y_vec = model(x_vec, a);
        // const data = x_vec.map((val, i)=>[val, y_vec[i]]);

    // パラメータの範囲
    const bounds = [
        [-5, 5],
        [-5, 5],
        [-5, 5],
        [-5, 5],
        [-5, 5],
        [-5, 5],
        [-5, 5],
        [-5, 5],
        [-5, 5],
        [-5, 5],
    ];

    // 最適化
    const de = new DifferentialEvolution(
        model,
        data,
        bounds,
        {
            agentSize: 300,
            F: 0.4,
            CR: 0.9,
            maxGenerations: 1000,
            tolerance: 1e-1
        }
    );
    const result = de.solve();

    // console.log("Parameters:", result.parameters);
    console.log("Parameters:", result.parameters.map(n=>n.toFixed(1)));
    console.log("Error:", result.error);
    console.log("stop_generation:", result.stop_generation);
}

export {DifferentialEvolution}