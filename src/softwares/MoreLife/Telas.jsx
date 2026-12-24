import { useEffect, useRef, useState } from "react";
import { formatar, opcoes, separar } from "./tempo.js";
import Grafico from "./Grafico.jsx";
import style from "./MoreLife.module.css";

import logo from "./assets/logo.png";
import play from "./assets/play.png";
import pause from "./assets/pause.png";
import reset from "./assets/reset.png";
import editar from "./assets/editar.png";
import olhoAberto from "./assets/zoio_aberto.png";
import olhoFechado from "./assets/zoio_fechado.png";
import iconePrincipal from "./assets/principal.png";
import iconeAlertas from "./assets/alertas.png";
import iconeRelatorios from "./assets/relatorios.png";
import iconeConfiguracoes from "./assets/configuracoes.png";
import iconeConta from "./assets/conta.png";
import iconeSair from "./assets/sair.png";

const CONTA_DEMO = { email: "demo@morelife.com", senha: "demo" };

const MENU = [
    ["principal", "Principal", iconePrincipal],
    ["alertas", "Alertas", iconeAlertas],
    ["relatorios", "Relatórios", iconeRelatorios],
    ["configuracoes", "Configurações", iconeConfiguracoes],
];

export function Login({ aoEntrar }) {
    const [email, setEmail] = useState(CONTA_DEMO.email);
    const [senha, setSenha] = useState(CONTA_DEMO.senha);
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [erro, setErro] = useState("");

    const entrar = (e) => {
        e.preventDefault();
        if (email.trim().toLowerCase() === CONTA_DEMO.email && senha === CONTA_DEMO.senha) aoEntrar();
        else setErro("Email e/ou senha inválido(s)");
    };

    const digitar = (mudar) => (e) => {
        mudar(e.target.value);
        setErro("");
    };

    return (
        <form className={style.login} onSubmit={entrar} autoComplete="off">
            <h3>Login</h3>
            <img src={logo} alt="MoreLife, more games" />
            <label>
                <span>Email:</span>
                <input type="text" inputMode="email" value={email} aria-invalid={!!erro} onChange={digitar(setEmail)} />
            </label>
            <label>
                <span>Senha:</span>
                <input
                    type={mostrarSenha ? "text" : "password"} autoComplete="off"
                    value={senha} aria-invalid={!!erro} onChange={digitar(setSenha)}
                />
                <button
                    type="button" className={style.olho} aria-pressed={mostrarSenha} aria-label="Mostrar senha"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                >
                    <img src={mostrarSenha ? olhoAberto : olhoFechado} alt="" />
                </button>
            </label>
            <p className={style.erro} role="alert">{erro}</p>
            <button type="submit">Login</button>
            <p className={style.dica}>Conta de demonstração já preenchida: {CONTA_DEMO.email} / {CONTA_DEMO.senha}</p>
        </form>
    );
}

export function Lateral({ tela, aoNavegar }) {
    return (
        <nav className={style.lateral} aria-label="Menu do MoreLife">
            <img className={style.logo} src={logo} alt="MoreLife, more games" />
            {MENU.map(([id, nome, icone]) => (
                <button key={id} type="button" aria-current={tela === id ? "page" : undefined} onClick={() => aoNavegar(id)}>
                    <img src={icone} alt="" />{nome}
                </button>
            ))}
            {/* No programa original este botão ainda não tem função */}
            <button type="button" disabled><img src={iconeConta} alt="" />Conta</button>
            <button type="button" onClick={() => aoNavegar("login")}><img src={iconeSair} alt="" />Sair</button>
        </nav>
    );
}

export function Principal({ lendo, bpm, estado, aoAlternar }) {
    return (
        <div className={style.principal}>
            <span>Deseja iniciar o MoreLife?</span>
            <button type="button" aria-pressed={lendo} onClick={aoAlternar}>{lendo ? "Parar" : "Começar"}</button>
            <span>Batimentos por minuto:</span>
            <strong className={style.bpm}>{bpm ?? "--"}</strong>
            <p className={style.estado} role="status">{estado}</p>
        </div>
    );
}

export function Alertas({ temporizadores, aoAlternar, aoResetar, aoEditar }) {
    const [editando, setEditando] = useState(null);

    return (
        <div className={style.alertas}>
            {temporizadores.map((t, indice) => (
                <section key={indice} className={style.temporizador} aria-label={t.nome}>
                    <header>
                        <span>{t.nome}</span>
                        <button type="button" aria-label={`Editar ${t.nome}`} onClick={() => setEditando(indice)}>
                            <img src={editar} alt="" />
                        </button>
                    </header>
                    <div className={style.relogio} style={{ "--angulo": `${t.total ? (360 * t.restante) / t.total : 360}deg` }}>
                        <span>{formatar(t.restante)}</span>
                    </div>
                    <div className={style.controles}>
                        <button
                            type="button" disabled={!t.total} onClick={() => aoAlternar(indice)}
                            aria-label={`${t.fim ? "Pausar" : "Iniciar"} ${t.nome}`}
                        >
                            <img src={t.fim ? pause : play} alt="" />
                        </button>
                        <button type="button" aria-label={`Reiniciar ${t.nome}`} onClick={() => aoResetar(indice)}>
                            <img src={reset} alt="" />
                        </button>
                    </div>
                </section>
            ))}
            {editando !== null && (
                <EditarTemporizador
                    temporizador={temporizadores[editando]}
                    aoFechar={() => setEditando(null)}
                    aoModificar={(nome, total) => {
                        aoEditar(editando, nome, total);
                        setEditando(null);
                    }}
                />
            )}
        </div>
    );
}

function EditarTemporizador({ temporizador, aoFechar, aoModificar }) {
    const dialogo = useRef(null);
    const [horas, minutos, segundos] = separar(temporizador.total);

    useEffect(() => {
        dialogo.current.showModal();
    }, []);

    const modificar = (e) => {
        e.preventDefault();
        const dados = new FormData(e.target);
        const total = Number(dados.get("horas")) * 3600 + Number(dados.get("minutos")) * 60 + Number(dados.get("segundos"));
        aoModificar(dados.get("nome").trim() || "------------", total);
    };

    return (
        <dialog ref={dialogo} className={style.popup} onClose={aoFechar} aria-label="Editar temporizador">
            <form onSubmit={modificar}>
                <h3>Editar temporizador</h3>
                <label className={style.nome}>Nome: <input name="nome" maxLength={24} defaultValue={temporizador.nome} /></label>
                {[["Horas", "horas", 25, horas], ["Minutos", "minutos", 60, minutos], ["Segundos", "segundos", 60, segundos]].map(
                    ([rotulo, nome, quantidade, valor]) => (
                        <label key={nome}>
                            {rotulo}
                            <select name={nome} defaultValue={valor}>
                                {opcoes(quantidade).map((n) => <option key={n}>{n}</option>)}
                            </select>
                        </label>
                    )
                )}
                <button type="submit">Modificar</button>
                <button type="button" onClick={aoFechar}>Cancelar</button>
            </form>
        </dialog>
    );
}

export function Relatorios({ leituras }) {
    const [relatorio, setRelatorio] = useState(null);

    return (
        <div className={style.relatorios}>
            <div>
                <span>Clique para gerar um relatório:</span>
                <button type="button" onClick={() => setRelatorio(leituras)}>Gráfico</button>
            </div>
            {relatorio && (relatorio.length > 1
                ? <Grafico leituras={relatorio} />
                : <p role="alert">Não há valores encontrados para gerar relatórios. Comece uma leitura na tela Principal.</p>)}
        </div>
    );
}

export function Configuracoes({ tema, aoMudarTema }) {
    return (
        <label className={style.configuracoes}>
            Temas
            <select value={tema} onChange={(e) => aoMudarTema(e.target.value)}>
                {["Dark", "Dark Blue", "White"].map((nome) => <option key={nome}>{nome}</option>)}
            </select>
        </label>
    );
}
