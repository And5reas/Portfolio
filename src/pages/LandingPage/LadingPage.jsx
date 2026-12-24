import { useRef } from "react";
import { motion } from "framer-motion";
import PortfolioItem from "../../components/PortifolioItem/PortfolioItem.jsx";
import DevicesAnimated from "../../components/animations/LandingPageAnimation/Devices.jsx";
import { reveal } from "../../components/animations/Reveal/reveal.js";
import style from "./LadingPage.module.css";
import projects from "../../jsons/projects.jsx"
import tools from "../../jsons/tools.js"

import Logo           from "./../../assets/svg/logoBranco.svg"
import ProfilePicture from "./../../assets/images/profilePicture.webp"
import GithubIcon from "./../../assets/images/githubLogo.png"
import YoutubeIcon from "./../../assets/images/youtubeLogo.png"

const SOCIAL = [
    { name: "GitHub", icon: GithubIcon, link: "https://github.com/and5reas" },
    { name: "YouTube", icon: YoutubeIcon, link: "https://www.youtube.com/@andreaswilliamporcel2042" },
]

function SocialMedia() {
    return (
        <div className={style.socialMedia}>
            {SOCIAL.map(({ name, icon, link }) => (
                <a key={name} href={link} target="_blank" rel="noreferrer">
                    <img src={icon} alt="" />{name}
                </a>
            ))}
        </div>
    )
}

function LadingPage() {

    const constraint = useRef(null)

    const sectionContent1 = {
        title: "Fullstack Developer & Computer Engineer",
        subTitle: "Portfólio de um Estudante de engenharia da computação"
    }

    const sectionContent2 = {
        title: "Olá meu nome é Andreas William Porcel, prazer em te ter por aqui :D",
        description: "Sou estudante de Engenharia da Computação na Universidade Santa Cecília e entusiasta da tecnologia e do desenvolvimento de software.\n\nEste espaço é meu laboratório digital: um lugar onde compartilho projetos, experiências, aprendizados e soluções que desenvolvo ao longo da minha jornada na tecnologia.\n\nAcredito que programar vai muito além de escrever código: é transformar ideias em soluções, enfrentar desafios e explorar constantemente novas possibilidades. Gosto de aprender, experimentar e construir projetos que unam criatividade, inovação e engenharia.\n\nSeja bem-vindo ao meu universo! Explore meus projetos e conheça um pouco mais sobre o que sou capaz de construir.",
        titleTools: "Ferramentas que mais uso no meu dia a dia",
        moreTools: "Também trabalho com Angular, Express, MySQL, Tailwind CSS e C com LVGL em sistemas embarcados."
    }

    return (
        <div ref={constraint} className={style.page}>
            <header className={style.header}>
                <a href="#inicio" aria-label="Início"><img src={Logo} alt="" /></a>
                <nav aria-label="Seções do site">
                    <a href="#sobre">Sobre</a>
                    <a href="#ferramentas">Ferramentas</a>
                    <a href="#projetos">Projetos</a>
                </nav>
            </header>
            <main>
                <section id="inicio" className={style.hero}>
                    <div className={style.heroContent}>
                        <div>
                            <h1>{sectionContent1.title}</h1>
                            <p className={style.subTitle}>{sectionContent1.subTitle}</p>
                            <div className={style.actions}>
                                <a className={style.primary} href="#projetos">Ver projetos</a>
                                <SocialMedia />
                            </div>
                        </div>
                        <img className={style.profileImg} src={ProfilePicture} alt="Andreas William Porcel" />
                    </div>
                    <div className={style.desk} aria-hidden="true"><DevicesAnimated /></div>
                </section>
                <section id="sobre" className={style.about}>
                    <motion.h2 {...reveal()}>{sectionContent2.title}</motion.h2>
                    <div>
                        {sectionContent2.description.split("\n\n").map(paragraph => (
                            <motion.p key={paragraph} {...reveal()}>{paragraph}</motion.p>
                        ))}
                    </div>
                </section>
                <section id="ferramentas" className={style.tools}>
                    <motion.h2 {...reveal()}>{sectionContent2.titleTools}</motion.h2>
                    <ul>
                        {tools.map(({ name, icon, description }, index) => (
                            <motion.li key={name} {...reveal((index % 4) * 0.1)}>
                                <img src={icon} alt="" />
                                <div>
                                    <h3>{name}</h3>
                                    <p>{description}</p>
                                </div>
                            </motion.li>
                        ))}
                    </ul>
                    <motion.p className={style.moreTools} {...reveal()}>{sectionContent2.moreTools}</motion.p>
                </section>
                <section id="projetos" className={style.projects}>
                    <motion.h2 {...reveal()}>Projetos</motion.h2>
                    <div className={style.grid}>
                        <PortfolioItem items={projects} constraint={constraint}/>
                    </div>
                </section>
            </main>
            <footer className={style.footer}>
                <p>Andreas William Porcel</p>
                <SocialMedia />
            </footer>
        </div>
    );
};

export default LadingPage;
