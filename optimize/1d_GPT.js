import Chart from "https://esm.sh/chart.js/auto";

class GradientDescent {
    constructor(x0, learningRate, f) {
        this.x = x0;
        this.learningRate = learningRate;
        this.history = [x0];
        this.f = f;
    }
    grad(x, f, h = 1e-6) {
        return (f(x + h) - f(x)) / h;
    }
    step() {
        this.x -= this.learningRate * this.grad(this.x, this.f);
        this.history.push(this.x);
    }
    run(iteration) {
        for (let i = 0; i < iteration; i++) {
            this.step();
        }
    }
}

class NewtonMethod {
    constructor(x0, f) {
        this.x = x0;
        this.history = [x0];
        this.f = f;
    }
    grad(x, f, h = 1e-6) {
        return (f(x + h) - f(x)) / h;
    }
    laplacian(x, f, h = 1e-6) {
        return (f(x + h) - 2* f(x) + f(x - h)) / h**2;
    }
    step() {
        this.x -= this.grad(this.x, this.f) / this.laplacian(this.x, this.f);
        this.history.push(this.x);
    }
    run(iteration) {
        for (let i = 0; i < iteration; i++) {
            this.step();
        }
    }
}


class DifferentialEvolution {
    constructor(bounds, f, populationSize = 20, F = 0.8, CR = 0.9) {
        this.bounds = bounds; // [min, max]
        this.populationSize = populationSize;
        this.F = F;
        this.CR = CR;
        this.f = f;

        // 初期個体群
        this.population = Array.from(
            { length: populationSize },
            () => this.randomIndividual()
        );

        // 各世代の最良個体
        this.best = this.getBest();

        // 各世代の最良個体の履歴
        this.history = [this.best];
    }

    randomIndividual() {
        const [min, max] = this.bounds;
        return min + Math.random() * (max - min);
    }

    getBest() {
        return this.population.reduce(
            (best, x) => this.f(x) < this.f(best) ? x : best
        );
    }

    step() {
        const nextPopulation = [];

        for (let i = 0; i < this.populationSize; i++) {

            // i以外から異なる3個体を選択
            const candidates = this.population
                .map((_, j) => j)
                .filter(j => j !== i);

            for (let j = candidates.length - 1; j > 0; j--) {
                const k = Math.floor(Math.random() * (j + 1));
                [candidates[j], candidates[k]] =
                    [candidates[k], candidates[j]];
            }

            const [a, b, c] = candidates.slice(0, 3)
                .map(j => this.population[j]);

            // 変異
            let mutant = a + this.F * (b - c);

            // 範囲制限
            const [min, max] = this.bounds;
            mutant = Math.max(min, Math.min(max, mutant));

            // 交叉（1変数なので確率CRで採用）
            const trial = Math.random() < this.CR
                ? mutant
                : this.population[i];

            // 選択
            nextPopulation.push(
                this.f(trial) <= this.f(this.population[i])
                    ? trial
                    : this.population[i]
            );
// new
// this.history.push(...this.population);
        }

        this.population = nextPopulation;

        this.best = this.getBest();
        this.history.push(this.best);
    }

    run(generations) {
        for (let i = 0; i < generations; i++) {
            this.step();
        }
    }
}


function drawGraph(optimizers, f) {
    // 関数の曲線
    const f_curve = [];
    for (let x = -2.5; x <= 2.5; x += 0.05) {
        f_curve.push({
            x: x,
            y: f(x)
        });
    }

    const datasets = [
        {
            label: "f(x)",
            data: f_curve,
            showLine: true,
            pointRadius: 0,
            borderWidth: 1,
            borderColor: "gray"
        }
    ];

    const color_custom = ["blue", "green", "orange"];
    const show_line = [true, true, false];
    // 更新履歴を追加
    for (const i in optimizers) {
        datasets.push({
            label: optimizers[i].name,
            data: optimizers[i].history.map(x => ({
                x: x,
                y: f(x)
            })),
            showLine: show_line[i],
            pointRadius: 4,
            borderWidth: 1,
            borderColor: color_custom[i]
        });
    }

    const chart = new Chart(document.getElementById("chart"), {
        // type: "line",
        type: "scatter",
        data: { datasets },
        options: {
            animation: false,
            scales: {
                x: {
                    type: "linear",
                    title: {display: true, text: "x"}
                },
                y: {
                    title: {display: true, text: "f(x)"}
                }
            }
        }
    });
}
export function main() {
    // const f = x => x ** 4;
    const f = x => 3 * x**4 + 4 * x**3 - 12 * x**2;

    const iteration = 5;
    const gd = new GradientDescent(2.5, 0.005, f);
    const nm = new NewtonMethod(2.5, f);
    const de = new DifferentialEvolution([-2.5, 2.5], f, 10);

    gd.run(iteration);
    nm.run(iteration);
    de.run(iteration);

    gd.name = "Gradient Descent";
    nm.name = "Newton Method";
    de.name = "Differential Evolution";

    drawGraph([gd, nm, de], f);
}

