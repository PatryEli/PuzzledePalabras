let monedas = 0;

const monedasDisplay = document.getElementById("monedas-display");
const btnPista = document.getElementById("btn-pista");

btnPista.addEventListener("click", comprarLetra);

function actualizarMonedas() {
  monedasDisplay.textContent = `💰 Monedas: ${monedas}`;
}

window.agregarMonedas = function (cantidad) {
  monedas += cantidad;
  actualizarMonedas();
};

window.usarMonedas = function (cantidad) {
  if (monedas >= cantidad) {
    monedas -= cantidad;
    actualizarMonedas();
    return true;
  } else {
    alert("No tienes suficientes monedas 💸");
    return false;
  }
};

function comprarLetra() {
  if (!window.palabraActual || !window.display) return;
  if (!window.usarMonedas(5)) return; // cuesta 5 monedas

  const palabra = window.palabraActual.split("");
  const display = window.display;

  // buscar índices ocultos
  const ocultos = [];
  for (let i = 0; i < palabra.length; i++) {
    if (palabra[i] !== " " && display[i] === "_") {
      ocultos.push(i);
    }
  }

  if (ocultos.length === 0) return;

  // revelar una letra aleatoria
  const indice = ocultos[Math.floor(Math.random() * ocultos.length)];
  display[indice] = palabra[indice];

  // refrescar en pantalla
  if (window.renderDisplay) window.renderDisplay();
}


