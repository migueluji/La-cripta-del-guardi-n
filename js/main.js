import * as THREE from 'three';
import { CONFIG } from './config.js';
import { crearControles } from './controles.js';
import { crearEsqueletos } from './enemigos.js';
import { crearEscena } from './escena.js';
import { crearInterfaz } from './interfaz.js';
import { crearJugador } from './jugador.js';
import { crearObjetos } from './objetos.js';

function crearAudioProcedural() {
  let ctx = null;

  function asegurarContexto() {
    if (!ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tono(tipo, freqInicio, freqFin, duracion, ganancia = 0.08) {
    try {
      const ac = asegurarContexto();
      if (!ac) return;
      const ahora = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = tipo;
      osc.frequency.setValueAtTime(freqInicio, ahora);
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqFin),
        ahora + duracion
      );
      gain.gain.setValueAtTime(ganancia, ahora);
      gain.gain.exponentialRampToValueAtTime(0.001, ahora + duracion);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(ahora);
      osc.stop(ahora + duracion);
    } catch {
      // Silencio seguro si el navegador restringe audio
    }
  }

  return {
    espada: () => tono('triangle', 320, 110, 0.12, 0.07),
    impactoEnemigo: () => tono('square', 210, 75, 0.11, 0.07),
    danoJugador: () => tono('sawtooth', 140, 55, 0.18, 0.09),
    llave: () => {
      tono('sine', 587, 880, 0.16, 0.08);
      setTimeout(() => tono('sine', 880, 1175, 0.22, 0.08), 85);
    },
    victoria: () => {
      tono('triangle', 440, 660, 0.2, 0.08);
      setTimeout(() => tono('triangle', 660, 880, 0.35, 0.09), 130);
    },
  };
}

function iniciar() {
  const contenedor = document.getElementById('contenedor-juego');
  const interfaz = crearInterfaz(() => reiniciarPartida());
  const escenaCtx = crearEscena(contenedor);

  if (!escenaCtx) {
    interfaz.mostrarAvisoWebGL();
    return;
  }

  const {
    escena,
    camara,
    renderer,
    esSoftwareGl,
    actualizarCamara,
    actualizarEscena,
    resolverColisiones,
    redimensionar,
  } = escenaCtx;

  const jugador = crearJugador(escena);
  const esqueletos = crearEsqueletos(escena);
  const objetos = crearObjetos(escena);
  const controles = crearControles();
  const audio = crearAudioProcedural();

  const _dirMovimiento = new THREE.Vector3();
  const reloj = new THREE.Clock();

  let partidaTerminada = false;
  let tiempoTotal = 0;
  let contextLost = false;
  let frameId = 0;

  if (!esSoftwareGl) {
    renderer.compile(escena, camara);
  }

  function reiniciarPartida() {
    partidaTerminada = false;
    jugador.reiniciar();
    esqueletos.reiniciar();
    objetos.reiniciar();
    controles.limpiar();
    controles.establecerActivo(true);
    interfaz.ocultarPantallaFin();
    interfaz.actualizarVida(jugador.estado.vida, CONFIG.jugador.vidaMaxima);
    interfaz.actualizarLlave(false);
    actualizarCamara(0, jugador.grupo.position, true);
    reloj.getDelta();
  }

  reiniciarPartida();

  function alRecibirDanoJugador(cantidad) {
    if (partidaTerminada || jugador.estado.muerto) return;
    jugador.recibirDano(cantidad);
    audio.danoJugador();
    interfaz.actualizarVida(jugador.estado.vida, CONFIG.jugador.vidaMaxima);

    if (jugador.estado.muerto) {
      partidaTerminada = true;
      controles.establecerActivo(false);
      interfaz.mostrarDerrota();
    }
  }

  function actualizarCombateJugador() {
    if (jugador.estado.tiempoAtaqueRestante <= 0) return;

    for (const esq of esqueletos.lista) {
      if (esq.eliminado || esq.muriendo) continue;
      if (jugador.estado.golpeadosEnEsteAtaque.has(esq.id)) continue;

      if (jugador.puedeGolpearPosicion(esq.grupo.position)) {
        jugador.estado.golpeadosEnEsteAtaque.add(esq.id);
        esqueletos.recibirGolpe(
          esq,
          CONFIG.jugador.danoAtaque,
          jugador.grupo.position
        );
        audio.impactoEnemigo();
      }
    }
  }

  function esperarDibujoSoftware(cb) {
    const gl = renderer.getContext();
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const comprobar = () => {
        const estado = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (estado === gl.UNSIGNALED) {
          frameId = window.setTimeout(comprobar, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(comprobar, 5);
    } else {
      frameId = window.setTimeout(cb, 80);
    }
  }

  function bucle() {
    if (contextLost) return;

    const delta = Math.min(reloj.getDelta(), 0.05);
    tiempoTotal += delta;

    if (!partidaTerminada) {
      controles.obtenerDireccionMovimiento(_dirMovimiento);

      if (controles.consumirAtaque()) {
        if (jugador.intentarAtacar()) {
          audio.espada();
        }
      }

      jugador.actualizar(delta, _dirMovimiento, resolverColisiones);
      actualizarCombateJugador();
    } else {
      // Mantiene animaciones visuales de flash o apertura de puerta tras finalizar
      _dirMovimiento.set(0, 0, 0);
      jugador.actualizar(delta, _dirMovimiento, resolverColisiones);
    }

    esqueletos.actualizar(
      delta,
      jugador.grupo.position,
      jugador.estado.muerto || partidaTerminada,
      resolverColisiones,
      alRecibirDanoJugador,
      camara
    );

    const eventoObjeto = objetos.actualizar(tiempoTotal, delta, jugador);
    if (eventoObjeto === 'llave_recogida') {
      interfaz.actualizarLlave(true);
      audio.llave();
    } else if (eventoObjeto === 'victoria' && !partidaTerminada) {
      partidaTerminada = true;
      controles.establecerActivo(false);
      audio.victoria();
      interfaz.mostrarVictoria();
    }

    actualizarEscena(tiempoTotal);
    actualizarCamara(delta, jugador.grupo.position, false);
    renderer.render(escena, camara);

    if (esSoftwareGl) {
      esperarDibujoSoftware(bucle);
    } else {
      frameId = window.requestAnimationFrame(bucle);
    }
  }

  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  });

  renderer.domElement.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    reloj.getDelta();
    bucle();
  });

  window.addEventListener('resize', redimensionar);

  bucle();
}

iniciar();
