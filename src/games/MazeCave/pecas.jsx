import { url } from "./recursos.js";
import style from "./MazeCave.module.css";

const posicao = ([left, top, width, height]) => ({ left, top, width, height });

/** Imagem posicionada em coordenadas do palco original: [x, y, largura, altura] */
export function Figura({ src, area, alt = "", ...resto }) {
    return <img src={url(src)} alt={alt} draggable={false} className={style.figura} style={posicao(area)} {...resto} />;
}

export function Painel({ area, fundo, className = "", children, ...resto }) {
    return (
        <div
            className={`${style.painel} ${className}`}
            style={{ ...posicao(area), ...(fundo && { backgroundImage: `url("${url(fundo)}")` }) }}
            {...resto}
        >
            {children}
        </div>
    );
}

export function Botao({ src, area, rotulo, ...resto }) {
    return (
        <button type="button" className={style.botao} style={posicao(area)} aria-label={rotulo} {...resto}>
            {src && <img src={url(src)} alt="" draggable={false} />}
        </button>
    );
}

export function Texto({ area, tamanho, cor, className = "", children, ...resto }) {
    return (
        <div className={`${style.texto} ${className}`} style={{ ...posicao(area), fontSize: tamanho, color: cor }} {...resto}>
            {children}
        </div>
    );
}

/** Pedra com uma pergunta de Sim ou Não, usada nas confirmações */
export function Confirmacao({ imagem, texto, aoConfirmar, aoCancelar }) {
    return (
        <div className={style.veu}>
            <Painel area={[279, 140, 757, 680]} fundo="ui/pedraPause.webp" role="alertdialog" aria-label={texto}>
                {imagem
                    ? <Figura src={imagem} area={[66, 148, 674, 152]} alt={texto} data-conter />
                    : <Texto area={[90, 148, 600, 152]} tamanho={32}>{texto}</Texto>}
                {aoConfirmar && <Botao src="ui/btnSim.webp" rotulo="Sim" area={[114, 344, 220, 120]} onClick={aoConfirmar} />}
                {aoConfirmar
                    ? <Botao src="ui/btnNao.webp" rotulo="Não" area={[435, 344, 220, 120]} onClick={aoCancelar} />
                    : <Botao src="ui/btnContinuar.webp" rotulo="Continuar" area={[268, 344, 220, 120]} onClick={aoCancelar} />}
            </Painel>
        </div>
    );
}
