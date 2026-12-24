// Física simples do bloco solto na mesa, sem nada de desenho. Mesmas unidades da cinemática (1 = 10 cm).
import { MEDIDAS, punho } from "./cinematica.js";

const RAD = Math.PI / 180;
export const LADO = 0.5;
const METADE = LADO / 2;
const DIAGONAL = METADE * Math.SQRT2;

// Medidas das pinças do Braco.js: eixo de cada uma, borda de cima da almofada e tamanho da ponta
const EIXO_DA_PINCA = 0.28;
const ALTURA_DA_ALMOFADA = 0.635;
const MEIA_LARGURA = 0.15;
const ESPESSURA_DA_PONTA = 0.33;
const ABERTURA_MAXIMA = 38 * RAD;

const GRAVIDADE = 45;
const VELOCIDADE_DO_EMPURRAO = 5;
/** Quanto as pinças precisam descer além do topo do bloco para encostar nele */
const ENCAIXE = 0.08;
/** Quanto o centro do bloco pode estar fora do meio das almofadas e ainda ser preso */
const FOLGA = 0.3;

const limitar = (valor, limite) => Math.min(limite, Math.max(-limite, valor));

/** Distância do centro da garra até cada pinça */
function vao(garra) {
    const angulo = (garra / 100) * ABERTURA_MAXIMA;
    return EIXO_DA_PINCA + ALTURA_DA_ALMOFADA * Math.sin(angulo) - EIXO_DA_PINCA * Math.cos(angulo);
}

/** Abertura (%) em que as pinças encostam nos dois lados do bloco */
export const GARRA_NO_BLOCO = (Math.asin((METADE - EIXO_DA_PINCA) / Math.hypot(ALTURA_DA_ALMOFADA, EIXO_DA_PINCA))
    + Math.atan2(EIXO_DA_PINCA, ALTURA_DA_ALMOFADA)) / ABERTURA_MAXIMA * 100;

/** Lugar na mesa que fica embaixo da garra nesta pose */
function embaixoDa(pose) {
    const giro = pose.base * RAD;
    const { x: alcance } = punho(pose);
    return { x: alcance * Math.cos(giro), y: METADE, z: -alcance * Math.sin(giro), giro };
}

export class Bloco {
    /** @param pose pose do braço com a garra em cima do lugar onde o bloco começa */
    constructor(pose) {
        this.inicio = embaixoDa(pose);
        this.restaurar();
    }

    restaurar() {
        Object.assign(this, this.inicio);
        this.preso = null; // posição em relação ao punho, enquanto a garra segura
        this.entrePincas = false;
        this.queda = 0;
    }

    /** As pinças estão em volta do bloco: fechar a garra agora o prende */
    get aoAlcance() {
        return this.entrePincas && !this.preso;
    }

    /** Avança a física com o braço nesta pose; devolve false quando nada mudou */
    passo(pose, segundos) {
        const { x, y, z, giro, aoAlcance } = this;
        if (this.preso && pose.garra > GARRA_NO_BLOCO + 1) this.preso = null;
        if (!this.preso) this.#encostar(pose, segundos);
        if (this.preso) this.#acompanhar(pose);
        else this.#cair(segundos);
        return x !== this.x || y !== this.y || z !== this.z || giro !== this.giro || aoAlcance !== this.aoAlcance;
    }

    #encostar(pose, segundos) {
        const base = pose.base * RAD;
        const [cos, sen] = [Math.cos(base), Math.sin(base)];
        const pulso = punho(pose);
        const estava = this.entrePincas;
        this.entrePincas = false;
        if (pulso.y - MEDIDAS.garra > this.y + METADE - ENCAIXE) return;

        // Visto da garra: frente é para longe da base e lado é a direção em que as pinças abrem
        let frente = this.x * cos - this.z * sen - pulso.x;
        let lado = this.x * sen + this.z * cos;
        const aberto = vao(pose.garra);
        const cabe = aberto >= METADE;
        // Um cubo é igual a cada 90°, então o desvio fica entre -45° e 45°
        const quarto = Math.PI / 2;
        const desvio = this.giro - base - Math.round((this.giro - base) / quarto) * quarto;
        const extensao = METADE * (Math.cos(desvio) + Math.abs(Math.sin(desvio)));
        const alcanceDaPinca = MEIA_LARGURA + extensao;
        if (Math.abs(frente) >= alcanceDaPinca) return;

        if (Math.abs(lado) <= Math.max(aberto, METADE) && Math.abs(frente) <= FOLGA && (cabe || estava)) {
            // As pinças endireitam e centralizam o bloco conforme fecham
            const permitido = Math.max(METADE, Math.min(aberto, extensao));
            const novoDesvio = Math.sign(desvio) * Math.min(Math.abs(desvio), Math.asin(Math.min(1, (permitido / METADE) ** 2 - 1)) / 2);
            if (permitido < extensao) this.giro += novoDesvio - desvio;
            lado = limitar(lado, Math.max(0, aberto - permitido));
            this.entrePincas = true;
            if (!cabe) this.preso = { frente, altura: this.y - pulso.y, giro: this.giro - base };
        } else {
            // Fora do vão, a pinça empurra o bloco pelo caminho mais curto
            const fora = aberto + ESPESSURA_DA_PONTA + extensao;
            if (Math.abs(lado) >= fora) return;
            const dentro = aberto - extensao;
            if (dentro >= 0 && Math.abs(lado) <= dentro) return;
            const saidas = [
                [(Math.sign(frente) || 1) * alcanceDaPinca - frente, 0],
                [0, (Math.sign(lado) || 1) * fora - lado],
            ];
            if (dentro >= 0) saidas.push([0, limitar(lado, dentro) - lado]);
            const [paraFrente, paraLado] = saidas.sort((a, b) => Math.hypot(...a) - Math.hypot(...b))[0];
            const maximo = VELOCIDADE_DO_EMPURRAO * segundos;
            frente += limitar(paraFrente, maximo);
            lado += limitar(paraLado, maximo);
        }
        this.#posicionar(pulso.x + frente, lado, cos, sen);
    }

    #posicionar(frente, lado, cos, sen) {
        this.x = frente * cos + lado * sen;
        this.z = lado * cos - frente * sen;
    }

    #acompanhar(pose) {
        const base = pose.base * RAD;
        const pulso = punho(pose);
        this.#posicionar(pulso.x + this.preso.frente, 0, Math.cos(base), Math.sin(base));
        this.giro = base + this.preso.giro;
        // Se a garra desce demais, o bloco apoia e escorrega entre as pinças em vez de atravessar
        const { largura, profundidade, altura } = MEDIDAS.caixa;
        const sobreCaixa = Math.abs(this.x) < largura / 2 + DIAGONAL && Math.abs(this.z) < profundidade / 2 + DIAGONAL;
        this.y = Math.max(pulso.y + this.preso.altura, METADE + (sobreCaixa ? altura : 0));
        this.preso.altura = this.y - pulso.y;
        this.queda = 0;
    }

    #cair(segundos) {
        const { largura, profundidade, altura } = MEDIDAS.caixa;
        const sobraX = largura / 2 - Math.abs(this.x);
        const sobraZ = profundidade / 2 - Math.abs(this.z);
        const apoiado = sobraX > 0 && sobraZ > 0 && this.y - METADE > altura - 0.1;
        const piso = METADE + (apoiado ? altura : 0);

        // Solto na beirada da caixa, escorrega para fora em vez de entrar nela
        if (!apoiado && this.y - METADE < altura && sobraX > -DIAGONAL && sobraZ > -DIAGONAL) {
            const maximo = VELOCIDADE_DO_EMPURRAO * segundos;
            if (sobraX < sobraZ) this.x += Math.sign(this.x) * Math.min(maximo, sobraX + DIAGONAL);
            else this.z += Math.sign(this.z) * Math.min(maximo, sobraZ + DIAGONAL);
        }

        if (this.y <= piso) {
            this.queda = 0;
            this.y = piso;
            return;
        }
        this.queda += GRAVIDADE * segundos;
        this.y = Math.max(piso, this.y - this.queda * segundos);
    }
}
