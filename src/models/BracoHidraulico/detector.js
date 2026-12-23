import { HandLandmarker } from "@mediapipe/tasks-vision";
import carregador from "@mediapipe/tasks-vision/vision_wasm_internal.js?url";
import binario from "@mediapipe/tasks-vision/vision_wasm_internal.wasm?url";

// A versão do pacote está fixa em 0.10.35: a partir da 1.0 ele envia estatísticas de uso ao Google
const MODELO = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export async function criarDetector() {
    const criar = (delegate) => HandLandmarker.createFromOptions(
        { wasmLoaderPath: carregador, wasmBinaryPath: binario },
        { baseOptions: { modelAssetPath: MODELO, delegate }, runningMode: "VIDEO", numHands: 1 },
    );
    try {
        return await criar("GPU");
    } catch {
        return criar("CPU");
    }
}
