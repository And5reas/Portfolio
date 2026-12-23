const arquivos = import.meta.glob("./assets/**/*.{webp,gif,mp3}", { eager: true, query: "?url", import: "default" });

/** Endereço final de um arquivo da pasta assets, ex.: url("ui/menu.webp") */
export const url = (caminho) => arquivos[`./assets/${caminho}`];

const guardadas = new Map();

/** Baixa as imagens com antecedência para não piscarem quando aparecerem */
export function preCarregar(caminhos) {
    for (const caminho of caminhos) {
        if (guardadas.has(caminho)) continue;
        const imagem = new Image();
        imagem.src = url(caminho);
        guardadas.set(caminho, imagem);
    }
}

export const quadrosDoPersonagem = (personagem, item) => [
    ...["direita", "esquerda", "costas", "frente"].flatMap((d) => [1, 2, 3].map((n) => `${d}${n}`)),
    "pulo1",
    "pulo2",
].map((quadro) => `personagens/${personagem}${item}-${quadro}.webp`);

export const imagensDaFase = (fase) =>
    Object.keys(arquivos)
        .map((caminho) => caminho.replace("./assets/", ""))
        .filter((caminho) => caminho.startsWith(`perguntas/${fase}-`) || caminho.startsWith(`botoes/${fase}-`));
