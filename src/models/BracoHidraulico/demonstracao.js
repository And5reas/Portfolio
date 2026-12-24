// Leva o bloco de um lado da mesa para o outro e traz de volta, como no vídeo do projeto
const LADO_DO_BLOCO = 40;
const ALTO = { ombro: 10, cotovelo: 70 };
const BAIXO = { ombro: 38, cotovelo: 64 };
const ABERTA = { garra: 100 };
const FECHADA = { garra: 10 };

const levar = (base) => [
    { base, ...ALTO, ...ABERTA },
    { base, ...BAIXO, ...ABERTA },
    { base, ...BAIXO, ...FECHADA },
    { base, ...ALTO, ...FECHADA },
    { base: -base, ...ALTO, ...FECHADA },
    { base: -base, ...BAIXO, ...FECHADA },
    { base: -base, ...BAIXO, ...ABERTA },
];

export const DEMONSTRACAO = [...levar(LADO_DO_BLOCO), ...levar(-LADO_DO_BLOCO)];
/** Pose em que a garra está em volta do bloco no lugar inicial dele */
export const POSE_NO_BLOCO = { base: LADO_DO_BLOCO, ...BAIXO, ...ABERTA };
export const TEMPO_DO_PASSO = 2200;
