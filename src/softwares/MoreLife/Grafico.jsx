import style from "./MoreLife.module.css";

const LARGURA = 640;
const ALTURA = 400;
const MARGEM = { topo: 40, direita: 24, baixo: 56, esquerda: 64 };

/** Marcas em valores redondos, no máximo seis por eixo */
function marcas(min, max) {
    const passo = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((p) => (max - min) / p <= 5) ?? Math.ceil((max - min) / 5);
    const lista = [];
    for (let n = Math.ceil(min / passo) * passo; n <= max; n += passo) lista.push(n);
    return lista;
}

/** Gráfico no estilo do matplotlib, usado pelo programa original */
export default function Grafico({ leituras }) {
    const ultimo = leituras.length - 1;
    const min = leituras.reduce((a, b) => Math.min(a, b)) - 2;
    const max = leituras.reduce((a, b) => Math.max(a, b)) + 2;
    const direita = LARGURA - MARGEM.direita;
    const base = ALTURA - MARGEM.baixo;
    const x = (segundo) => MARGEM.esquerda + (segundo / ultimo) * (direita - MARGEM.esquerda);
    const y = (bpm) => base - ((bpm - min) / (max - min)) * (base - MARGEM.topo);

    return (
        <svg
            className={style.grafico} viewBox={`0 0 ${LARGURA} ${ALTURA}`} role="img"
            aria-label={`Batimentos por minuto ao longo de ${ultimo} segundos, entre ${min + 2} e ${max - 2}`}
        >
            <rect width={LARGURA} height={ALTURA} fill="#ffffff" />
            <text x={LARGURA / 2} y="26" fontSize="18">Relatório gerado</text>
            <rect
                x={MARGEM.esquerda} y={MARGEM.topo} width={direita - MARGEM.esquerda} height={base - MARGEM.topo}
                fill="none" stroke="#000000"
            />
            {marcas(0, ultimo).map((n) => (
                <g key={n}>
                    <line x1={x(n)} x2={x(n)} y1={base} y2={base + 5} stroke="#000000" />
                    <text x={x(n)} y={base + 20}>{n}</text>
                </g>
            ))}
            {marcas(min, max).map((n) => (
                <g key={n}>
                    <line x1={MARGEM.esquerda - 5} x2={MARGEM.esquerda} y1={y(n)} y2={y(n)} stroke="#000000" />
                    <text x={MARGEM.esquerda - 20} y={y(n) + 5}>{n}</text>
                </g>
            ))}
            <text x={(MARGEM.esquerda + direita) / 2} y={ALTURA - 12}>Tempo corrido (segundos)</text>
            <text transform={`translate(18 ${(MARGEM.topo + base) / 2}) rotate(-90)`}>BPM (Batimentos por minuto)</text>
            <polyline
                points={leituras.map((bpm, segundo) => `${x(segundo)},${y(bpm)}`).join(" ")}
                fill="none" stroke="#1f77b4" strokeWidth="2" strokeLinejoin="round"
            />
        </svg>
    );
}
