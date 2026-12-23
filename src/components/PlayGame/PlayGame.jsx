import { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import style from "./PlayGame.module.css";

/** Botão que abre um jogo em tela cheia. O jogo só é baixado quando a pessoa clica. */
function PlayGame({ game: Game, title }) {

    const [open, setOpen] = useState(false)
    const button = useRef(null)

    useEffect(() => {
        if (!open) return

        // O restante do site fica inativo enquanto o jogo está aberto
        const root = document.getElementById("root")
        const trigger = button.current
        const { overflow } = document.body.style
        root.inert = true
        // No celular, conteúdo que sobra na lateral alargaria também a tela do jogo
        root.style.overflowX = "clip"
        document.body.style.overflow = "hidden"

        return () => {
            root.inert = false
            root.style.overflowX = ""
            document.body.style.overflow = overflow
            trigger?.focus({ preventScroll: true })
        }
    }, [open])

    return (
        <>
            <button ref={button} type="button" className={style.play} onClick={() => setOpen(true)}>
                ▶ Jogar no navegador
            </button>
            {open && createPortal(
                <div className={style.screen} role="dialog" aria-modal="true" aria-label={title}>
                    <Suspense fallback={<p className={style.loading}>Carregando {title}...</p>}>
                        <Game onClose={() => setOpen(false)} />
                    </Suspense>
                </div>,
                document.body
            )}
        </>
    )
}

export default PlayGame;
