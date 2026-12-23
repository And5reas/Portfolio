// Substitui os bancos SQLite do original (SAVE.db e SCORE.db) pelo localStorage
const SAVE = "mazecave:save";
const PLACAR = "mazecave:placar";

function ler(chave) {
    try {
        return JSON.parse(localStorage.getItem(chave));
    } catch {
        return null;
    }
}

function gravar(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
        return true;
    } catch {
        return false;
    }
}

export const lerSave = () => ler(SAVE);
export const gravarSave = (progresso) => gravar(SAVE, progresso);
export const lerPlacar = () => ler(PLACAR) ?? [];
export const gravarPlacar = (nome, score) =>
    gravar(PLACAR, [...lerPlacar(), { nome, score }].sort((a, b) => b.score - a.score));
