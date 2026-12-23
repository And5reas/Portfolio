import { CanvasTexture, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from "three";

export const ESPESSURA = 0.06;

function textura(largura, altura, desenhar) {
    const canvas = document.createElement("canvas");
    canvas.width = largura;
    canvas.height = altura;
    desenhar(canvas.getContext("2d"), largura, altura);
    const resultado = new CanvasTexture(canvas);
    resultado.wrapS = resultado.wrapT = RepeatWrapping;
    resultado.colorSpace = SRGBColorSpace;
    resultado.anisotropy = 4;
    return resultado;
}

// Fibras do papel e, no papelão, as ondulações que aparecem de leve na capa
const superficie = (cor, ondas) => textura(512, 512, (ctx, l, a) => {
    ctx.fillStyle = cor;
    ctx.fillRect(0, 0, l, a);
    for (let i = 0; i < 5000; i++) {
        ctx.fillStyle = `rgba(${Math.random() < 0.5 ? "255,235,180" : "60,35,5"},${Math.random() * 0.09})`;
        ctx.fillRect(Math.random() * l, Math.random() * a, 1 + Math.random() * 14, 1);
    }
    if (!ondas) return;
    for (let y = 0; y < a; y += 32) {
        ctx.fillStyle = "rgba(60,35,5,0.08)";
        ctx.fillRect(0, y, l, 12);
    }
});

// Corte do papelão: duas capas com a onda no meio
const corteOndulado = () => textura(64, 64, (ctx, l, a) => {
    ctx.fillStyle = "#4a3413";
    ctx.fillRect(0, 0, l, a);
    ctx.strokeStyle = "#c7a25a";
    ctx.lineWidth = 9;
    ctx.beginPath();
    for (let x = -4; x <= l + 4; x += 2) ctx.lineTo(x, a / 2 + Math.sin((x / l) * Math.PI * 2) * 19);
    ctx.stroke();
    ctx.fillStyle = "#c7a25a";
    ctx.fillRect(0, 0, l, 9);
    ctx.fillRect(0, a - 9, l, 9);
});

export function criarMateriais() {
    const corte = corteOndulado();
    corte.repeat.set(9, 1 / ESPESSURA);
    const fosco = (opcoes) => new MeshStandardMaterial({ roughness: 0.85, ...opcoes });

    return {
        papelao: fosco({ map: superficie("#b98f45", true) }),
        corte: fosco({ map: corte }),
        disco: fosco({ color: "#4b3a22" }),
        mdf: fosco({ map: superficie("#a9733f", false) }),
        mdfQueimado: fosco({ color: "#3d2413" }),
        bambu: fosco({ color: "#dcb56a", roughness: 0.6 }),
        plastico: new MeshStandardMaterial({
            color: "#e6f2f7", transparent: true, opacity: 0.38, roughness: 0.15, depthWrite: false,
        }),
        agua: new MeshStandardMaterial({ color: "#4aa8e0", transparent: true, opacity: 0.75, roughness: 0.2 }),
        embolo: fosco({ color: "#f1f1ee", roughness: 0.5 }),
        borracha: fosco({ color: "#1c1c1c" }),
        mangueira: new MeshStandardMaterial({ color: "#9fd2ec", transparent: true, opacity: 0.8, roughness: 0.25 }),
        metal: new MeshStandardMaterial({ color: "#b9bec4", metalness: 0.9, roughness: 0.35 }),
        amarelo: fosco({ color: "#e0b21c", roughness: 0.5 }),
        marca: fosco({ color: "#1a1a1a" }),
    };
}
