import { useState } from "react";
import { gravarPlacar, lerPlacar } from "./armazenamento.js";
import { url } from "./recursos.js";
import { Botao, Figura, Painel, Texto } from "./pecas.jsx";
import style from "./MazeCave.module.css";

const CORAL = "#ff7f50";

export function BotoesDeSom({ som, aoMudar, area: [x, y] }) {
    return (
        <>
            <Botao
                src={`ui/efeito_${som.efeitos}.webp`} rotulo={som.efeitos ? "Desligar efeitos" : "Ligar efeitos"}
                area={[x, y, 60, 40]} onClick={() => aoMudar({ ...som, efeitos: !som.efeitos })}
            />
            <Botao
                src={`ui/som_${som.musica}.webp`} rotulo={som.musica ? "Desligar música" : "Ligar música"}
                area={[x + 66, y, 60, 40]} onClick={() => aoMudar({ ...som, musica: !som.musica })}
            />
        </>
    );
}

export function Vinheta({ aoTerminar }) {
    return (
        <button type="button" className={style.vinheta} onClick={aoTerminar} aria-label="Pular abertura">
            <img src={url("ui/vinheta.webp")} alt="PathMath" onAnimationEnd={aoTerminar} />
        </button>
    );
}

export function Menu({ som, aoMudarSom, aoJogar, aoCarregar, aoVerPlacar, aoSair, aoVerCreditos }) {
    return (
        <Painel area={[0, 0, 1314, 1015]} fundo="ui/menu.webp">
            <BotoesDeSom som={som} aoMudar={aoMudarSom} area={[1139, 20]} />
            <Botao src="ui/btnJogar.webp" rotulo="Jogar" area={[547, 264, 220, 120]} onClick={aoJogar} />
            <Botao src="ui/btnCarregar.webp" rotulo="Carregar" area={[547, 413, 220, 120]} onClick={aoCarregar} />
            <Botao src="ui/btnPlacar.webp" rotulo="Placar" area={[547, 553, 220, 120]} onClick={aoVerPlacar} />
            <Botao src="ui/btnSair.webp" rotulo="Sair" area={[547, 690, 220, 120]} onClick={aoSair} />
            <Botao src="ui/btnCreditos.webp" rotulo="Créditos" area={[15, 884, 199, 62]} onClick={aoVerCreditos} />
        </Painel>
    );
}

const PERSONAGENS = [
    { id: "masculino", nome: "Geraldo", retrato: "geraldo", area: [303, 304, 263, 372] },
    { id: "feminino", nome: "Joaquina", retrato: "joaquina", area: [695, 304, 296, 372] },
];

export function EscolhaPersonagem({ aoEscolher, aoVoltar }) {
    const [destaque, setDestaque] = useState(null);
    return (
        <Painel area={[0, 0, 1314, 1015]} fundo="ui/fundoEscolha.webp" className={style.ceu}>
            <Texto area={[190, 130, 900, 70]} tamanho={46} cor={CORAL}>Escolha o seu personagem!</Texto>
            {PERSONAGENS.map(({ id, nome, retrato, area }) => (
                <button
                    key={id}
                    type="button"
                    className={style.personagem}
                    style={{ left: area[0], top: area[1], width: area[2] }}
                    onClick={() => aoEscolher(id)}
                    onPointerEnter={() => setDestaque(id)}
                    onPointerLeave={() => setDestaque(null)}
                    onFocus={() => setDestaque(id)}
                    onBlur={() => setDestaque(null)}
                >
                    <img src={url(`ui/${retrato}${destaque === id ? 2 : 1}.webp`)} alt="" height={area[3]} draggable={false} />
                    {nome}
                </button>
            ))}
            <Botao src="ui/btnVoltar.webp" rotulo="Voltar" area={[557, 840, 200, 81]} onClick={aoVoltar} />
        </Painel>
    );
}

export function EscolhaFase({ wins, aoEscolher, aoVoltar, aoSalvar }) {
    return (
        <Painel area={[0, 0, 1314, 1015]} fundo="ui/fundoEscolha.webp" className={style.ceu}>
            {wins > 0 && <Botao src="ui/btnSalvar.webp" rotulo="Salvar" area={[536, 91, 220, 120]} onClick={aoSalvar} />}
            {[1, 2, 3].map((fase, i) => {
                const liberada = fase <= wins + 1;
                return (
                    <button
                        key={fase}
                        type="button"
                        className={style.fase}
                        style={{ left: 242 + i * 273, top: 331 }}
                        disabled={!liberada}
                        onClick={() => aoEscolher(fase)}
                        aria-label={liberada ? `Fase ${fase}` : `Fase ${fase}, bloqueada`}
                    >
                        <img src={url(liberada ? `mapas/mini${fase}.webp` : "ui/imgInter.webp")} alt="" draggable={false} />
                    </button>
                );
            })}
            <Botao src="ui/btnVoltar.webp" rotulo="Voltar" area={[546, 698, 200, 81]} onClick={aoVoltar} />
        </Painel>
    );
}

const AJUDA = [
    "Você deve pegar todas as vitaminas para passar de fase!",
    "Responda corretamente as perguntas e ganhe pontos e tempo!",
    "Os cristais te dão bônus incríveis, pegue-os e ganhe mais pontos!",
    "Cuidado com seu tempo, não deixe ele acabar, você não vai querer perder tudo!",
];

export function Ajuda({ aoFechar }) {
    const [pagina, setPagina] = useState(0);
    return (
        <Painel area={[273, 170, 761, 548]} fundo="ui/painelAjuda.webp" role="dialog" aria-label="Como jogar">
            <Figura src={`ui/ajuda${pagina + 1}.webp`} area={[100, 52, 570, 284]} />
            <Texto area={[90, 340, 590, 76]} tamanho={20}>{AJUDA[pagina]}</Texto>
            {pagina > 0 && (
                <Botao src="ui/btnVoltar.webp" rotulo="Anterior" area={[220, 422, 125, 59]} onClick={() => setPagina(pagina - 1)} />
            )}
            <Botao
                src="ui/btnAvancar.webp" rotulo={pagina < 3 ? "Próxima" : "Começar"} area={[404, 422, 126, 59]}
                onClick={() => (pagina < 3 ? setPagina(pagina + 1) : aoFechar())}
            />
            <button type="button" className={style.fechar} onClick={aoFechar} aria-label="Pular ajuda">X</button>
        </Painel>
    );
}

export function Pausa({ total, som, aoMudarSom, aoContinuar, aoInicio, aoReiniciar, aoSalvar, aoSair }) {
    return (
        <div className={style.veu}>
            <Painel area={[277, 91, 760, 665]} fundo="ui/pedraPause.webp" role="dialog" aria-label="Jogo pausado">
                <Botao src="ui/btnContinuar.webp" rotulo="Continuar" area={[132, 102, 220, 120]} onClick={aoContinuar} />
                <Botao src="ui/btnInicio.webp" rotulo="Início" area={[442, 102, 220, 120]} onClick={aoInicio} />
                <Botao src="ui/btnReiniciar.webp" rotulo="Reiniciar" area={[132, 269, 220, 120]} onClick={aoReiniciar} />
                <Botao src="ui/btnSalvar.webp" rotulo="Salvar" area={[442, 269, 220, 120]} onClick={aoSalvar} />
                <Botao src="ui/btnSair.webp" rotulo="Sair" area={[287, 423, 220, 120]} onClick={aoSair} />
                <BotoesDeSom som={som} aoMudar={aoMudarSom} area={[58, 536]} />
            </Painel>
            <Painel area={[234, 757, 846, 196]} fundo="ui/painelPontos.webp">
                <Figura src="ui/pedraTempo.webp" area={[314, 53, 231, 85]} />
                <Texto area={[330, 73, 201, 42]} tamanho={26}>{total}</Texto>
            </Painel>
        </div>
    );
}

export function SemTempo({ aoReiniciar, aoSair }) {
    const [desistindo, setDesistindo] = useState(false);
    return (
        <div className={style.veu}>
            <Painel area={[327, 307, 629, 320]} fundo="ui/pedraTempo.webp" role="alertdialog" aria-label="Tempo esgotado">
                <Texto area={[60, 28, 509, 44]} tamanho={32} className={style.piscar}>Tempo Esgotado</Texto>
                <Texto area={[70, 78, 489, 56]} tamanho={19}>
                    {desistindo ? "Ao desistir, você volta para a escolha de fases. Deseja mesmo sair?" : "Deseja continuar jogando?"}
                </Texto>
                <Botao
                    src="ui/btnSim.webp" rotulo="Sim" area={[84, 150, 206, 113]}
                    onClick={desistindo ? aoSair : aoReiniciar}
                />
                <Botao
                    src="ui/btnNao.webp" rotulo="Não" area={[352, 150, 206, 113]}
                    onClick={() => setDesistindo(!desistindo)}
                />
            </Painel>
        </div>
    );
}

export function Creditos({ aoFechar }) {
    return (
        <button type="button" className={style.creditos} onClick={aoFechar} aria-label="Fechar créditos">
            <img src={url("ui/creditos.webp")} alt="Créditos do jogo" onAnimationEnd={aoFechar} />
        </button>
    );
}

export function Placar({ aoVoltar }) {
    const [placar] = useState(lerPlacar);
    return (
        <Painel area={[0, 0, 1314, 1015]} fundo="ui/fundoEscolha.webp" className={style.ceu}>
            <Painel area={[262, 130, 760, 660]} fundo="ui/painelAjuda.webp">
                <Texto area={[90, 60, 580, 60]} tamanho={40}>Placar</Texto>
                {placar.length === 0
                    ? <Texto area={[90, 230, 580, 100]} tamanho={24}>Parece que não existe nenhum Score salvo :(</Texto>
                    : (
                        <ol className={style.placar}>
                            {placar.map(({ nome, score }) => <li key={nome}><span>{nome}</span><span>{score}</span></li>)}
                        </ol>
                    )}
            </Painel>
            <Botao src="ui/btnVoltar.webp" rotulo="Voltar" area={[542, 810, 200, 81]} onClick={aoVoltar} />
        </Painel>
    );
}

export function InserirNome({ total, aoTerminar }) {
    const [nome, setNome] = useState("");
    const [erro, setErro] = useState("");

    const enviar = (e) => {
        e.preventDefault();
        const apelido = nome.trim();
        if (!apelido) return setErro("Opa, parece que você não escreveu seu apelido");
        if (lerPlacar().some((p) => p.nome === apelido)) return setErro("Já existe este apelido, escreva outro");
        gravarPlacar(apelido, total);
        aoTerminar();
    };

    return (
        <Painel area={[0, 0, 1314, 1015]} fundo="ui/fundoEscolha.webp" className={style.ceu}>
            <Painel area={[262, 200, 760, 548]} fundo="ui/painelAjuda.webp">
                <Texto area={[90, 60, 580, 100]} tamanho={34}>Parabéns, você zerou o jogo!</Texto>
                <Texto area={[90, 170, 580, 50]} tamanho={26}>Seus pontos: {total}</Texto>
                <form className={style.formulario} onSubmit={enviar}>
                    <input value={nome} onChange={(e) => setNome(e.target.value)} maxLength={10} placeholder="Seu apelido" aria-label="Seu apelido" autoFocus />
                    <Botao type="submit" src="ui/btnSalvar.webp" rotulo="Salvar pontuação" area={[180, 80, 220, 120]} />
                </form>
                {erro && <Texto area={[90, 300, 580, 30]} tamanho={18} cor="#5c0f0f" role="alert">{erro}</Texto>}
            </Painel>
        </Painel>
    );
}
