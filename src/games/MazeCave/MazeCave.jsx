import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react";
import "@fontsource/chango/latin-400.css";
import { ALTURA, LARGURA, PASSOS_POR_SEGUNDO, FASES, Partida } from "./motor.js";
import { gravarSave, lerSave } from "./armazenamento.js";
import { imagensDaFase, preCarregar, quadrosDoPersonagem } from "./recursos.js";
import { Som } from "./som.js";
import { Confirmacao } from "./pecas.jsx";
import { Ajuda, Creditos, EscolhaFase, EscolhaPersonagem, InserirNome, Menu, Pausa, Placar, SemTempo, Vinheta } from "./Menus.jsx";
import TelaJogo from "./TelaJogo.jsx";
import style from "./MazeCave.module.css";

const TECLAS = {
    arrowup: "costas", w: "costas",
    arrowdown: "frente", s: "frente",
    arrowleft: "esquerda", a: "esquerda",
    arrowright: "direita", d: "direita",
};

const SETAS = [["costas", "▲", "Cima"], ["esquerda", "◀", "Esquerda"], ["direita", "▶", "Direita"], ["frente", "▼", "Baixo"]];

const NOVO_JOGO = { personagem: null, wins: 0, total: 0 };

/** Escala o palco de 1284x961 do jogo original para caber no espaço disponível */
function useEscala(area) {
    const [escala, setEscala] = useState(0);
    useEffect(() => {
        const observador = new ResizeObserver(([{ contentRect }]) =>
            setEscala(Math.min(contentRect.width / LARGURA, contentRect.height / ALTURA))
        );
        observador.observe(area.current);
        return () => observador.disconnect();
    }, [area]);
    return escala;
}

export default function MazeCave({ onClose }) {
    const [tela, setTela] = useState("vinheta");
    const [progresso, setProgresso] = useState(NOVO_JOGO);
    const [partida, setPartida] = useState(null);
    const [ajuda, setAjuda] = useState(false);
    const [confirmacao, setConfirmacao] = useState(null);
    const [som, setSom] = useState({ musica: true, efeitos: true });
    const [audio] = useState(() => new Som());
    const [, redesenhar] = useReducer((n) => n + 1, 0);
    const teclas = useRef([]);
    const areaPalco = useRef(null);
    const escala = useEscala(areaPalco);

    const irPara = (novaTela) => {
        setTela(novaTela);
        setPartida(null);
        setConfirmacao(null);
        audio.tocarMusica("menu");
    };

    const mudarSom = (novo) => {
        setSom(novo);
        audio.configurar(novo);
    };

    const iniciarFase = (fase) => {
        const { item, proximoItem, musica } = FASES[fase];
        preCarregar([
            ...quadrosDoPersonagem(progresso.personagem, item),
            ...quadrosDoPersonagem(progresso.personagem, proximoItem),
            ...imagensDaFase(fase),
        ]);
        teclas.current = [];
        setConfirmacao(null);
        setPartida(new Partida({
            fase,
            aoTocar: (nome) => audio.tocarEfeito(nome),
            aoVencer: (score) => {
                audio.pararMusica();
                // Só pontua na primeira vez que a fase é vencida
                setProgresso((p) => (p.wins === fase - 1 ? { ...p, wins: fase, total: p.total + score } : p));
            },
        }));
        setTela("jogo");
        audio.tocarMusica(musica);
    };

    const escolherFase = (fase) => {
        setAjuda(fase === 1);
        iniciarFase(fase);
    };

    const terminarFase = useEffectEvent(() => {
        const zerou = progresso.wins === 3 && !progresso.registrado;
        irPara(zerou ? "nome" : "fases");
    });

    const salvar = () => {
        const gravarAgora = () => {
            const ok = gravarSave(progresso);
            setConfirmacao({ texto: ok ? "Jogo salvo!" : "Não foi possível salvar neste navegador" });
        };
        if (lerSave()) setConfirmacao({ texto: "Deseja sobrescrever um jogo salvo?", aoConfirmar: gravarAgora });
        else gravarAgora();
    };

    const carregar = () => {
        const save = lerSave();
        if (!save?.personagem) return setConfirmacao({ texto: "Ops, parece que não há nenhum save :(" });
        setProgresso(save);
        irPara("fases");
    };

    const pausar = (valor) => {
        partida?.alternarPausa(valor);
        redesenhar();
    };

    // Laço principal: passos de tempo fixos, independentes da taxa de atualização do monitor
    const jogando = tela === "jogo" && !ajuda;
    useEffect(() => {
        if (!jogando || !partida) return;
        let quadro;
        let anterior = performance.now();
        let acumulado = 0;
        const avancar = (agora) => {
            acumulado += Math.min(agora - anterior, 250) * PASSOS_POR_SEGUNDO / 1000;
            anterior = agora;
            for (; acumulado >= 1; acumulado--) partida.passo(teclas.current);
            redesenhar();
            if (partida.modo === "fim") terminarFase();
            else quadro = requestAnimationFrame(avancar);
        };
        quadro = requestAnimationFrame(avancar);
        return () => cancelAnimationFrame(quadro);
    }, [jogando, partida]);

    const pressionar = (direcao) => {
        teclas.current = [direcao, ...teclas.current.filter((d) => d !== direcao)];
    };
    const soltar = (direcao) => {
        teclas.current = teclas.current.filter((d) => d !== direcao);
    };

    const aoApertarTecla = useEffectEvent((e) => {
        if (e.key === "Escape") {
            if (confirmacao) setConfirmacao(null);
            else if (jogando) pausar();
            else if (tela === "creditos") irPara("menu");
            return;
        }
        const direcao = TECLAS[e.key.toLowerCase()];
        if (!direcao || !jogando || e.target instanceof HTMLInputElement) return;
        e.preventDefault();
        if (!e.repeat) pressionar(direcao);
    });

    const aoMudarVisibilidade = useEffectEvent(() => {
        if (document.hidden) {
            pausar(true);
            audio.suspender();
        } else {
            audio.retomar();
        }
    });

    useEffect(() => {
        const apertar = (e) => aoApertarTecla(e);
        const liberar = (e) => soltar(TECLAS[e.key.toLowerCase()]);
        const limpar = () => { teclas.current = []; };
        const visibilidade = () => aoMudarVisibilidade();
        window.addEventListener("keydown", apertar);
        window.addEventListener("keyup", liberar);
        window.addEventListener("blur", limpar);
        document.addEventListener("visibilitychange", visibilidade);
        return () => {
            window.removeEventListener("keydown", apertar);
            window.removeEventListener("keyup", liberar);
            window.removeEventListener("blur", limpar);
            document.removeEventListener("visibilitychange", visibilidade);
            audio.pararMusica();
        };
    }, [audio]);

    const confirmar = (texto, imagem, aoConfirmar) => setConfirmacao({ texto, imagem, aoConfirmar });

    return (
        <div className={style.jogo}>
            <div className={style.barra}>
                <span>MazeCave</span>
                {jogando && partida?.podePausar && (
                    <button type="button" onClick={() => pausar()}>{partida.pausado ? "Continuar" : "Pausar"}</button>
                )}
                <button type="button" onClick={onClose} aria-label="Fechar jogo">✕</button>
            </div>

            <div ref={areaPalco} className={style.areaPalco}>
                <div style={{ width: LARGURA * escala, height: ALTURA * escala }}>
                    <div className={style.palco} style={{ width: LARGURA, height: ALTURA, transform: `scale(${escala})` }}>
                        {tela === "vinheta" && <Vinheta aoTerminar={() => irPara("menu")} />}
                        {tela === "menu" && (
                            <Menu
                                som={som}
                                aoMudarSom={mudarSom}
                                aoJogar={() => { setProgresso(NOVO_JOGO); irPara("personagem"); }}
                                aoCarregar={carregar}
                                aoVerPlacar={() => irPara("placar")}
                                aoVerCreditos={() => irPara("creditos")}
                                aoSair={() => confirmar("Deseja mesmo sair do jogo?", "ui/txtSairInicio.webp", onClose)}
                            />
                        )}
                        {tela === "personagem" && (
                            <EscolhaPersonagem
                                aoEscolher={(personagem) => { setProgresso({ ...NOVO_JOGO, personagem }); irPara("fases"); }}
                                aoVoltar={() => irPara("menu")}
                            />
                        )}
                        {tela === "fases" && (
                            <EscolhaFase wins={progresso.wins} aoEscolher={escolherFase} aoVoltar={() => irPara("menu")} aoSalvar={salvar} />
                        )}
                        {tela === "placar" && <Placar aoVoltar={() => irPara("menu")} />}
                        {tela === "creditos" && <Creditos aoFechar={() => irPara("menu")} />}
                        {tela === "nome" && (
                            <InserirNome
                                total={progresso.total}
                                aoTerminar={() => { setProgresso({ ...progresso, registrado: true }); irPara("placar"); }}
                            />
                        )}
                        {tela === "jogo" && partida && (
                            <>
                                <TelaJogo partida={partida} personagem={progresso.personagem} />
                                {ajuda && <Ajuda aoFechar={() => setAjuda(false)} />}
                                {partida.pausado && (
                                    <Pausa
                                        total={progresso.total}
                                        som={som}
                                        aoMudarSom={mudarSom}
                                        aoContinuar={() => pausar(false)}
                                        aoInicio={() => confirmar("Voltar para a escolha de fases?", "ui/txtInicio.webp", () => irPara("fases"))}
                                        aoReiniciar={() => confirmar("Reiniciar a fase?", "ui/txtReiniciar.webp", () => iniciarFase(partida.fase))}
                                        aoSalvar={salvar}
                                        aoSair={() => confirmar("Deseja mesmo sair do jogo?", "ui/txtSair.webp", onClose)}
                                    />
                                )}
                                {partida.modo === "semTempo" && (
                                    <SemTempo aoReiniciar={() => iniciarFase(partida.fase)} aoSair={() => irPara("fases")} />
                                )}
                            </>
                        )}
                        {confirmacao && <Confirmacao {...confirmacao} aoCancelar={() => setConfirmacao(null)} />}
                    </div>
                </div>
            </div>

            {jogando && (
                <div className={style.controles}>
                    {SETAS.map(([direcao, simbolo, rotulo]) => (
                        <button
                            key={direcao}
                            type="button"
                            aria-label={rotulo}
                            style={{ gridArea: direcao }}
                            onPointerDown={() => pressionar(direcao)}
                            onPointerUp={() => soltar(direcao)}
                            onPointerLeave={() => soltar(direcao)}
                            onPointerCancel={() => soltar(direcao)}
                            onContextMenu={(e) => e.preventDefault()}
                        >
                            {simbolo}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
