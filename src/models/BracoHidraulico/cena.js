import {
    Color, DirectionalLight, HemisphereLight, MathUtils, Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PMREMGenerator, Scene, WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Braco } from "./Braco.js";

const CAMERA = [6.2, 4.6, -9.7];
const FOCO = [1.1, 2.2, 0];

/** Monta a cena dentro do elemento e devolve o que a tela precisa para controlá-la */
export function criarCena(elemento) {
    const renderer = new WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    elemento.append(renderer.domElement);

    const cena = new Scene();
    cena.background = new Color("#12163f");
    const pmrem = new PMREMGenerator(renderer);
    const sala = new RoomEnvironment();
    const ambiente = pmrem.fromScene(sala, 0.04);
    sala.dispose();
    pmrem.dispose();
    cena.environment = ambiente.texture;
    cena.environmentIntensity = 0.45;

    const sol = new DirectionalLight("#fff3dc", 2.4);
    sol.position.set(5, 9, -6);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    sol.shadow.bias = -0.0005;
    sol.shadow.normalBias = 0.02;
    Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 24 });
    cena.add(sol, new HemisphereLight("#cfd8ff", "#5a4a38", 0.5));

    const mesa = new Mesh(new RoundedBoxGeometry(12, 0.3, 12, 3, 0.1), new MeshStandardMaterial({ color: "#a3a3a0", roughness: 0.75 }));
    mesa.position.y = -0.15;
    mesa.receiveShadow = true;
    const braco = new Braco();
    cena.add(mesa, braco);

    const camera = new PerspectiveCamera(38, 1, 0.1, 100);
    const controles = new OrbitControls(camera, renderer.domElement);
    controles.enableDamping = true;
    controles.enablePan = false;
    controles.minDistance = 4;
    controles.maxDistance = 18;
    controles.maxPolarAngle = MathUtils.degToRad(88);

    const centralizar = () => {
        camera.position.set(...CAMERA);
        controles.target.set(...FOCO);
    };
    centralizar();

    // Só desenha quando algo muda, para não gastar bateria com a cena parada
    let redesenhar = true;
    let anterior = 0;
    renderer.setAnimationLoop((agora) => {
        const segundos = Math.min((agora - anterior) / 1000, 0.1);
        anterior = agora;
        const moveu = braco.passo(segundos);
        const girou = controles.update();
        if (moveu || girou || redesenhar) renderer.render(cena, camera);
        redesenhar = false;
    });

    const observador = new ResizeObserver(([{ contentRect: { width, height } }]) => {
        if (!width || !height) return;
        renderer.setSize(width, height);
        camera.aspect = width / height;
        // Em telas estreitas, abre o ângulo para o braço continuar inteiro na largura
        const metade = Math.tan(MathUtils.degToRad(19)) * Math.max(1, 1.15 / camera.aspect);
        camera.fov = 2 * MathUtils.radToDeg(Math.atan(metade));
        camera.updateProjectionMatrix();
        redesenhar = true;
    });
    observador.observe(elemento);

    const destruir = () => {
        observador.disconnect();
        renderer.setAnimationLoop(null);
        controles.dispose();
        cena.traverse((objeto) => {
            objeto.geometry?.dispose();
            [objeto.material ?? []].flat().forEach((material) => {
                material.map?.dispose();
                material.dispose();
            });
        });
        sol.dispose();
        ambiente.dispose();
        renderer.dispose();
        renderer.domElement.remove();
    };

    return { braco, centralizar, destruir };
}
