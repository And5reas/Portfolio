import { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import style from "./OpenFullscreen.module.css";

/** Botão que abre algo interativo (jogo, modelo 3D) em tela cheia. O conteúdo só é baixado quando a pessoa clica. */
function OpenFullscreen({ content: Content, label, title }) {

    const [open, setOpen] = useState(false)
    const button = useRef(null)

    useEffect(() => {
        if (!open) return

        // O restante do site fica inativo enquanto a tela cheia está aberta
        const root = document.getElementById("root")
        const trigger = button.current
        const { overflow } = document.body.style
        root.inert = true
        // No celular, conteúdo que sobra na lateral alargaria também a tela cheia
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
            <button ref={button} type="button" className={style.open} onClick={() => setOpen(true)}>
                {label}
            </button>
            {open && createPortal(
                <div className={style.screen} role="dialog" aria-modal="true" aria-label={title}>
                    <Suspense fallback={<p className={style.loading}>Carregando {title}...</p>}>
                        <Content onClose={() => setOpen(false)} />
                    </Suspense>
                </div>,
                document.body
            )}
        </>
    )
}

export default OpenFullscreen;
