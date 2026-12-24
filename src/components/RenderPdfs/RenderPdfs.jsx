import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import style from "./RenderPdfs.module.css"

/** Mostra um arquivo do projeto (PDF ou imagem) em uma janela sobre a página */
function RenderPdfs({ asset, onClose }) {

    const dialog = useRef(null)

    useEffect(() => {
        const element = dialog.current
        element.showModal()
        return () => element.close()
    }, [])

    return createPortal(
        <dialog
            ref={dialog}
            className={style.container}
            aria-label="Arquivo do projeto"
            onCancel={onClose}
            onClick={e => e.target === e.currentTarget && onClose()}
        >
            <div className={style.header}>
                <a href={asset.file} target="_blank" rel="noreferrer">Abrir em outra aba</a>
                <button type="button" onClick={onClose} aria-label="Fechar">✕</button>
            </div>
            <iframe
                className={style.pdf}
                src={asset.file}
                title="Arquivo do projeto"
                style={{height: asset.heigth, width: asset.width}}
            />
        </dialog>,
        document.body
    )
};

export default RenderPdfs;
