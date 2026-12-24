import { useEffect, useEffectEvent, useState } from "react";
import { Alertas, Configuracoes, Lateral, Login, Principal, Relatorios } from "./Telas.jsx";
import style from "./MoreLife.module.css";

// Limites do programa original (Comunicacao_arduino.py)
const BPM_ELEVADO = 90;
const BPM_PERIGO = 100;

const novoTemporizador = (nome, total) => ({ nome, total, restante: total, fim: null });

const TEMPORIZADORES = [
    novoTemporizador("Teste rápido", 10),
    novoTemporizador("Partida", 40 * 60),
    novoTemporizador("Pausa", 15 * 60),
    novoTemporizador("Limite do dia", 2 * 3600),
];

/**
 * Versão web do MoreLife, feito originalmente em Python com Kivy.
 * O sensor, a conta e o SMS são simulados: nada sai do navegador.
 */
export default function MoreLife({ onClose }) {
    const [tela, setTela] = useState("login");
    const [tema, setTema] = useState("Dark");
    const [lendo, setLendo] = useState(false);
    const [simulado, setSimulado] = useState(75);
    const [bpm, setBpm] = useState(null);
    const [estado, setEstado] = useState("Aguardando leitura");
    const [leituras, setLeituras] = useState([]);
    const [temporizadores, setTemporizadores] = useState(TEMPORIZADORES);
    const [avisos, setAvisos] = useState([]);

    const avisar = (titulo, texto) =>
        setAvisos((atuais) => [...atuais.slice(-2), { id: crypto.randomUUID(), titulo, texto }]);

    const lerSensor = useEffectEvent(() => {
        const valor = simulado + Math.floor(Math.random() * 5) - 2;
        setBpm(valor);
        setLeituras((anteriores) => [...anteriores, valor]);
        if (valor > BPM_PERIGO) {
            setEstado("Perigo");
            setLendo(false);
            avisar("SMS para o responsável (simulado)", "MoreLife: O usuário está em perigo");
        } else {
            setEstado(valor > BPM_ELEVADO ? "Batimentos acima do normal" : "Batimentos normais");
        }
    });

    useEffect(() => {
        if (!lendo) return;
        const intervalo = setInterval(() => lerSensor(), 1000);
        return () => clearInterval(intervalo);
    }, [lendo]);

    const atualizarTemporizadores = useEffectEvent(() => {
        const agora = Date.now();
        setTemporizadores(temporizadores.map((t) => {
            if (!t.fim) return t;
            const restante = Math.ceil((t.fim - agora) / 1000);
            return restante > 0 ? { ...t, restante } : novoTemporizador(t.nome, t.total);
        }));
        temporizadores
            .filter((t) => t.fim && t.fim <= agora)
            .forEach((t) => avisar("MoreLife Alarme", `Tempo expirado: ${t.nome}`));
    });

    // Os temporizadores continuam contando em qualquer tela, como no original
    const contando = temporizadores.some((t) => t.fim);
    useEffect(() => {
        if (!contando) return;
        const intervalo = setInterval(() => atualizarTemporizadores(), 200);
        return () => clearInterval(intervalo);
    }, [contando]);

    const mudarTemporizador = (indice, mudar) =>
        setTemporizadores((atuais) => atuais.map((t, i) => (i === indice ? mudar(t) : t)));

    const alternarTemporizador = (indice) => {
        const agora = Date.now();
        mudarTemporizador(indice, (t) => ({ ...t, fim: t.fim ? null : agora + t.restante * 1000 }));
    };

    const telas = {
        principal: <Principal lendo={lendo} bpm={bpm} estado={estado} aoAlternar={() => setLendo(!lendo)} />,
        alertas: (
            <Alertas
                temporizadores={temporizadores}
                aoAlternar={alternarTemporizador}
                aoResetar={(indice) => mudarTemporizador(indice, (t) => novoTemporizador(t.nome, t.total))}
                aoEditar={(indice, nome, total) => mudarTemporizador(indice, () => novoTemporizador(nome, total))}
            />
        ),
        relatorios: <Relatorios leituras={leituras} />,
        configuracoes: <Configuracoes tema={tema} aoMudarTema={setTema} />,
    };

    return (
        <div className={style.visualizador}>
            <div className={style.barra}>
                <h2>MoreLife</h2>
                <button type="button" onClick={onClose} aria-label="Fechar MoreLife">✕</button>
            </div>

            <div className={style.area}>
                <div className={style.janela} data-tema={tema}>
                    {tela === "login" ? <Login aoEntrar={() => setTela("principal")} /> : (
                        <>
                            <Lateral tela={tela} aoNavegar={setTela} />
                            <main className={style.conteudo}>{telas[tela]}</main>
                        </>
                    )}
                </div>
            </div>

            <div className={style.simulador}>
                <label>
                    <span>Sensor simulado: <output>{simulado} BPM</output></span>
                    <input type="range" min="50" max="130" value={simulado} onChange={(e) => setSimulado(Number(e.target.value))} />
                </label>
                <p>
                    Demonstração do programa feito em Python e Kivy. No original, os batimentos vêm de um sensor ligado a um Arduino.
                    Comece a leitura e passe de {BPM_PERIGO} BPM para ver o alerta.
                </p>
            </div>

            <div className={style.avisos} role="status">
                {avisos.map(({ id, titulo, texto }) => (
                    <div key={id} className={style.aviso}>
                        <div>
                            <strong>{titulo}</strong>
                            <p>{texto}</p>
                        </div>
                        <button type="button" onClick={() => setAvisos((atuais) => atuais.filter((a) => a.id !== id))}>Ok</button>
                    </div>
                ))}
            </div>
        </div>
    );
}
