// =======================
// DRAW.JS — Motor gráfico FINAL con ESCALA AUTOMÁTICA
// =======================

let ctxBase = null;
let ctxBody = null;
export let animacionActiva = null;

// ======================================
// 🔥 ESCALA AUTOMÁTICA (MAGIA DE VERDAD)
// ======================================
function aplicarEscala(ctx) {
    if (!ctx) return;
    const w = ctx.canvas.width / 220;   // medidas originales
    const h = ctx.canvas.height / 260;
    ctx.scale(w, h);
}

// Reseteo PRO de canvas (no falla nunca)
function resetCanvas(ctx) {
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); // reset matriz
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.save();
    aplicarEscala(ctx);
}

// =======================
// INIT
// =======================
export function initDraw(baseCtx, bodyCtx) {
    ctxBase = baseCtx;
    ctxBody = bodyCtx;

    resetCanvas(ctxBase);
    resetCanvas(ctxBody);
}

// =======================
// RESET TOTAL
// =======================
export function limpiarCanvasTotal() {
    if (animacionActiva) {
        cancelAnimationFrame(animacionActiva);
        animacionActiva = null;
    }

    resetCanvas(ctxBase);
    resetCanvas(ctxBody);
}

export function resetBodyCanvas() {
    resetCanvas(ctxBody);
}

export function resetBaseCanvas() {
    resetCanvas(ctxBase);
}

// =======================
// HORCA (BASE)
// =======================
export function dibujarBase() {
    ctxBase.lineWidth = 4;
    ctxBase.strokeStyle = "#333";
    ctxBase.beginPath();
    ctxBase.moveTo(40, 240);
    ctxBase.lineTo(180, 240);
    ctxBase.stroke();
}

export function dibujarPaloVertical() {
    ctxBase.beginPath();
    ctxBase.moveTo(70, 240);
    ctxBase.lineTo(70, 40);
    ctxBase.stroke();
}

export function dibujarPaloHorizontal() {
    ctxBody.beginPath();
    ctxBody.moveTo(70, 40);
    ctxBody.lineTo(150, 40);
    ctxBody.stroke();
}

export function dibujarCuerda() {
    ctxBody.beginPath();
    ctxBody.moveTo(150, 40);
    ctxBody.lineTo(150, 70);
    ctxBody.stroke();
}

// =======================
// MUÑECO (BODY)
// =======================
export function dibujarAhorcado(paso) {
    ctxBody.strokeStyle = "#000";
    ctxBody.lineWidth = 4;

    switch (paso) {
        case 1:
            dibujarPaloHorizontal();
            dibujarCuerda();
            break;

        case 2:
            ctxBody.beginPath();
            ctxBody.arc(150, 90, 20, 0, Math.PI * 2);
            ctxBody.stroke();
            break;

        case 3:
            ctxBody.beginPath();
            ctxBody.moveTo(150, 110);
            ctxBody.lineTo(150, 170);
            ctxBody.stroke();
            break;

        case 4:
            ctxBody.beginPath();
            ctxBody.moveTo(150, 125);
            ctxBody.lineTo(120, 150);
            ctxBody.stroke();
            break;

        case 5:
            ctxBody.beginPath();
            ctxBody.moveTo(150, 125);
            ctxBody.lineTo(180, 150);
            ctxBody.stroke();
            break;

        case 6:
            ctxBody.beginPath();
            ctxBody.moveTo(150, 170);
            ctxBody.lineTo(135, 210);
            ctxBody.stroke();
            break;

        case 7:
            ctxBody.beginPath();
            ctxBody.moveTo(150, 170);
            ctxBody.lineTo(165, 210);
            ctxBody.stroke();
            break;
    }
}

// =======================
// ANIMACIÓN VICTORIA
// =======================
export function animacionVictoria() {
    let frame = 0;

    const anim = () => {
        resetBodyCanvas();

        const bounce = Math.sin(frame * 0.15) * 6;
        ctxBody.save();
        ctxBody.translate(0, bounce);

        // cabeza
        ctxBody.beginPath();
        ctxBody.arc(150, 80, 20, 0, Math.PI * 2);
        ctxBody.stroke();

        // cuerpo
        ctxBody.beginPath();
        ctxBody.moveTo(150, 100);
        ctxBody.lineTo(150, 160);
        ctxBody.stroke();

        // brazos arriba
        ctxBody.beginPath();
        ctxBody.moveTo(150, 120);
        ctxBody.lineTo(120, 95);
        ctxBody.moveTo(150, 120);
        ctxBody.lineTo(180, 95);
        ctxBody.stroke();

        // piernas
        ctxBody.beginPath();
        ctxBody.moveTo(150, 160);
        ctxBody.lineTo(135, 200);
        ctxBody.moveTo(150, 160);
        ctxBody.lineTo(165, 200);
        ctxBody.stroke();

        ctxBody.restore();

        frame++;
        if (frame < 150) animacionActiva = requestAnimationFrame(anim);
    };

    anim();
}

// =======================
// ANIMACIÓN DERROTA
// =======================
export function animacionDerrota() {
    let frame = 0;

    const anim = () => {
        resetBodyCanvas();

        const swing = Math.sin(frame * 0.1) * 8;
        ctxBody.save();
        ctxBody.translate(swing, 0);

        // cabeza
        ctxBody.beginPath();
        ctxBody.arc(150, 80, 20, 0, Math.PI * 2);
        ctxBody.stroke();

        // cuerpo
        ctxBody.beginPath();
        ctxBody.moveTo(150, 100);
        ctxBody.lineTo(150, 160);
        ctxBody.stroke();

        // brazos caídos
        ctxBody.beginPath();
        ctxBody.moveTo(150, 120);
        ctxBody.lineTo(120, 140);
        ctxBody.moveTo(150, 120);
        ctxBody.lineTo(180, 140);
        ctxBody.stroke();

        // piernas débiles
        ctxBody.beginPath();
        ctxBody.moveTo(150, 160);
        ctxBody.lineTo(140, 200);
        ctxBody.moveTo(150, 160);
        ctxBody.lineTo(160, 200);
        ctxBody.stroke();

        ctxBody.restore();

        frame++;
        if (frame < 150) animacionActiva = requestAnimationFrame(anim);
    };

    anim();
}
