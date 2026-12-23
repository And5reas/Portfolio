import {
    BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, Mesh, Object3D, Shape, TubeGeometry, Vector3,
} from "three";
import { ESPESSURA } from "./materiais.js";

export function malha(geometria, material, [x, y, z] = [0, 0, 0]) {
    const peca = new Mesh(geometria, material);
    peca.position.set(x, y, z);
    peca.castShadow = true;
    peca.receiveShadow = true;
    return peca;
}

export const caixa = (l, a, p, material, posicao) => malha(new BoxGeometry(l, a, p), material, posicao);

export function ponto(pai, x, y, z = 0) {
    const objeto = new Object3D();
    objeto.position.set(x, y, z);
    pai.add(objeto);
    return objeto;
}

/** Chapa de papelão recortada no plano XY e centralizada em z */
export function chapa(contorno, { papelao, corte }, z = 0) {
    const forma = new Shape();
    contorno.forEach(([x, y], i) => (i ? forma.lineTo(x, y) : forma.moveTo(x, y)));
    const geometria = new ExtrudeGeometry(forma, { depth: ESPESSURA, bevelEnabled: false });
    geometria.translate(0, 0, -ESPESSURA / 2);
    return malha(geometria, [papelao, corte], [0, 0, z]);
}

/** Tira comprida, ao longo de y, com as pontas chanfradas ao redor das juntas */
export function tira(de, ate, largura, materiais, z) {
    const m = largura / 2;
    const c = largura * 0.28;
    return chapa([
        [-m, de + c], [-m + c, de], [m - c, de], [m, de + c],
        [m, ate - c], [m - c, ate], [-m + c, ate], [-m, ate - c],
    ], materiais, z);
}

const EIXO_Y = new Vector3(0, 1, 0);

/** Palito de churrasco entre dois pontos */
export function palito(a, b, material, raio = 0.022) {
    const inicio = new Vector3(...a);
    const direcao = new Vector3(...b).sub(inicio);
    const peca = malha(new CylinderGeometry(raio, raio, direcao.length(), 8), material);
    peca.position.copy(inicio).addScaledVector(direcao, 0.5);
    peca.quaternion.setFromUnitVectors(EIXO_Y, direcao.normalize());
    return peca;
}

/** Eixo atravessando o braço de lado a lado */
export const eixo = (x, y, metade, material, raio = 0.03) => palito([x, y, -metade], [x, y, metade], material, raio);

/** Seringa ao longo de +y, com a base do cilindro na origem */
export class Seringa extends Group {
    #comprimento;
    #embolo = new Group();
    #agua;

    constructor(comprimento, raio, m) {
        super();
        this.#comprimento = comprimento;
        const cilindro = (r, a, material, y) => malha(new CylinderGeometry(r, r, a, 20), material, [0, y, 0]);

        const corpo = cilindro(raio, comprimento, m.plastico, comprimento / 2);
        corpo.castShadow = false;
        // Com altura 1, a escala em y é a própria quantidade de água
        this.#agua = cilindro(raio * 0.86, 1, m.agua, 0);
        this.#agua.castShadow = false;
        this.#embolo.add(
            cilindro(raio * 0.88, 0.08, m.borracha, 0.04),
            cilindro(raio * 0.35, comprimento, m.embolo, comprimento / 2),
            cilindro(raio * 0.9, 0.04, m.embolo, comprimento),
        );
        this.add(
            corpo, this.#agua, this.#embolo,
            cilindro(raio * 0.3, 0.12, m.plastico, -0.06),
            caixa(raio * 3.4, 0.03, raio * 1.6, m.plastico, [0, comprimento, 0]),
        );
    }

    /** Distância da base do cilindro até a ponta do êmbolo */
    set extensao(valor) {
        const agua = Math.max(0.02, valor - this.#comprimento);
        this.#embolo.position.y = agua;
        this.#agua.scale.y = agua;
        this.#agua.position.y = agua / 2;
    }
}

const aux = { a: new Vector3(), b: new Vector3() };

/** Seringa presa entre dois pontos móveis; acompanha os dois a cada movimento */
export class Pistao extends Seringa {
    constructor(de, ate, comprimento, raio, materiais) {
        super(comprimento, raio, materiais);
        this.de = de;
        this.ate = ate;
    }

    atualizar() {
        const a = this.parent.worldToLocal(this.de.getWorldPosition(aux.a));
        const b = this.parent.worldToLocal(this.ate.getWorldPosition(aux.b));
        this.position.copy(a);
        this.extensao = b.sub(a).length();
        this.quaternion.setFromUnitVectors(EIXO_Y, b.normalize());
    }
}

/** Mangueira que passa por pontos presos em partes diferentes do braço */
export class Mangueira extends Mesh {
    constructor(pontos, material) {
        super(undefined, material);
        this.pontos = pontos;
        this.castShadow = true;
        this.frustumCulled = false;
    }

    atualizar() {
        const curva = new CatmullRomCurve3(this.pontos.map((p) => p.getWorldPosition(new Vector3())));
        this.geometry.dispose();
        this.geometry = new TubeGeometry(curva, this.pontos.length * 10, 0.03, 7);
    }
}
