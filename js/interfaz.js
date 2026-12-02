import { CONFIG } from './config.js';

export function crearInterfaz(alReintentar) {
  const barraVida = document.getElementById('barra-vida');
  const textoVida = document.getElementById('texto-vida');
  const estadoLlave = document.getElementById('estado-llave');
  const textoLlave = document.getElementById('texto-llave');
  const pantallaFin = document.getElementById('pantalla-fin');
  const tarjetaFin = pantallaFin.querySelector('.tarjeta-fin');
  const tituloFin = document.getElementById('titulo-fin');
  const subtituloFin = document.getElementById('subtitulo-fin');
  const botonReintentar = document.getElementById('boton-reintentar');
  const avisoWebGL = document.getElementById('aviso-webgl');

  // Construir segmentos de vida según CONFIG.jugador.vidaMaxima
  barraVida.innerHTML = '';
  barraVida.style.gridTemplateColumns = `repeat(${CONFIG.jugador.vidaMaxima}, 1fr)`;
  const segmentos = [];
  for (let i = 0; i < CONFIG.jugador.vidaMaxima; i++) {
    const seg = document.createElement('div');
    seg.className = 'segmento-vida activo';
    barraVida.appendChild(seg);
    segmentos.push(seg);
  }

  botonReintentar.addEventListener('click', () => {
    alReintentar();
  });

  function actualizarVida(vida, vidaMaxima = CONFIG.jugador.vidaMaxima) {
    for (let i = 0; i < segmentos.length; i++) {
      segmentos[i].classList.toggle('activo', i < vida);
    }
    textoVida.textContent = `${vida} / ${vidaMaxima}`;
  }

  function actualizarLlave(tieneLlave) {
    estadoLlave.classList.toggle('recogida', tieneLlave);
    textoLlave.textContent = tieneLlave
      ? 'Llave: recogida'
      : 'Llave: sin recoger';
  }

  function mostrarVictoria() {
    tarjetaFin.classList.remove('derrota');
    tarjetaFin.classList.add('victoria');
    tituloFin.textContent = '¡Has escapado de la cripta!';
    subtituloFin.textContent =
      'Has encontrado la llave del guardián y cruzado el umbral hacia la salida.';
    botonReintentar.textContent = 'Jugar de nuevo';
    pantallaFin.classList.remove('oculto');
  }

  function mostrarDerrota() {
    tarjetaFin.classList.remove('victoria');
    tarjetaFin.classList.add('derrota');
    tituloFin.textContent = 'Has caído';
    subtituloFin.textContent =
      'Los esqueletos de la cripta te han derrotado antes de alcanzar la salida.';
    botonReintentar.textContent = 'Reintentar';
    pantallaFin.classList.remove('oculto');
  }

  function ocultarPantallaFin() {
    pantallaFin.classList.add('oculto');
    tarjetaFin.classList.remove('victoria', 'derrota');
  }

  function mostrarAvisoWebGL() {
    avisoWebGL.classList.remove('oculto');
  }

  return {
    actualizarVida,
    actualizarLlave,
    mostrarVictoria,
    mostrarDerrota,
    ocultarPantallaFin,
    mostrarAvisoWebGL,
  };
}
