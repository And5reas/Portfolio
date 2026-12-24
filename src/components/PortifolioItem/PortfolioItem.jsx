import { useEffect, useId, useRef, useState } from "react";
import { motion, useDragControls } from "framer-motion";
import { reveal } from "../animations/Reveal/reveal.js";
import style from "./PortfolioItem.module.css";
import RenderPdfs from "../RenderPdfs/RenderPdfs.jsx";
import OpenFullscreen from "../OpenFullscreen/OpenFullscreen.jsx";

/** Descrição do projeto, recolhida quando passa da altura do card */
function Description({ children, full }) {

    const [open, setOpen] = useState(false)
    const [overflows, setOverflows] = useState(false)
    const text = useRef(null)
    const id = useId()

    useEffect(() => {
        const observer = new ResizeObserver(([{ target }]) => {
            if (!target.dataset.open) setOverflows(target.scrollHeight > target.clientHeight + 4)
        })
        observer.observe(text.current)
        return () => observer.disconnect()
    }, [])

    const className = [style.description, !full && !open && style.closed, !full && !open && overflows && style.faded]

    return (
        <>
            <div ref={text} id={id} data-open={open || undefined} className={className.filter(Boolean).join(" ")}>{children}</div>
            {!full && overflows && (
                <button type="button" className={style.more} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
                    {open ? "Ler menos" : "Ler mais"}
                </button>
            )}
        </>
    )
}

function Project({ project, constraint, delay }) {

    const [openAsset, setOpenAsset] = useState(null)
    const controls = useDragControls()

    // Links da descrição marcados com data-asset abrem um arquivo do projeto
    const showAsset = e => {
        const id = e.target.closest("[data-asset]")?.dataset.asset.split("/")[1]
        if (id) setOpenAsset(project.assets.find(asset => asset.id === id))
    }

    return (
        <motion.article
            {...reveal(delay)}
            drag
            dragMomentum={false}
            dragListener={false}
            dragControls={controls}
            dragConstraints={constraint}
            whileDrag={{ zIndex: 10 }}
            className={project.featured ? `${style.card} ${style.featured}` : style.card}
        >
            <div className={style.header} title="Arraste para mover" onPointerDown={e => controls.start(e)}>
                <div className={style.circle} style={{backgroundColor: "#50FA7B"}} />
                <div className={style.circle} style={{backgroundColor: "#F1FA8C"}} />
                <div className={style.circle} style={{backgroundColor: "#FF5555"}} />
            </div>
            <a className={style.image} href={project.link} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true">
                <img src={project.image} alt="" loading="lazy" draggable={false} style={{objectFit: project.imageFit}} />
            </a>
            <div className={style.content} onClick={showAsset}>
                <h3 className={style.title}>
                    <a href={project.link} target="_blank" rel="noreferrer">
                        {project.title}<img src={project.linkImage} alt="" />
                    </a>
                </h3>
                {project.tags && (
                    <ul className={style.tags} aria-label="Tecnologias">
                        {project.tags.map(tag => <li key={tag}>{tag}</li>)}
                    </ul>
                )}
                <Description full={project.featured}>{project.description}</Description>
                {project.interactive && <OpenFullscreen {...project.interactive} title={project.title} />}
            </div>
            {openAsset && <RenderPdfs asset={openAsset} onClose={() => setOpenAsset(null)} />}
        </motion.article>
    )
}

function PortfolioItem({constraint, items=[]}) {
    return items.map((project, index) => (
        <Project key={project.id} project={project} constraint={constraint} delay={project.featured ? 0 : ((index + 2) % 3) * 0.1} />
    ))
};

export default PortfolioItem;
