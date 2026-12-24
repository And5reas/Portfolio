import { useEffect, useRef, useState } from "react";
import { JUNTAS, POSE_INICIAL, moverJunta } from "./cinematica.js";
import { criarCena } from "./cena.js";
import { CONTROLES, descrever } from "./gestos.js";
import Camera from "./Camera.jsx";
import Tutorial from "./Tutorial.jsx";
import style from "./BracoHidraulico.module.css";

// Pega algo de um lado da mesa e leva para o outro, como no vídeo do projeto
const DEMONSTRACAO = [
    { base: -40, ombro: 15, cotovelo: 63, garra: 100 },
    { base: -40, ombro: 38, cotovelo: 64, garra: 100 },
    { base: -40, ombro: 38, cotovelo: 64, garra: 10 },
    { base: -40, ombro: 10, cotovelo: 70, garra: 10 },
    { base: 40, ombro: 10, cotovelo: 70, garra: 10 },
    { base: 40, ombro: 38, cotovelo: 64, garra: 10 },
    { base: 40, ombro: 38, cotovelo: 64, garra: 100 },
    { base: 40, ombro: 15, cotovelo: 63, garra: 100 },
];
const TEMPO_DO_PASSO = 2200;

export default function BracoHidraulico({ onClose }) {
    const [pose, setPose] = useState(POSE_INICIAL);
    const [demonstrando, setDemonstrando] = useState(false);
    const [erro, setErro] = useState(false);
    const [comCamera, setComCamera] = useState(false);
    const [erroCamera, setErroCamera] = useState("");
    const [movimento, setMovimento] = useState(null);
    const [ensinando, setEnsinando] = useState(true);
    const palco = useRef(null);
    const cena = useRef(null);

    useEffect(() => {
        try {
            cena.current = criarCena(palco.current);
        } catch (e) {
            console.error(e);
            // eslint-disable-next-line react-hooks/set-state-in-effect -- só dá para saber ao criar o WebGL
            setErro(true);
            return;
        }
        return () => {
            cena.current.destruir();
            cena.current = null;
        };
    }, []);

    useEffect(() => {
        if (cena.current) cena.current.braco.alvo = pose;
    }, [pose]);

    useEffect(() => {
        if (!demonstrando) return;
        let passo = 0;
        const avancar = () => setPose(DEMONSTRACAO[passo++ % DEMONSTRACAO.length]);
        const inicio = setTimeout(avancar);
        const intervalo = setInterval(avancar, TEMPO_DO_PASSO);
        return () => {
            clearTimeout(inicio);
            clearInterval(intervalo);
        };
    }, [demonstrando]);

    const mover = (junta, valor) => {
        setDemonstrando(false);
        setPose((atual) => moverJunta(atual, junta, valor));
    };

    const gesticular = (novo, segundos) => {
        setMovimento(novo);
        if (!novo?.junta) return;
        const { junta, sentido } = novo;
        setDemonstrando(false);
        setPose((atual) => moverJunta(atual, junta, atual[junta] + sentido * JUNTAS[junta].velocidade * segundos));
    };

    const alternarCamera = () => {
        setErroCamera("");
        setMovimento(null);
        setComCamera(!comCamera);
    };

    const abrirTutorial = () => {
        setErroCamera("");
        setComCamera(false);
        setDemonstrando(false);
        setPose(POSE_INICIAL);
        setEnsinando(true);
    };

    const fecharTutorial = (ligarCamera) => {
        setMovimento(null);
        setPose(POSE_INICIAL);
        setEnsinando(false);
        setComCamera(ligarCamera);
    };

    const falharCamera = (mensagem) => {
        setErroCamera(mensagem);
        setComCamera(false);
    };

    const restaurar = () => {
        setDemonstrando(false);
        setPose(POSE_INICIAL);
        cena.current?.centralizar();
    };

    const tutorialAberto = ensinando && !erro;

    return (
        <div className={`${style.visualizador} ${tutorialAberto ? style.ensinando : ""}`}>
            <div className={style.barra}>
                <h2>Braço Hidráulico</h2>
                <button type="button" onClick={onClose} aria-label="Fechar modelo 3D">✕</button>
            </div>

            <div ref={palco} className={style.palco} role="img" aria-label="Modelo 3D do braço hidráulico de papelão">
                {erro && <p className={style.erro}>Não foi possível mostrar o modelo: este navegador está sem suporte a WebGL.</p>}
            </div>

            {comCamera && <Camera aoGesticular={gesticular} aoFalhar={falharCamera}>{descrever(movimento)}</Camera>}

            {tutorialAberto ? (
                <Tutorial
                    aoGesticular={gesticular}
                    aoTrocarEtapa={() => setPose(POSE_INICIAL)}
                    aoLigarCamera={() => fecharTutorial(true)}
                    aoSair={() => fecharTutorial(false)}
                />
            ) : (
                <div className={style.painel}>
                    <button type="button" autoFocus aria-pressed={comCamera} disabled={erro} onClick={alternarCamera}>
                        {comCamera ? "Desligar câmera" : "Controlar com gestos"}
                    </button>
                    {erroCamera && <p className={style.aviso} role="alert">{erroCamera}</p>}
                    {comCamera && (
                        <dl className={style.gestos}>
                            {Object.values(CONTROLES).map(({ nome, horizontal, vertical }) => (
                                <div key={nome}>
                                    <dt>{nome}</dt>
                                    <dd>↔ {JUNTAS[horizontal].nome}</dd>
                                    <dd>↕ {JUNTAS[vertical].nome}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                    <button type="button" disabled={erro} onClick={abrirTutorial}>Como usar os gestos</button>
                    {Object.entries(JUNTAS).map(([junta, { nome, min, max, unidade }]) => (
                        <label key={junta} className={style.junta}>
                            <span>{nome}</span>
                            <output>{Math.round(pose[junta])}{unidade}</output>
                            <input
                                type="range" min={min} max={max} value={pose[junta]}
                                onChange={(e) => mover(junta, Number(e.target.value))}
                            />
                        </label>
                    ))}
                    <div className={style.acoes}>
                        <button type="button" aria-pressed={demonstrando} onClick={() => setDemonstrando(!demonstrando)}>
                            {demonstrando ? "Parar" : "Demonstração"}
                        </button>
                        <button type="button" onClick={restaurar}>Restaurar</button>
                    </div>
                    <p className={style.dica}>
                        {comCamera
                            ? "Afaste o pulso do retângulo para mover e volte para ele, ou tire a mão, para parar. Mantenha a mão inteira na imagem, que não sai do seu aparelho."
                            : "Arraste para girar a visão e use a roda ou a pinça para aproximar. O braço para sozinho antes de bater na mesa ou na caixa."}
                    </p>
                </div>
            )}
        </div>
    );
}
