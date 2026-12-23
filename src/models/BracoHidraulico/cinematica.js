// Medidas e movimentos do braço, sem nada de desenho. 1 unidade = 10 cm, estimados pela foto e pelo vídeo.

export const MEDIDAS = {
    caixa: { largura: 3, altura: 0.95, profundidade: 2.4 },
    alturaOmbro: 1.6,
    bracoL: 3.2,
    antebracoL: 3.2,
    garra: 1.05, // do punho até a ponta das pinças
};

/** Juntas do braço. Ângulos em graus; velocidade em unidades por segundo. */
export const JUNTAS = {
    base: { nome: "Base", min: -90, max: 90, velocidade: 45, unidade: "°" },
    ombro: { nome: "Ombro", min: -15, max: 45, velocidade: 25, unidade: "°" },
    cotovelo: { nome: "Cotovelo", min: 35, max: 110, velocidade: 35, unidade: "°" },
    garra: { nome: "Abertura da garra", min: 0, max: 100, velocidade: 90, unidade: "%" },
};

/** Posição da foto do projeto */
export const POSE_INICIAL = { base: 0, ombro: 15, cotovelo: 63, garra: 60 };

const RAD = Math.PI / 180;

/** Posição do punho no plano do braço: x = distância do centro da base, y = altura da mesa */
export function punho({ ombro, cotovelo }) {
    const { alturaOmbro, bracoL, antebracoL } = MEDIDAS;
    const inclinacao = (cotovelo - ombro) * RAD;
    return {
        x: bracoL * Math.sin(ombro * RAD) + antebracoL * Math.sin(inclinacao),
        y: alturaOmbro + bracoL * Math.cos(ombro * RAD) - antebracoL * Math.cos(inclinacao),
    };
}

/** A garra bateria na mesa ou na caixa nesta pose? */
export function colide(pose) {
    const { x, y } = punho(pose);
    const piso = x < 2.6 ? MEDIDAS.caixa.altura + 0.25 : 0;
    return y - MEDIDAS.garra < piso + 0.02;
}

/** Leva uma junta até o valor pedido, parando antes de bater em algo */
export function moverJunta(pose, junta, valor) {
    const { min, max } = JUNTAS[junta];
    const destino = Math.min(max, Math.max(min, valor));
    const passos = Math.max(1, Math.ceil(Math.abs(destino - pose[junta])));
    let atual = pose;
    for (let i = 1; i <= passos; i++) {
        const proxima = { ...pose, [junta]: pose[junta] + (destino - pose[junta]) * (i / passos) };
        if (colide(proxima)) break;
        atual = proxima;
    }
    return atual;
}

/** Avança a pose em direção ao alvo, na velocidade de cada junta */
export function aproximar(pose, alvo, segundos) {
    const proxima = { ...pose };
    for (const [junta, { velocidade }] of Object.entries(JUNTAS)) {
        const falta = alvo[junta] - pose[junta];
        proxima[junta] += Math.sign(falta) * Math.min(Math.abs(falta), velocidade * segundos);
    }
    if (!colide(proxima)) return proxima;
    // No caminho entre duas poses livres, uma das juntas espera a outra abrir espaço
    return [
        { ...proxima, ombro: pose.ombro },
        { ...proxima, cotovelo: pose.cotovelo },
    ].find((p) => !colide(p) && (p.ombro !== pose.ombro || p.cotovelo !== pose.cotovelo)) ?? proxima;
}
