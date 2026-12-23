import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import style from "./PortfolioItem.module.css";
import RenderPdfs from "../RenderPdfs/RenderPdfs.jsx";
import OpenFullscreen from "../OpenFullscreen/OpenFullscreen.jsx";

function PortfolioItem({constraint, items=[]}) {

    const [moveContainer, setMoveContainer] = useState(false)
    const [projects, setProjects] = useState(items)
    // Duração da flutuação de cada card (5 a 24s), sorteada uma única vez
    const [durations] = useState(() => items.map(() => 5 + Math.floor(Math.random() * 20)))

    useEffect(() => {
        const labels = document.getElementsByClassName("label")
        const close  = document.getElementsByClassName("close")
        
        const updateHidden = e => {
            let [projectId, assetId] = e.target.getAttribute("data").split("/")
            const updatedProjects = projects.map(project => {
                if (project.id == projectId){
                    const updatedAssets = project.assets.map(asset => {
                        if (asset.id == assetId) {
                            return {
                                ...asset,
                                hidden: asset.hidden === "none" ? "" : "none",
                            }
                        }
                        return asset;
                    })
                    return {
                        ...project,
                        assets: updatedAssets
                    }
                }
                return project
            })
            setProjects(updatedProjects)
        }

        for (let i = 0 ; i < close.length ; i++){
            close[i].addEventListener("click", updateHidden)
        }

        for (let i = 0 ; i < labels.length ; i++){
            labels[i].addEventListener("click", updateHidden)
        }

        return () => {
            for (let i = 0 ; i < labels.length ; i++){
                labels[i].removeEventListener("click", updateHidden)
            }
            for (let i = 0 ; i < close.length ; i++){
                close[i].removeEventListener("click", updateHidden)
            }
        }
    }, [projects])

    const itemList = projects.map((project, index) => {

        return (
            <motion.div
                drag={moveContainer}
                dragConstraints={constraint}
                key={project.id}
                className={style.container}
            >
                <motion.div 
                    className={style.move}
                    animate={{
                        y: [0, 10, 0]
                    }}
                    transition={{
                        repeat: Infinity, duration: durations[index], type: "tween"
                    }}
                >
                    <div className={style.bright}>
                        <motion.div 
                            onHoverStart={() => setMoveContainer(true)} 
                            onHoverEnd={() => setMoveContainer(false)} 
                            whileTap={{ cursor: "grabbing" }} 
                            whileHover={{backgroundColor: "#3b4496"}}
                            className={style.header} 
                        >
                            <div className={style.circle} style={{backgroundColor: "#50FA7B"}} />
                            <div className={style.circle} style={{backgroundColor: "#F1FA8C"}} />
                            <div className={style.circle} style={{backgroundColor: "#FF5555"}} />
                        </motion.div>
                        
                        <div className={style.cropImage}>
                            <a className={style.link} href={project.link} target="_blanck" >
                                <img src={project.image} alt="Portfolio image" />
                                <div className={style.overlay} />
                            </a>
                        </div>
                        <div className={style.titleDiv}>
                            <h1 className={style.title}>{project.title}</h1>
                            <img className={style.linkImage} src={project.linkImage} alt="IconLink" />
                        </div>
                        {project.interactive && <OpenFullscreen {...project.interactive} title={project.title} />}
                        <span className={style.description}>{project.description}</span>
                    </div>
                </motion.div>
                <RenderPdfs 
                    assets={project.assets}
                    constraint={constraint} 
                />
            </motion.div>
        )})

    return (itemList.length > 0 ? itemList : null);
};

export default PortfolioItem;