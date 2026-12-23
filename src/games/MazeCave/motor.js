// Regras do MazeCave portadas do original em C# (Form1.cs e Utilits.cs).
// Não depende do navegador: recebe passos de tempo fixos e expõe o estado para a interface desenhar.
import { PAREDES, PERGUNTAS } from "./dados.js";

export const LARGURA = 1284;
export const ALTURA = 961;

// O menor intervalo de um Timer do WinForms é de ~15,6 ms, ou seja, 64 passos por segundo
export const PASSOS_POR_SEGUNDO = 64;

const PASSOS_TEMPO_BONUS = 3;
const PASSOS_PERGUNTA = 3999;
const PASSOS_PAINEL = 67;
const TOTAL_VITAMINAS = 7;
const COLISAO = 10;

export const FASES = {
    1: {
        tempo: 120, inicio: [59, 169], cerca: [1181, 554], vitoria: [1170, 674],
        vitamina: "maca_animada", premio: "tocha_animada", musica: "floresta_1", item: "Madeira", proximoItem: "Tocha",
        fundo: "seagreen", tamanhoVitamina: [22, 26],
        vitaminas: [[486, 655], [667, 299], [228, 431], [1112, 298], [230, 321], [965, 684], [892, 409]],
        cristais: [[525, 297], [676, 554], [1113, 524]],
        tamanhoCenario: [66, 55],
        cenario: [[282, 306], [502, 272], [720, 235], [946, 235], [367, 487], [224, 642], [1092, 503]],
    },
    2: {
        tempo: 135, inicio: [25, 713], cerca: [1191, 650], vitoria: [1192, 675],
        vitamina: "bifeCru_animado", premio: "roupaGelo_animada", musica: "caverna", item: "Tocha", proximoItem: "Gelo",
        fundo: "gray", tamanhoVitamina: [22, 26],
        vitaminas: [[60, 263], [1195, 212], [1037, 547], [879, 329], [516, 683], [345, 383], [131, 646]],
        cristais: [[201, 443], [418, 431], [1113, 315]],
        tamanhoCenario: [45, 49],
        cenario: [[118, 561], [189, 201], [189, 239], [406, 462], [714, 487], [1103, 343], [788, 594]],
    },
    3: {
        tempo: 135, inicio: [41, 709], cerca: [1171, 646], vitoria: [1169, 675],
        vitamina: "cereja_animada", premio: "cajado_animada", musica: "gelo", item: "Gelo", proximoItem: "Cajado",
        fundo: "seagreen", tamanhoVitamina: [28, 33],
        vitaminas: [[521, 354], [811, 231], [229, 561], [882, 626], [1097, 561], [373, 285], [84, 354]],
        cristais: [[476, 188], [669, 288], [376, 695]],
        tamanhoCenario: [66, 55],
        cenario: [[137, 266], [643, 266], [1003, 622], [349, 678], [137, 419]],
    },
};

const DIRECOES = { esquerda: [-1, 0], direita: [1, 0], costas: [0, -1], frente: [0, 1] };

const intersecta = (a, b) =>
    a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];

const normalizar = (texto) =>
    texto.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");

export class Partida {
    /**
     * @param {object} opcoes
     * @param {1|2|3} opcoes.fase
     * @param {(som: "Cristais"|"win") => void} [opcoes.aoTocar]
     * @param {(score: number) => void} [opcoes.aoVencer]
     * @param {() => number} [opcoes.aleatorio]
     */
    constructor({ fase, aoTocar = () => {}, aoVencer = () => {}, aleatorio = Math.random }) {
        this.fase = fase;
        this.config = FASES[fase];
        this.aoTocar = aoTocar;
        this.aoVencer = aoVencer;
        this.aleatorio = aleatorio;

        // "entrando" | "jogando" | "pergunta" | "vencendo" | "semTempo" | "fim"
        this.modo = "entrando";
        this.contador = 0;
        this.pausado = false;
        this.item = this.config.item;

        this.x = this.config.inicio[0] - 150;
        this.y = this.config.inicio[1];
        this.quadro = "direita1";
        this.passosAndados = 0;

        this.tempo = this.config.tempo;
        this.passosRelogio = 0;
        this.avisoTempo = 0;
        this.score = 0;
        this.avisoScore = 0;
        this.turbo = 0;
        this.bonusFinal = false;

        this.vitaminas = this.config.vitaminas.map(() => true);
        this.cristais = this.config.cristais.map(() => true);
        this.cercaAberta = 0;

        this.pergunta = null;
        this.painel = 0; // 0 = escondido, PASSOS_PAINEL = totalmente visível
    }

    get contVitaminas() {
        return this.vitaminas.filter((v) => !v).length;
    }

    get contCristais() {
        return this.cristais.filter((c) => !c).length;
    }

    get cerca() {
        return [this.config.cerca[0] + this.cercaAberta, this.config.cerca[1], 30, 16];
    }

    // Um pouco mais larga que o desenho: nas fases 2 e 3 sobrava um vão por onde o personagem passava
    get colisaoCerca() {
        const [x, y, largura, altura] = this.cerca;
        return [x - 5, y, largura + 10, altura];
    }

    get perguntaPronta() {
        return this.modo === "pergunta" && this.painel === PASSOS_PAINEL;
    }

    get painelY() {
        return 960 - this.painel * 3;
    }

    get podePausar() {
        return this.modo === "jogando";
    }

    alternarPausa(pausar = !this.pausado) {
        if (this.podePausar) this.pausado = pausar;
    }

    /** Avança 1/64 s. `teclas` é a lista de direções pressionadas, da mais recente para a mais antiga. */
    passo(teclas = []) {
        if (this.pausado) return;

        switch (this.modo) {
            case "entrando":
                this.#entrar();
                break;
            case "jogando":
                if (this.painel > 0) this.painel--;
                else if (this.contVitaminas === TOTAL_VITAMINAS && this.cercaAberta < 34) this.cercaAberta++;
                this.#andar(teclas);
                this.#coletar();
                if (this.modo === "jogando") this.#relogio();
                break;
            case "pergunta":
                if (this.painel < PASSOS_PAINEL) this.painel++;
                else if (++this.pergunta.passos >= PASSOS_PERGUNTA) this.#concluirPergunta(false);
                break;
            case "vencendo":
                this.#comemorar();
                break;
        }
    }

    #entrar() {
        this.contador++;
        this.x += 3;
        if (this.contador % 5 === 0) this.quadro = `direita${(this.contador % 2) + 1}`;
        if (this.contador === 50) {
            this.modo = "jogando";
            this.quadro = "frente1";
        }
    }

    #livre(x, y) {
        const corpo = [x, y, COLISAO, COLISAO];
        return !intersecta(corpo, this.colisaoCerca) && !PAREDES[this.fase].some((p) => intersecta(corpo, p));
    }

    #andar(teclas) {
        if (teclas.length === 0) return;
        // O original anda 6 px (8 com cristal) a cada 3 passos
        const velocidade = (this.turbo > 0 ? 8 : 6) / 3;
        // Tenta a tecla mais recente; se houver parede, continua na outra que estiver pressionada
        const direcao = teclas.find((t) => {
            const [dx, dy] = DIRECOES[t];
            return this.#livre(this.x + dx * velocidade, this.y + dy * velocidade);
        });
        if (direcao) {
            this.x += DIRECOES[direcao][0] * velocidade;
            this.y += DIRECOES[direcao][1] * velocidade;
        }
        this.passosAndados++;
        this.quadro = `${direcao ?? teclas[0]}${(Math.floor(this.passosAndados / 12) % 3) + 1}`;
    }

    #coletar() {
        const corpo = [this.x, this.y, COLISAO, COLISAO];

        const cristal = this.config.cristais.findIndex((p, i) => this.cristais[i] && intersecta(corpo, [...p, 22, 26]));
        if (cristal >= 0) {
            this.cristais[cristal] = false;
            this.aoTocar("Cristais");
            if (this.contCristais === 3) this.score += 100;
            else this.turbo = 6;
        }

        const vitamina = this.config.vitaminas.findIndex(
            (p, i) => this.vitaminas[i] && intersecta(corpo, [...p, ...this.config.tamanhoVitamina])
        );
        if (vitamina >= 0) {
            this.vitaminas[vitamina] = false;
            this.#abrirPergunta();
            return;
        }

        if (this.contVitaminas === TOTAL_VITAMINAS) {
            if (!this.bonusFinal && this.contCristais > 0) {
                this.bonusFinal = true;
                this.score += 100;
            }
            if (intersecta(corpo, [...this.config.vitoria, 36, 43])) this.#vencer();
        }
    }

    #relogio() {
        const bonus = this.contVitaminas === TOTAL_VITAMINAS;
        if (++this.passosRelogio < (bonus ? PASSOS_TEMPO_BONUS : PASSOS_POR_SEGUNDO)) return;
        this.passosRelogio = 0;
        this.avisoTempo = 0;
        this.avisoScore = 0;

        // Com todas as vitaminas, o tempo que sobrou vira pontos
        if (bonus) {
            if (this.tempo > 0) {
                this.tempo--;
                this.score += 2;
            }
            return;
        }

        if (this.tempo === 0) {
            this.modo = "semTempo";
            return;
        }
        this.tempo--;
        this.score++;
        if (this.turbo > 0) {
            const extra = this.contCristais === 1 ? 3 : 7;
            this.score += extra;
            this.avisoScore = extra + 1;
            this.turbo--;
        }
    }

    #abrirPergunta() {
        const variacao = 1 + Math.floor(this.aleatorio() * 3);
        const id = `${this.fase}-${variacao}${"abcdefg"[this.contVitaminas - 1]}`;
        const { opcoes, campos, soma } = PERGUNTAS[id];
        this.pergunta = { id, opcoes, campos, soma, passos: 0, respostas: campos?.map(() => ""), certos: campos?.map(() => false), dica: "" };
        this.painel = 0;
        this.modo = "pergunta";
    }

    get tempoPergunta() {
        return this.pergunta ? this.pergunta.passos / PASSOS_PERGUNTA : 0;
    }

    escolher(opcao) {
        if (this.perguntaPronta && this.pergunta.opcoes) this.#concluirPergunta(opcao.certo);
    }

    responder(indice, texto) {
        const p = this.pergunta;
        if (!this.perguntaPronta || !p.campos || p.certos[indice]) return;
        p.respostas[indice] = texto;

        if (p.soma !== undefined) {
            // Qualquer trio de números diferentes de zero que feche a conta serve
            const n = p.respostas.map(Number);
            if (p.respostas.some((r) => r.trim() === "" || r === "-")) return;
            if (n.some((v) => v === 0 || Number.isNaN(v))) {
                p.dica = "Escolha um número diferente de 0";
                return;
            }
            const total = n[0] - n[1] + n[2];
            if (total === p.soma) this.#concluirPergunta(true);
            else if (Math.abs(total - p.soma) < 10) p.dica = "Você está perto! :)";
            else p.dica = `${n[0]} - ${n[1]} + ${n[2]} é igual a ${total}. Você está longe do resultado :(`;
            return;
        }

        p.certos[indice] = normalizar(texto) === p.campos[indice].resposta;
        if (p.certos.every(Boolean)) this.#concluirPergunta(true);
    }

    #concluirPergunta(acertou) {
        this.avisoTempo = acertou ? 10 : -5;
        this.avisoScore = acertou ? 20 : -20;
        this.tempo = Math.max(0, this.tempo + this.avisoTempo);
        this.score = Math.max(0, this.score + this.avisoScore);
        this.passosRelogio = 0;
        this.modo = "jogando";
    }

    #vencer() {
        this.modo = "vencendo";
        this.contador = 100;
        this.item = this.config.proximoItem;
        this.quadro = "frente1";
        this.avisoScore = 0;
        this.avisoTempo = 0;
        this.aoVencer(this.score);
    }

    #comemorar() {
        const c = ++this.contador;
        if (c > 220 && c < 250 && c % 3 === 0) {
            this.y += 3;
            this.quadro = `frente${(Math.floor(c / 9) % 3) + 1}`;
        } else if (c === 250) {
            this.aoTocar("win");
        } else if (c > 250 && c < 520) {
            // Três pulos: 45 passos subindo e 45 descendo
            if (c % 2 === 0) this.y += Math.floor((c - 250) / 45) % 2 === 0 ? -1 : 1;
            this.quadro = `pulo${(Math.floor(c / 40) % 2) + 1}`;
        } else if (c >= 520 && c < 620) {
            this.x += 3;
            if (c % 5 === 0) this.quadro = `direita${(c % 2) + 1}`;
        } else if (c === 670) {
            this.modo = "fim";
        }
    }
}
