import { categorias } from "./categorias.js";
import {
    initDraw,
    limpiarCanvasTotal,
    dibujarBase,
    dibujarPaloVertical,
    dibujarAhorcado,
    animacionVictoria,
    animacionDerrota,
    resetBodyCanvas
} from "./draw.js";

// =======================
// ESTADO
// =======================
let palabra = "";
let palabraNorm = "";
let display = [];
let letrasUsadas = new Set();
let vidas = 7;
let errores = 0;
let nivel = 1;
let record = 0;
let bloqueado = false;

// Historial
let historialPalabras = [];
let historialCategorias = [];
const MAX_HISTORIAL = 500;

// =======================
// DOM
// =======================
const canvasBase = document.getElementById("hangman-base");
const ctxBase = canvasBase.getContext("2d");
const canvasBody = document.getElementById("hangman-body");
const ctxBody = canvasBody.getContext("2d");

initDraw(ctxBase, ctxBody);

const palabraDOM = document.getElementById("palabra");
const keyboardDOM = document.getElementById("keyboard");
const categoriaDisplay = document.getElementById("categoria-display");
const modeSelect = document.getElementById("mode-select");
const categorySelect = document.getElementById("category-select");
const botonNext = document.getElementById("boton-next");

const vidasDOM = document.getElementById("vidas");
const nivelDOM = document.getElementById("nivel");
const recordDOM = document.getElementById("record");

// =======================
// HELPERS
// =======================
function normalizar(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
}

function renderDisplay() {
    palabraDOM.innerHTML = display
        .map(ch =>
            ch === " "
                ? `<span class="space">&nbsp;</span>`
                : `<span class="slot">${ch.toUpperCase()}</span>`
        )
        .join("");
}

function actualizarHUD() {
    vidasDOM.textContent = `❤️ Vidas: ${vidas}`;
    nivelDOM.textContent = `🚀 Nivel: ${nivel}`;
    recordDOM.textContent = `👑 Palabras: ${record}`;
}

function setBloqueo(on) {
    bloqueado = on;
    [...keyboardDOM.querySelectorAll("button.key")].forEach(b => {
        b.disabled = on || b.classList.contains("used");
    });
}

function formatearCategoria(raw) {
    if (!raw) return "";

    // 1) Pasamos guiones bajos a espacios
    let texto = raw.replace(/_/g, " ");

    // 2) Ponemos todo en minúsculas
    texto = texto.toLowerCase();

    // 3) Capitalizamos la primera letra de cada palabra
    texto = texto.replace(/\b\w/g, c => c.toUpperCase());

    return texto;
}

// =======================
// CARGAR OPCIONES DE CATEGORÍAS
// =======================
function cargarCategoriasEnSelect() {
    categorySelect.innerHTML = "";

    Object.keys(categorias).forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat.toUpperCase();
        categorySelect.appendChild(opt);
    });
}

// =======================
// INICIO DE RONDA
// =======================
function iniciarJuego() {
    limpiarCanvasTotal();

    letrasUsadas.clear();
    vidas = 7;
    errores = 0;
    bloqueado = false;
    botonNext.style.display = "none";

    palabraDOM.style.color = "#050101";

    actualizarCatVisibility();
    generarTeclado();
    seleccionarPalabra();

    dibujarBase();
    dibujarPaloVertical();
    actualizarHUD();

    setBloqueo(false);
}

// =======================
// SELECCIÓN DE PALABRA
// =======================
function seleccionarPalabra() {
    const modo = modeSelect.value;
    let categoria = "";
    let listaPalabras = [];

    if (modo === "aleatorio-total") {
        listaPalabras = Object.values(categorias).flat();
    } else if (modo === "categorias-aleatorias") {
        const keys = Object.keys(categorias).filter(k => !historialCategorias.includes(k));
        categoria = keys.length
            ? keys[Math.floor(Math.random() * keys.length)]
            : Object.keys(categorias)[Math.floor(Math.random() * Object.keys(categorias).length)];
        listaPalabras = categorias[categoria];
    } else {
        categoria = categorySelect.value;
        listaPalabras = categorias[categoria];
    }

    let disponibles = listaPalabras.filter(p => !historialPalabras.includes(normalizar(p)));
    if (disponibles.length === 0) disponibles = listaPalabras;

    palabra = disponibles[Math.floor(Math.random() * disponibles.length)];
    palabraNorm = normalizar(palabra);

    historialPalabras.push(palabraNorm);
    if (historialPalabras.length > MAX_HISTORIAL) historialPalabras.shift();

    categoriaDisplay.textContent = categoria
    ? `Categoría: ${formatearCategoria(categoria)}`
    : "";


    if (categoria && !historialCategorias.includes(categoria)) {
        historialCategorias.push(categoria);
        if (historialCategorias.length > MAX_HISTORIAL) historialCategorias.shift();
    }

    display = palabra.split("").map(ch => (ch === " " ? " " : "_"));
    renderDisplay();

    window.palabraActual = palabra;
    window.display = display;
    window.renderDisplay = renderDisplay;
}

// =======================
// TECLADO
// =======================
function generarTeclado() {
    keyboardDOM.innerHTML = "";
    "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("").forEach(l => {
        const btn = document.createElement("button");
        btn.textContent = l;
        btn.className = "key";
        btn.addEventListener("click", () => manejarLetra(l, btn));
        keyboardDOM.appendChild(btn);
    });
}

window.addEventListener("keydown", e => {
    if (bloqueado) return;
    const k = e.key.toUpperCase();
    if (/^[A-ZÑÁÉÍÓÚÜ]$/.test(k)) {
        const btn = [...keyboardDOM.querySelectorAll("button.key")].find(
            b => b.textContent === normalizar(k)
        );
        manejarLetra(k, btn || null);
    }
});

// =======================
// LÓGICA DE LETRAS
// =======================
function manejarLetra(letra, btn) {
    if (bloqueado) return;
    const base = normalizar(letra);

    if (!btn || letrasUsadas.has(base)) return;

    letrasUsadas.add(base);
    btn.disabled = true;

    let acierto = false;

    for (let i = 0; i < palabra.length; i++) {
        if (palabra[i] !== " " && normalizar(palabra[i]) === base) {
            display[i] = palabra[i];
            acierto = true;
        }
    }

    renderDisplay();

    if (acierto) {
        btn.classList.add("correcta");
    } else {
        btn.classList.add("incorrecta");
        errores++;
        vidas--;
        dibujarAhorcado(errores);
    }

    btn.classList.add("used");
    actualizarHUD();

    const real = display.join("").replace(/\s+/g, "");
    const goal = palabra.replace(/\s+/g, "");

    if (vidas <= 0) {
        terminarPerdido();
        return;
    }

    if (real === goal) {
        terminarGanado();
        return;
    }
}

// =======================
// FIN DE RONDA
// =======================
function terminarGanado() {
    display = palabra.split("");
    renderDisplay();
    palabraDOM.style.color = "#000000";

    record++;
    nivel++;
    actualizarHUD();

    if (typeof window.agregarMonedas === "function") {
        window.agregarMonedas(10);
    }

    animacionVictoria();
    setBloqueo(true);
    botonNext.style.display = "inline-block";
}

function terminarPerdido() {
    display = palabra.split("");
    renderDisplay();

    // Color rojo permanente
    palabraDOM.style.color = "#ff2b2b";

    nivel = 1;
    actualizarHUD();

    animacionDerrota();
    setBloqueo(true);
    botonNext.style.display = "inline-block";
}

// =======================
// UI
// =======================
function actualizarCatVisibility() {
    categorySelect.style.display =
        modeSelect.value === "elegir-categoria" ? "inline-block" : "none";
}

botonNext.addEventListener("click", () => {
    botonNext.style.display = "none";
    iniciarJuego();
});
modeSelect.addEventListener("change", iniciarJuego);
categorySelect.addEventListener("change", iniciarJuego);

// =======================
// START
// =======================
window.addEventListener("load", () => {
    cargarCategoriasEnSelect();
    actualizarCatVisibility();
    iniciarJuego();
});
