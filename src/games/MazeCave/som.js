import { url } from "./recursos.js";

export class Som {
    #musica = null;
    #nome = null;
    #comMusica = true;
    #comEfeitos = true;

    tocarMusica(nome) {
        if (nome === this.#nome) return;
        this.pararMusica();
        this.#nome = nome;
        this.#musica = new Audio(url(`sons/${nome}.mp3`));
        this.#musica.loop = true;
        this.#musica.volume = 0.4;
        this.#musica.muted = !this.#comMusica;
        this.retomar();
    }

    pararMusica() {
        this.#musica?.pause();
        this.#musica = null;
        this.#nome = null;
    }

    suspender() {
        this.#musica?.pause();
    }

    // O navegador pode recusar o áudio até haver uma interação; o jogo segue sem som
    retomar() {
        this.#musica?.play().catch(() => {});
    }

    tocarEfeito(nome) {
        if (!this.#comEfeitos) return;
        const efeito = new Audio(url(`sons/${nome}.mp3`));
        efeito.volume = 0.6;
        efeito.play().catch(() => {});
    }

    configurar({ musica, efeitos }) {
        this.#comMusica = musica;
        this.#comEfeitos = efeitos;
        if (this.#musica) this.#musica.muted = !musica;
    }
}
