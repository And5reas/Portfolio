import { useEffect, useEffectEvent, useRef, useState } from "react";
import { INDICADOR, POLEGAR, PULSO, ZONA_NEUTRA, interpretar } from "./gestos.js";
import style from "./BracoHidraulico.module.css";

// Mesmas cores dos círculos do programa original
const DESTAQUES = [[PULSO, "#ff00ff"], [POLEGAR, "#ffff00"], [INDICADOR, "#00ffff"]];

const ERROS = {
    NotAllowedError: "A câmera foi bloqueada. Libere o acesso a ela nas permissões do navegador e tente de novo.",
    NotFoundError: "Nenhuma câmera foi encontrada neste aparelho.",
    NotReadableError: "A câmera está sendo usada por outro programa.",
};

function desenhar(canvas, pontos) {
    const { width: l, height: a } = canvas;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, l, a);
    ctx.lineWidth = l / 200;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.setLineDash([l / 60, l / 80]);
    const { centroX, centroY, x: meiaLargura, y: meiaAltura } = ZONA_NEUTRA;
    ctx.strokeRect(l * (centroX - meiaLargura), a * (centroY - meiaAltura), l * meiaLargura * 2, a * meiaAltura * 2);
    if (!pontos) return;
    const circulo = ({ x, y }, raio, cor) => {
        ctx.fillStyle = cor;
        ctx.beginPath();
        ctx.arc(x * l, y * a, raio, 0, Math.PI * 2);
        ctx.fill();
    };
    pontos.forEach((ponto) => circulo(ponto, l / 130, "#ffffff"));
    DESTAQUES.forEach(([i, cor]) => circulo(pontos[i], l / 42, cor));
}

/** Mostra a câmera e avisa a cada quadro qual movimento a mão está pedindo (null sem mão na imagem) */
export default function Camera({ aoGesticular, aoFalhar, children }) {
    const [pronta, setPronta] = useState(false);
    const video = useRef(null);
    const canvas = useRef(null);
    const gesticular = useEffectEvent((movimento, segundos) => aoGesticular(movimento, segundos));
    const falhar = useEffectEvent((mensagem) => aoFalhar(mensagem));

    useEffect(() => {
        const tela = video.current;
        let encerrada = false;
        let imagem, detector, quadro;

        const encerrar = () => {
            encerrada = true;
            cancelAnimationFrame(quadro);
            imagem?.getTracks().forEach((faixa) => faixa.stop());
            detector?.close();
            detector = null;
        };

        const observar = () => {
            let instante = -1;
            let anterior = performance.now();
            let gesto = "aberta";
            const analisar = () => {
                quadro = requestAnimationFrame(analisar);
                if (tela.currentTime === instante || !tela.videoWidth) return;
                instante = tela.currentTime;

                const agora = performance.now();
                const segundos = Math.min((agora - anterior) / 1000, 0.1);
                anterior = agora;
                if (canvas.current.width !== tela.videoWidth || canvas.current.height !== tela.videoHeight) {
                    canvas.current.width = tela.videoWidth;
                    canvas.current.height = tela.videoHeight;
                }

                const [pontos] = detector.detectForVideo(tela, agora).landmarks;
                const movimento = pontos ? interpretar(pontos, tela.videoWidth / tela.videoHeight, gesto) : null;
                gesto = movimento?.gesto ?? "aberta";
                desenhar(canvas.current, pontos);
                gesticular(movimento, segundos);
            };
            analisar();
        };

        const iniciar = async () => {
            // Sem HTTPS o navegador nem oferece a câmera
            if (!navigator.mediaDevices) throw new DOMException("", "NotFoundError");
            imagem = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } });
            if (encerrada) return encerrar();
            imagem.getVideoTracks()[0].addEventListener("ended", () => falhar("A câmera foi desconectada."));
            tela.srcObject = imagem;
            await tela.play();

            const { criarDetector } = await import("./detector.js");
            detector = await criarDetector();
            if (encerrada) return encerrar();
            setPronta(true);
            observar();
        };

        iniciar().catch((erro) => {
            if (encerrada) return;
            console.error(erro);
            falhar(ERROS[erro.name] ?? "Não foi possível carregar o reconhecimento de gestos. Confira sua conexão e tente de novo.");
        });

        return encerrar;
    }, []);

    return (
        <div className={style.camera}>
            <div className={style.espelho}>
                <video ref={video} muted playsInline aria-label="Imagem da sua câmera" />
                <canvas ref={canvas} />
            </div>
            <p role="status">{pronta ? children : "Carregando o reconhecimento de gestos..."}</p>
        </div>
    );
}
