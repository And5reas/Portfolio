// Traduz a mão vista pela câmera em movimento do braço, como o main.py do projeto original:
// o pulso fora da zona neutra move uma junta, e juntar polegar e indicador troca de junta.

import { JUNTAS } from "./cinematica.js";

export const PULSO = 0;
export const POLEGAR = 4;
export const INDICADOR = 8;
const BASE_DO_MEDIO = 9;

/**
 * Onde o pulso não move nada, em fração da imagem: centro e metade do tamanho (no original, 50 px de cada lado).
 * Fica abaixo do meio porque os dedos estão acima do pulso e precisam caber na imagem com a mão erguida.
 */
export const ZONA_NEUTRA = { centroX: 0.5, centroY: 0.6, x: 0.1, y: 0.12 };

/** O que cada gesto move na horizontal e na vertical */
export const CONTROLES = {
    aberta: { nome: "Mão aberta", horizontal: "base", vertical: "cotovelo" },
    pinca: { nome: "Dedos juntos", horizontal: "garra", vertical: "ombro" },
};

/**
 * Qual junta se move com a mão nesta direção.
 * @param x, y distância da mão até o centro, em zonas neutras: positivo é para a direita da pessoa e para cima
 * @returns {{ gesto: string, junta: string | null, sentido: number }} sentido: -1, 0 ou 1
 */
export function direcionar(gesto, x, y) {
    if (Math.max(Math.abs(x), Math.abs(y)) < 1) return { gesto, junta: null, sentido: 0 };

    // Só a direção mais forte vale, para não mexer duas juntas sem querer
    const { horizontal, vertical } = CONTROLES[gesto];
    if (Math.abs(x) >= Math.abs(y)) return { gesto, junta: horizontal, sentido: Math.sign(x) };
    // Mão para cima levanta o braço: no ombro, levantar é diminuir a inclinação
    return { gesto, junta: vertical, sentido: vertical === "ombro" ? -Math.sign(y) : Math.sign(y) };
}

/** Texto do que a mão está pedindo (movimento null: nenhuma mão na imagem) */
export function descrever(movimento) {
    if (!movimento) return "Mostre uma mão para a câmera";
    const { gesto, junta, sentido } = movimento;
    return `${CONTROLES[gesto].nome}: ${junta ? `${JUNTAS[junta].nome} ${sentido > 0 ? "+" : "−"}` : "parado"}`;
}

const distancia = (a, b, proporcao) => Math.hypot((a.x - b.x) * proporcao, a.y - b.y);

/**
 * @param pontos os 21 pontos da mão, de 0 a 1, na imagem sem espelhar
 * @param proporcao largura / altura da imagem
 * @param anterior gesto do quadro anterior ("aberta" ou "pinca")
 * @returns {{ gesto: string, junta: string | null, sentido: number }} sentido: -1, 0 ou 1
 */
export function interpretar(pontos, proporcao, anterior) {
    // Medido em relação à palma, para funcionar com a mão perto ou longe da câmera
    const palma = distancia(pontos[PULSO], pontos[BASE_DO_MEDIO], proporcao);
    const abertura = distancia(pontos[POLEGAR], pontos[INDICADOR], proporcao) / palma;
    // Limites diferentes para entrar e sair evitam que o gesto fique trocando sozinho
    const gesto = abertura < (anterior === "pinca" ? 0.5 : 0.35) ? "pinca" : "aberta";

    // Como num espelho: a mão para a direita da pessoa aumenta o valor
    const x = (ZONA_NEUTRA.centroX - pontos[PULSO].x) / ZONA_NEUTRA.x;
    const y = (ZONA_NEUTRA.centroY - pontos[PULSO].y) / ZONA_NEUTRA.y;
    return direcionar(gesto, x, y);
}
