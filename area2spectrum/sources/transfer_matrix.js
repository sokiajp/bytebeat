function calcTransferMatrix(area, omega, T, rho, c) {
    const a = Math.cos(omega * T);
    const b = math.complex(0, Math.sin(omega * T));

    let A = math.complex(1, 0);
    let B = math.complex(0, 0);
    let C = math.complex(0, 0);
    let D = math.complex(1, 0);

    for (let i = 0; i < area.length; i++) {
        const Z = rho * c / area[i];

        const A_next = math.add(
            math.multiply(a, A),
            math.multiply(Z, b, C)
        );

        const B_next = math.add(
            math.multiply(a, B),
            math.multiply(Z, b, D)
        );

        const C_next = math.add(
            math.multiply(b / Z, A),
            math.multiply(a, C)
        );

        const D_next = math.add(
            math.multiply(b / Z, B),
            math.multiply(a, D)
        );

        A = A_next;
        B = B_next;
        C = C_next;
        D = D_next;
    }

    return [
        [A, B],
        [C, D]
    ];
}

const area = [1.0, 0.8, 0.5, 0.3, 0.6];

const omega = 2 * Math.PI * 500;
const T = 0.0001;

const rho = 1.2;
const c = 343;

const M = calcTransferMatrix(area, omega, T, rho, c);

console.log(M);