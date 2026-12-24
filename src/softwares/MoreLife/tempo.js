const doisDigitos = (n) => String(n).padStart(2, "0");

export const separar = (segundos) => [Math.floor(segundos / 3600), Math.floor(segundos / 60) % 60, segundos % 60].map(doisDigitos);

export const formatar = (segundos) => separar(segundos).join(":");

export const opcoes = (quantidade) => Array.from({ length: quantidade }, (_, n) => doisDigitos(n));
