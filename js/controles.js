const TECLAS_MOVIMIENTO = new Set([
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowLeft',
  'ArrowDown',
  'ArrowRight',
]);

// Base isométrica para cámara situada en (+X, +Y, +Z) mirando al origen:
// Arriba en pantalla = (-1, -1), Derecha en pantalla = (+1, -1)
const INV_RAIZ_2 = Math.SQRT1_2;

export function crearControles() {
  const pulsadas = new Set();
  let ataquePendiente = false;
  let activo = true;

  function onKeyDown(e) {
    if (TECLAS_MOVIMIENTO.has(e.code) || e.code === 'Space') {
      e.preventDefault();
    }
    if (!activo) return;

    pulsadas.add(e.code);

    if (e.code === 'Space' && !e.repeat) {
      ataquePendiente = true;
    }
  }

  function onKeyUp(e) {
    pulsadas.delete(e.code);
  }

  function onBlur() {
    pulsadas.clear();
    ataquePendiente = false;
  }

  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  function obtenerDireccionMovimiento(salida) {
    let pantallaX = 0;
    let pantallaY = 0;

    if (pulsadas.has('KeyW') || pulsadas.has('ArrowUp')) pantallaY += 1;
    if (pulsadas.has('KeyS') || pulsadas.has('ArrowDown')) pantallaY -= 1;
    if (pulsadas.has('KeyD') || pulsadas.has('ArrowRight')) pantallaX += 1;
    if (pulsadas.has('KeyA') || pulsadas.has('ArrowLeft')) pantallaX -= 1;

    if (pantallaX === 0 && pantallaY === 0) {
      salida.set(0, 0, 0);
      return false;
    }

    // Proyección de ejes de pantalla a plano XZ isométrico
    const mundoX = (pantallaX - pantallaY) * INV_RAIZ_2;
    const mundoZ = (-pantallaX - pantallaY) * INV_RAIZ_2;

    salida.set(mundoX, 0, mundoZ).normalize();
    return true;
  }

  function consumirAtaque() {
    if (!ataquePendiente) return false;
    ataquePendiente = false;
    return true;
  }

  function establecerActivo(valor) {
    activo = valor;
    if (!valor) {
      pulsadas.clear();
      ataquePendiente = false;
    }
  }

  function limpiar() {
    pulsadas.clear();
    ataquePendiente = false;
  }

  function destruir() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
  }

  return {
    obtenerDireccionMovimiento,
    consumirAtaque,
    establecerActivo,
    limpiar,
    destruir,
  };
}
