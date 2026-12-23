import { Botao, Figura, Painel, Texto } from "./pecas.jsx";
import style from "./MazeCave.module.css";

const VERDE = "#adff2f";
const VERMELHO = "#cd5c5c";

const relogio = (segundos) => `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
const comSinal = (n) => (n > 0 ? ` +${n}` : n < 0 ? ` ${n}` : "");
const corDoAviso = (n) => (n > 0 ? VERDE : n < 0 ? VERMELHO : undefined);

function Informacoes({ partida }) {
    const { config, tempo, avisoTempo, score, avisoScore, contVitaminas, contCristais } = partida;
    return (
        <Painel area={[55, 15, 1184, 85]}>
            <Figura src="ui/relogio.webp" area={[0, 11, 79, 62]} />
            <Texto area={[85, 20, 230, 45]} tamanho={32} cor={corDoAviso(avisoTempo)} className={style.esquerda}>
                {relogio(tempo)}{comSinal(avisoTempo)}
            </Texto>
            <Texto area={[340, 27, 72, 32]} tamanho={21}>{contVitaminas}/7</Texto>
            <Figura src={`itens/${config.vitamina}.gif`} area={[412, 18, 50, 45]} alt="vitaminas" />
            <Figura src="ui/pedraTempo.webp" area={[465, 3, 231, 85]} />
            <Texto area={[475, 23, 211, 42]} tamanho={26} cor={corDoAviso(avisoScore)}>
                {score}{comSinal(avisoScore)}
            </Texto>
            <Figura src="itens/cristal_animado.gif" area={[702, 18, 36, 51]} alt="cristais" />
            <Texto area={[738, 27, 50, 32]} tamanho={21} className={style.esquerda}>x{contCristais}</Texto>
        </Painel>
    );
}

function Pergunta({ partida }) {
    const { pergunta, fase, perguntaPronta, painelY } = partida;
    // A ordem na tela não entrega qual é a resposta certa para quem navega por teclado
    const opcoes = pergunta.opcoes?.toSorted((a, b) => a.area[1] - b.area[1] || a.area[0] - b.area[0]);

    return (
        <Painel area={[10, painelY, 1260, 200]} fundo={`perguntas/${pergunta.id}.webp`}>
            {perguntaPronta && opcoes?.map((opcao, i) => (
                <Botao
                    key={opcao.img}
                    // Na 2-3a os botões são áreas transparentes sobre os bichinhos do desenho
                    src={pergunta.id === "2-3a" ? undefined : `botoes/${fase}-${pergunta.id.slice(2)}_${opcao.img}.webp`}
                    rotulo={`Opção ${i + 1}`}
                    area={opcao.area}
                    onClick={() => partida.escolher(opcao)}
                />
            ))}
            {perguntaPronta && pergunta.campos?.map(({ area: [left, top, width, height], max }, i) => (
                <input
                    key={i}
                    className={style.resposta}
                    style={{ left, top, width, height }}
                    value={pergunta.respostas[i]}
                    onChange={(e) => partida.responder(i, e.target.value)}
                    disabled={pergunta.certos[i]}
                    maxLength={max}
                    inputMode={pergunta.id === "2-3b" ? "text" : "numeric"}
                    placeholder="Clique aqui"
                    aria-label={`Resposta ${i + 1}`}
                    autoComplete="off"
                    autoFocus={i === 0}
                />
            ))}
            {pergunta.dica && <Texto area={[420, 22, 420, 48]} tamanho={14} cor="#ffcf9e">{pergunta.dica}</Texto>}
            <div className={style.tempoPergunta}>
                <div style={{ width: `${partida.tempoPergunta * 100}%` }} />
            </div>
        </Painel>
    );
}

export default function TelaJogo({ partida, personagem }) {
    const { fase, config, modo } = partida;
    const [larguraVit, alturaVit] = config.tamanhoVitamina;
    const vencendo = modo === "vencendo" || modo === "fim";

    return (
        <>
            <Painel area={[0, 0, 1284, 961]} style={{ inset: 0, backgroundColor: config.fundo }} />
            <Figura src={`mapas/mapa${fase}.webp`} area={[0, 0, 1284, 961]} />
            <Figura src={`mapas/base${fase}.webp`} area={[-2, 757, 1350, 250]} />
            {config.vitaminas.map(([x, y], i) => partida.vitaminas[i] && (
                <Figura key={i} src={`itens/${config.vitamina}.gif`} area={[x, y, larguraVit, alturaVit]} />
            ))}
            {config.cristais.map(([x, y], i) => partida.cristais[i] && (
                <Figura key={i} src="itens/cristal_animado.gif" area={[x, y, 22, 26]} />
            ))}
            {!vencendo && <Figura src={`itens/${config.premio}.gif`} area={[...config.vitoria, 36, 43]} />}
            <Figura
                src={`personagens/${personagem}${partida.item}-${partida.quadro}.webp`}
                area={[partida.x - 11, partida.y - 33, 31, 43]}
                data-jogador
            />
            {/* O cenário fica por cima: alguns cristais estão escondidos nele */}
            {config.cenario.map(([x, y]) => (
                <Figura key={`${x},${y}`} src={`cenario/fase${fase}.webp`} area={[x, y, ...config.tamanhoCenario]} />
            ))}
            <Figura src="cenario/cerca.webp" area={partida.cerca} />
            <Informacoes partida={partida} />
            {partida.painel > 0 && <Pergunta partida={partida} />}
        </>
    );
}
