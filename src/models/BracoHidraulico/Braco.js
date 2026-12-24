import { CylinderGeometry, Group, MathUtils } from "three";
import { JUNTAS, MEDIDAS, POSE_INICIAL, aproximar } from "./cinematica.js";
import { criarMateriais } from "./materiais.js";
import { Mangueira, Pistao, Seringa, caixa, chapa, eixo, malha, palito, ponto, tira } from "./pecas.js";

const { caixa: CAIXA, alturaOmbro, bracoL, antebracoL } = MEDIDAS;
const TOPO_PRATO = CAIXA.altura + 0.15;
const RAIO_PRATO = 0.95;
const RAIO_RODA = 0.16;

const fracao = (junta, valor) => MathUtils.inverseLerp(JUNTAS[junta].min, JUNTAS[junta].max, valor);

/**
 * Braço hidráulico de papelão. O braço aponta para +x e a lateral aberta da caixa fica em -x.
 *
 * Para controlar: altere `alvo` ({ base, ombro, cotovelo, garra }) e chame `passo(segundos)` a cada
 * quadro. O braço vai até lá na velocidade de cada junta, seja o alvo vindo da tela ou de uma câmera.
 */
export class Braco extends Group {
    pose = { ...POSE_INICIAL };
    alvo = { ...POSE_INICIAL };
    /** Até onde a garra consegue fechar: maior que 0 quando há algo entre as pinças */
    garraMinima = 0;

    #m = criarMateriais();
    #prato = new Group();
    #ombro = new Group();
    #cotovelo = new Group();
    #punho = new Group();
    #pincas = [];
    #pistoes = [];
    #bombas = [];
    #mangueiras = [];
    #roda;

    constructor() {
        super();
        this.#montarCaixa();
        this.#montarPrato();
        this.#montarBraco();
        this.#montarAntebraco();
        this.#montarGarra();
        this.#montarHidraulica();
        this.#aplicar();
    }

    /** Avança o movimento; devolve false quando o braço já está parado no alvo */
    passo(segundos) {
        const proxima = aproximar(this.pose, this.alvo, segundos);
        proxima.garra = Math.max(proxima.garra, this.garraMinima);
        if (Object.keys(JUNTAS).every((junta) => this.pose[junta] === proxima[junta])) return false;
        this.pose = proxima;
        this.#aplicar();
        return true;
    }

    #aplicar() {
        const { base, ombro, cotovelo, garra } = this.pose;
        const rad = MathUtils.degToRad;
        this.#prato.rotation.y = rad(base);
        this.#roda.rotation.y = -rad(base) * (RAIO_PRATO / RAIO_RODA);
        this.#ombro.rotation.z = -rad(ombro);
        this.#cotovelo.rotation.z = rad(cotovelo);
        // As pinças ficam sempre apontadas para a mesa
        this.#punho.rotation.z = rad(ombro - cotovelo);
        this.#pincas.forEach(({ grupo, lado }) => { grupo.rotation.x = -lado * rad(garra * 0.38); });

        this.updateMatrixWorld(true);
        this.#pistoes.forEach((pistao) => pistao.atualizar());
        this.#mangueiras.forEach((mangueira) => mangueira.atualizar());
        // A água que entra na seringa do braço sai da seringa da caixa
        this.#bombas.forEach(({ seringa, junta, inverter }) => {
            const f = fracao(junta, this.pose[junta]);
            seringa.extensao = 1.05 + 0.5 * (inverter ? f : 1 - f);
        });
    }

    #montarCaixa() {
        const m = this.#m;
        const { largura: l, altura: a, profundidade: p } = CAIXA;
        const e = 0.09;
        this.add(
            caixa(l, e, p, m.mdf, [0, a - e / 2, 0]),
            caixa(l, e, p, m.mdf, [0, e / 2, 0]),
            caixa(l, a - 2 * e, e, m.mdf, [0, a / 2, p / 2 - e / 2]),
            caixa(l, a - 2 * e, e, m.mdf, [0, a / 2, -p / 2 + e / 2]),
            caixa(e, a - 2 * e, p - 2 * e, m.mdf, [l / 2 - e / 2, a / 2, 0]),
        );
        // Encaixes de corte a laser, com a borda queimada
        const s = 0.004;
        for (const lado of [-1, 1]) {
            for (let i = 0; i < 5; i++) {
                const x = -l / 2 + 0.3 + i * 0.6;
                this.add(caixa(0.3, e + s, 0.02, m.mdfQueimado, [x, a - e / 2, lado * (p / 2 - 0.007)]));
                this.add(caixa(0.3, e + s, 0.02, m.mdfQueimado, [x, e / 2, lado * (p / 2 - 0.007)]));
            }
            for (const y of [0.3, 0.65]) this.add(caixa(e, 0.17, 0.02, m.mdfQueimado, [l / 2 - e / 2, y, lado * (p / 2 - 0.007)]));
            for (const x of [-0.75, 0.75]) {
                const furo = malha(new CylinderGeometry(0.05, 0.05, 0.02, 20), m.marca, [x, a / 2, lado * (p / 2 - 0.007)]);
                furo.rotation.x = Math.PI / 2;
                this.add(furo);
            }
        }
        for (let i = 0; i < 4; i++) {
            this.add(caixa(0.02, e + s, 0.3, m.mdfQueimado, [l / 2 - 0.007, a - e / 2, -p / 2 + 0.3 + i * 0.6]));
        }

        // Motor que gira o prato, apoiado em cima da caixa
        const motor = new Group();
        motor.position.set(-RAIO_PRATO - RAIO_RODA, a, 0);
        this.#roda = malha(new CylinderGeometry(RAIO_RODA, RAIO_RODA, 0.1, 24), m.borracha, [0, 0.09, 0]);
        this.#roda.add(caixa(0.24, 0.02, 0.05, m.amarelo, [0, 0.05, 0]));
        const corpo = malha(new CylinderGeometry(0.1, 0.1, 0.3, 20), m.metal, [0, 0.27, 0.42]);
        corpo.rotation.x = Math.PI / 2;
        motor.add(this.#roda, caixa(0.2, 0.18, 0.45, m.amarelo, [0, 0.27, 0.06]), corpo);
        this.add(motor);
    }

    #montarPrato() {
        const m = this.#m;
        this.#prato.position.y = CAIXA.altura;
        [[RAIO_PRATO, 0.05, 0.025], [RAIO_PRATO - 0.05, 0.05, 0.075], [RAIO_PRATO, 0.05, 0.125]].forEach(([r, a, y], i) => {
            this.#prato.add(malha(new CylinderGeometry(r, r, a, 48), i === 1 ? m.papelao : m.disco, [0, y, 0]));
        });
        // Torre: duas laterais com a frente mais alta, como na foto
        const y0 = TOPO_PRATO - CAIXA.altura;
        for (const z of [-0.34, 0.34]) {
            this.#prato.add(chapa([[-0.6, y0], [0.55, y0], [0.55, y0 + 0.75], [0.25, y0 + 0.95], [-0.15, y0 + 0.8], [-0.6, y0 + 0.35]], m, z));
        }
        const frente = chapa([[-0.31, y0], [0.31, y0], [0.31, y0 + 0.6], [-0.31, y0 + 0.6]], m);
        frente.rotation.y = Math.PI / 2;
        frente.position.x = 0.5;
        this.#prato.add(frente, eixo(0, alturaOmbro - CAIXA.altura, 0.48, m.bambu));
        this.add(this.#prato);
    }

    #montarBraco() {
        const m = this.#m;
        this.#ombro.position.y = alturaOmbro - CAIXA.altura;
        for (const z of [-0.23, 0.23]) this.#ombro.add(tira(-0.25, bracoL + 0.25, 0.5, m, z));
        this.#ombro.add(
            eixo(-0.1, 1.5, 0.36, m.bambu),
            eixo(0, 0.95, 0.36, m.bambu),
            eixo(0.12, 2.35, 0.36, m.bambu),
            eixo(0, bracoL, 0.5, m.bambu),
        );
        this.#prato.add(this.#ombro);
    }

    #montarAntebraco() {
        const m = this.#m;
        this.#cotovelo.position.y = bracoL;
        for (const z of [-0.34, 0.34]) this.#cotovelo.add(tira(-antebracoL - 0.2, 0.28, 0.5, m, z));
        // Tampa que fecha o lado de fora, formando uma calha
        const tampa = chapa([[-0.31, -antebracoL + 0.2], [0.31, -antebracoL + 0.2], [0.31, -0.35], [-0.31, -0.35]], m);
        tampa.rotation.y = Math.PI / 2;
        tampa.position.x = 0.2;
        this.#cotovelo.add(
            tampa,
            eixo(0, -0.7, 0.46, m.bambu),
            eixo(-0.12, -1.7, 0.46, m.bambu),
            eixo(-0.12, -2.5, 0.46, m.bambu),
            eixo(0, -antebracoL, 0.5, m.bambu),
        );
        this.#ombro.add(this.#cotovelo);
    }

    #montarGarra() {
        const m = this.#m;
        this.#punho.position.y = -antebracoL;
        this.#cotovelo.add(this.#punho);
        for (const x of [-0.13, 0.13]) {
            const suporte = chapa([[-0.29, 0.12], [0.29, 0.12], [0.4, -0.2], [0.26, -0.34], [-0.26, -0.34], [-0.4, -0.2]], m);
            suporte.rotation.y = Math.PI / 2;
            suporte.position.x = x;
            this.#punho.add(suporte);
        }

        for (const lado of [-1, 1]) {
            const grupo = new Group();
            grupo.position.set(0, -0.24, lado * 0.28);
            // Contorno no plano (z, y): sobe até a alavanca e desce até a ponta, curvada para dentro
            const contorno = [
                [-0.08, 0.02], [0.02, 0.3], [0.16, 0.3], [0.12, 0], [0.22, -0.3], [0.02, -0.8], [-0.27, -0.8],
                [-0.27, -0.64], [-0.1, -0.62], [0.03, -0.3],
            ];
            for (const x of [-0.06, 0.06]) {
                const dedo = chapa(contorno.map(([z, y]) => [-lado * z, y]), m);
                dedo.rotation.y = Math.PI / 2;
                dedo.position.x = x;
                grupo.add(dedo);
            }
            // Almofada que segura o objeto
            grupo.add(caixa(0.3, 0.17, 0.05, m.papelao, [0, -0.72, -lado * 0.255]));
            // Palitos compridos que se juntam na ponta, um de cada lado
            const ponta = [0, 0.12, lado * 1.15];
            for (const x of [-0.11, 0.11]) {
                grupo.add(palito([x, 0.24, lado * 0.06], ponta, m.bambu), palito([x, -0.28, lado * 0.12], ponta, m.bambu));
            }
            grupo.add(palito([-0.2, 0, 0], [0.2, 0, 0], m.bambu, 0.03));
            this.#punho.add(grupo);
            this.#pincas.push({ grupo, lado });
        }
    }

    #montarHidraulica() {
        const m = this.#m;
        const [direita, esquerda] = this.#pincas.map(({ grupo }) => grupo);
        const pistao = (de, ate, comprimento, raio) => {
            const novo = new Pistao(de, ate, comprimento, raio, m);
            this.add(novo);
            this.#pistoes.push(novo);
        };
        // As duas seringas grandes ficam lado a lado entre as laterais do braço
        const baseOmbro = ponto(this.#prato, -0.5, TOPO_PRATO - CAIXA.altura + 0.12, -0.1);
        const baseCotovelo = ponto(this.#ombro, 0, 0.95, 0.1);
        const baseGarra = ponto(direita, 0, 0.24, -0.08);
        pistao(baseOmbro, ponto(this.#ombro, -0.1, 1.5, -0.1), 1.15, 0.09);
        pistao(baseCotovelo, ponto(this.#cotovelo, 0, -0.7, 0.1), 1.3, 0.09);
        pistao(baseGarra, ponto(esquerda, 0, 0.24, 0.08), 0.3, 0.06);

        // Dentro da caixa: um motor empurra cada seringa, que manda água para o braço
        const saidas = [["ombro", -0.7], ["cotovelo", 0], ["garra", 0.7]].map(([junta, z]) => {
            const seringa = new Seringa(1, 0.13, m);
            seringa.position.set(-0.35, 0.36, z);
            seringa.rotation.z = Math.PI / 2;
            const motor = malha(new CylinderGeometry(0.13, 0.13, 0.35, 20), m.metal, [-1.2, 0.2, z + 0.3]);
            motor.rotation.z = Math.PI / 2;
            this.add(seringa, motor, caixa(0.2, 0.24, 0.24, m.amarelo, [-0.93, 0.2, z + 0.3]));
            // Fechar a garra é o que enche a seringa dela
            this.#bombas.push({ seringa, junta, inverter: junta === "garra" });
            return ponto(this, -0.23, 0.36, z);
        });

        const mangueira = (pontos) => {
            const nova = new Mangueira(pontos, m.mangueira);
            this.add(nova);
            this.#mangueiras.push(nova);
        };
        // Saem por furos no tampo, sobem com folga para o prato girar e seguem presas ao braço
        const saida = (i, z) => {
            const x = -1.24 + i * 0.13;
            this.add(malha(new CylinderGeometry(0.045, 0.045, 0.01, 16), m.marca, [x, CAIXA.altura, -0.85]));
            return [
                saidas[i], ponto(this, 0.05, 0.5, z), ponto(this, -0.3, 0.72, (z - 0.85) / 2),
                ponto(this, x, 0.8, -0.85), ponto(this, x, 1.15, -0.85), ponto(this, -1.45, 1.6, -0.35 + i * 0.12),
            ];
        };
        mangueira([...saida(0, -0.7), baseOmbro]);
        mangueira([...saida(1, 0), ponto(this.#ombro, -0.4, 0.4, 0.1), baseCotovelo]);
        mangueira([
            ...saida(2, 0.7), ponto(this.#ombro, -0.4, 0.5, 0.2),
            ponto(this.#ombro, -0.28, 1.2, 0.3), ponto(this.#ombro, -0.2, 2.6, 0.32), ponto(this.#ombro, -0.1, bracoL + 0.35, 0.45),
            ponto(this.#cotovelo, 0.3, -0.5, 0.42), ponto(this.#cotovelo, 0.1, -2.6, 0.42), ponto(this.#punho, -0.3, 0.15, 0.2), baseGarra,
        ]);
    }
}
