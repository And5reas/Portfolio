import { useEffect, useEffectEvent, useState } from "react";
import { CONTROLES, ZONA_NEUTRA, descrever, direcionar } from "./gestos.js";
import style from "./BracoHidraulico.module.css";

const ETAPAS = [
    {
        titulo: "Comece com a mão parada",
        gesto: "aberta",
        texto: "Mostre uma mão inteira para a câmera, com o pulso dentro do retângulo tracejado. Ali o braço fica parado.",
    },
    {
        titulo: "Mão aberta",
        gesto: "aberta",
        texto: "Tire o pulso do retângulo para mover e volte para ele quando quiser parar.",
        move: true,
    },
    {
        titulo: "Polegar e indicador juntos",
        gesto: "pinca",
        texto: "Encoste os dois dedos para trocar o que a mão controla. Depois, tente pegar o bloco vermelho da mesa.",
        move: true,
    },
];

const EFEITOS = {
    base: "gira a base",
    cotovelo: "sobe e desce o cotovelo",
    garra: "direita abre a garra, esquerda fecha",
    ombro: "levanta e abaixa o ombro",
};

// A mão volta ao centro entre um movimento e outro para mostrar que é assim que o braço para
const PARADA = { x: 0, y: 0 };
const PERCURSO = [{ x: 1, y: 0 }, PARADA, { x: -1, y: 0 }, PARADA, { x: 0, y: 1 }, PARADA, { x: 0, y: -1 }, PARADA];
const TEMPO_DA_FASE = 1300;
const SEGUNDOS_DE_MOVIMENTO = 0.9;

// Desenho em 4:3, como a câmera. O pulso é a origem da mão.
const LARGURA = 160;
const ALTURA = 120;

const DEDOS = {
    aberta: { caminhos: "M-6-8-19-20M-8-22-11-38", polegar: [-19, -20], indicador: [-11, -38] },
    pinca: { caminhos: "M-6-8Q-17-12-17-23M-8-22Q-13-37-18-28", polegar: [-17, -23], indicador: [-18, -28] },
};

function Ilustracao({ gesto, direcao }) {
    const { centroX, centroY, x, y } = ZONA_NEUTRA;
    const { caminhos, polegar, indicador } = DEDOS[gesto];
    const posicao = `translate(${LARGURA * centroX + direcao.x * 36}px, ${ALTURA * centroY - direcao.y * 24}px)`;
    return (
        <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} aria-hidden="true">
            <rect
                className={style.zona}
                x={LARGURA * (centroX - x)} y={ALTURA * (centroY - y)} width={LARGURA * x * 2} height={ALTURA * y * 2}
            />
            <g className={style.mao} style={{ transform: posicao }}>
                <path className={style.palma} d="M-3-2-8-20 8-20 4-2Z" />
                <path className={style.dedos} d={`${caminhos}M-2-22-2-43M4-22 6-40M9-20 13-33`} />
                <circle r="4" fill="#ff00ff" />
                <circle cx={polegar[0]} cy={polegar[1]} r="2.8" fill="#ffff00" />
                <circle cx={indicador[0]} cy={indicador[1]} r="2.8" fill="#00ffff" />
            </g>
        </svg>
    );
}

/** Ensina os gestos antes de ligar a câmera. O braço do modelo repete o que a mão desenhada está pedindo. */
export default function Tutorial({ aoGesticular, aoTrocarEtapa, aoLigarCamera, aoSair }) {
    const [indice, setIndice] = useState(0);
    const [direcao, setDirecao] = useState(PARADA);
    const { titulo, gesto, texto, move } = ETAPAS[indice];
    const ultima = indice === ETAPAS.length - 1;

    const mostrar = useEffectEvent((nova) => {
        setDirecao(nova);
        aoGesticular(direcionar(gesto, nova.x, nova.y), SEGUNDOS_DE_MOVIMENTO);
    });

    useEffect(() => {
        if (!move || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let fase = 0;
        const intervalo = setInterval(() => mostrar(PERCURSO[fase++ % PERCURSO.length]), TEMPO_DA_FASE);
        return () => clearInterval(intervalo);
    }, [indice, move]);

    const irPara = (novo) => {
        setIndice(novo);
        setDirecao(PARADA);
        aoTrocarEtapa();
    };

    return (
        <section className={`${style.painel} ${style.tutorial}`} aria-label="Tutorial dos gestos">
            <div className={style.ilustracao}>
                <Ilustracao gesto={gesto} direcao={direcao} />
                <p aria-hidden="true">{descrever(direcionar(gesto, direcao.x, direcao.y))}</p>
            </div>
            <div className={style.explicacao} aria-live="polite">
                <p className={style.etapa}>Gestos: passo {indice + 1} de {ETAPAS.length}</p>
                <h3>{titulo}</h3>
                <p>{texto}</p>
                {move && (
                    <ul>
                        <li><span aria-hidden="true">↔</span> Para os lados: {EFEITOS[CONTROLES[gesto].horizontal]}</li>
                        <li><span aria-hidden="true">↕</span> Para cima e para baixo: {EFEITOS[CONTROLES[gesto].vertical]}</li>
                    </ul>
                )}
            </div>
            <div className={style.acoes}>
                {indice > 0 && <button type="button" onClick={() => irPara(indice - 1)}>Voltar</button>}
                <button type="button" autoFocus className={style.principal} onClick={ultima ? aoLigarCamera : () => irPara(indice + 1)}>
                    {ultima ? "Ligar câmera" : "Próximo"}
                </button>
            </div>
            <button type="button" className={style.pular} onClick={aoSair}>
                {ultima ? "Continuar sem câmera" : "Pular tutorial"}
            </button>
        </section>
    );
}
