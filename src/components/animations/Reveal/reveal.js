/** Faz o elemento surgir subindo de leve, uma única vez, quando a rolagem chega nele */
export const reveal = (delay = 0) => ({
    initial: { opacity: 0, y: 48 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px -80px 0px" },
    transition: { duration: 0.6, ease: "easeOut", delay },
})
