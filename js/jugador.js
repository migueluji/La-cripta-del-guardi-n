import * as THREE from 'three';
import { CONFIG } from './config.js';

const _dirFrente = new THREE.Vector3();
const _dirObjetivo = new THREE.Vector3();

function crearSombraContacto(radio) {
  const tam = 64;
  const canvas = document.createElement('canvas');
  canvas.width = tam;
  canvas.height = tam;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(
    tam / 2,
    tam / 2,
    4,
    tam / 2,
    tam / 2,
    tam / 2
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, tam, tam);

  const tex = new THREE.CanvasTexture(canvas);
  const malla = new THREE.Mesh(
    new THREE.PlaneGeometry(radio * 2.4, radio * 2.4),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    })
  );
  malla.rotation.x = -Math.PI / 2;
  malla.position.y = 0.018;
  return malla;
}

export function crearJugador(escena) {
  const grupo = new THREE.Group();

  const materialesFlash = [];
  const matTunica = new THREE.MeshStandardMaterial({
    color: 0x264b73,
    roughness: 0.78,
    metalness: 0.1,
  });
  const matPechera = new THREE.MeshStandardMaterial({
    color: 0x8f99a8,
    roughness: 0.34,
    metalness: 0.78,
  });
  const matCapa = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    roughness: 0.85,
    metalness: 0.04,
  });
  const matCuero = new THREE.MeshStandardMaterial({
    color: 0x4a3022,
    roughness: 0.86,
    metalness: 0.08,
  });
  const matPiel = new THREE.MeshStandardMaterial({
    color: 0xe3b896,
    roughness: 0.72,
    metalness: 0.02,
  });
  const matOro = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    roughness: 0.32,
    metalness: 0.85,
  });
  const matHoja = new THREE.MeshStandardMaterial({
    color: 0xdbe3ee,
    roughness: 0.22,
    metalness: 0.92,
  });
  const matOjos = new THREE.MeshBasicMaterial({ color: 0x1e293b });

  materialesFlash.push(matTunica, matPechera, matCapa, matCuero, matPiel);

  grupo.add(crearSombraContacto(CONFIG.jugador.radioColision));

  const cuerpo = new THREE.Group();
  grupo.add(cuerpo);

  // Piernas con pivote en la cadera (y = 0.66)
  function crearPierna(offsetX) {
    const pivote = new THREE.Group();
    pivote.position.set(offsetX, 0.66, 0);

    const muslo = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.42, 0.22),
      matTunica
    );
    muslo.position.y = -0.21;
    muslo.castShadow = true;
    pivote.add(muslo);

    const bota = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.26, 0.3),
      matCuero
    );
    bota.position.set(0, -0.53, 0.03);
    bota.castShadow = true;
    pivote.add(bota);

    return pivote;
  }

  const piernaIzq = crearPierna(-0.14);
  const piernaDer = crearPierna(0.14);
  cuerpo.add(piernaIzq, piernaDer);

  // Torso y armadura
  const torso = new THREE.Group();
  torso.position.y = 0.66;
  cuerpo.add(torso);

  const pecho = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.66, 0.34),
    matPechera
  );
  pecho.position.y = 0.35;
  pecho.castShadow = true;
  torso.add(pecho);

  const cinturon = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.12, 0.36),
    matCuero
  );
  cinturon.position.y = 0.08;
  torso.add(cinturon);

  const hebilla = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.12, 0.06),
    matOro
  );
  hebilla.position.set(0, 0.08, 0.18);
  torso.add(hebilla);

  const capa = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.68, 0.08),
    matCapa
  );
  capa.position.set(0, 0.28, -0.21);
  capa.rotation.x = 0.14;
  capa.castShadow = true;
  torso.add(capa);

  // Cabeza y yelmo
  const cabeza = new THREE.Group();
  cabeza.position.y = 0.72;
  torso.add(cabeza);

  const rostro = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.36, 0.36),
    matPiel
  );
  rostro.position.y = 0.18;
  rostro.castShadow = true;
  cabeza.add(rostro);

  const yelmo = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.22, 0.42),
    matPechera
  );
  yelmo.position.y = 0.3;
  yelmo.castShadow = true;
  cabeza.add(yelmo);

  const cresta = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.14, 0.36),
    matCapa
  );
  cresta.position.set(0, 0.44, -0.02);
  cabeza.add(cresta);

  const ojoIzq = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.05, 0.04),
    matOjos
  );
  ojoIzq.position.set(-0.08, 0.17, 0.18);
  const ojoDer = ojoIzq.clone();
  ojoDer.position.x = 0.08;
  cabeza.add(ojoIzq, ojoDer);

  // Brazo izquierdo con escudo
  const brazoIzq = new THREE.Group();
  brazoIzq.position.set(-0.37, 0.6, 0);
  torso.add(brazoIzq);

  const hombroIzq = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.22),
    matPechera
  );
  brazoIzq.add(hombroIzq);

  const antebrazoIzq = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 0.46, 0.17),
    matTunica
  );
  antebrazoIzq.position.y = -0.26;
  antebrazoIzq.castShadow = true;
  brazoIzq.add(antebrazoIzq);

  const escudo = new THREE.Group();
  escudo.position.set(-0.11, -0.32, 0.12);
  escudo.rotation.y = -Math.PI / 2;
  const tablaEscudo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.27, 0.27, 0.07, 8),
    matCuero
  );
  tablaEscudo.rotation.x = Math.PI / 2;
  tablaEscudo.castShadow = true;
  const aroEscudo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.29, 0.05, 8),
    matPechera
  );
  aroEscudo.rotation.x = Math.PI / 2;
  const umbo = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 6, 6),
    matOro
  );
  umbo.position.z = 0.04;
  escudo.add(aroEscudo, tablaEscudo, umbo);
  brazoIzq.add(escudo);

  // Brazo derecho con espada
  const brazoDer = new THREE.Group();
  brazoDer.position.set(0.37, 0.6, 0);
  torso.add(brazoDer);

  const hombroDer = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.22),
    matPechera
  );
  brazoDer.add(hombroDer);

  const antebrazoDer = new THREE.Mesh(
    new THREE.BoxGeometry(0.17, 0.46, 0.17),
    matTunica
  );
  antebrazoDer.position.y = -0.26;
  antebrazoDer.castShadow = true;
  brazoDer.add(antebrazoDer);

  const espada = new THREE.Group();
  espada.position.set(0, -0.46, 0.1);
  espada.rotation.x = Math.PI / 2 - 0.18;

  const empunadura = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 0.22, 6),
    matCuero
  );
  const guarda = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.05, 0.07),
    matOro
  );
  guarda.position.y = 0.12;
  const hoja = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.78, 0.035),
    matHoja
  );
  hoja.position.y = 0.53;
  hoja.castShadow = true;
  const punta = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.16, 4),
    matHoja
  );
  punta.position.y = 1.0;
  punta.rotation.y = Math.PI / 4;
  espada.add(empunadura, guarda, hoja, punta);
  brazoDer.add(espada);

  // Arco visual de tajo al atacar
  const matTajo = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const arcoTajo = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.95, 18, 1, -Math.PI * 0.42, Math.PI * 0.84),
    matTajo
  );
  arcoTajo.rotation.x = -Math.PI / 2;
  arcoTajo.rotation.z = Math.PI / 2;
  arcoTajo.position.y = 0.95;
  arcoTajo.visible = false;
  grupo.add(arcoTajo);

  escena.add(grupo);

  // Estado del héroe
  const estado = {
    vida: CONFIG.jugador.vidaMaxima,
    tieneLlave: false,
    fasePaso: 0,
    enfriamientoAtaque: 0,
    tiempoAtaqueRestante: 0,
    tiempoFlashDano: 0,
    golpeadosEnEsteAtaque: new Set(),
    muerto: false,
  };

  function aplicarFlash(intensidad) {
    for (const mat of materialesFlash) {
      mat.emissive.setRGB(intensidad * 0.85, intensidad * 0.12, intensidad * 0.12);
    }
  }

  function reiniciar() {
    grupo.position.set(
      CONFIG.jugador.posicionInicial.x,
      0,
      CONFIG.jugador.posicionInicial.z
    );
    grupo.rotation.set(0, Math.PI, 0);
    estado.vida = CONFIG.jugador.vidaMaxima;
    estado.tieneLlave = false;
    estado.fasePaso = 0;
    estado.enfriamientoAtaque = 0;
    estado.tiempoAtaqueRestante = 0;
    estado.tiempoFlashDano = 0;
    estado.golpeadosEnEsteAtaque.clear();
    estado.muerto = false;

    cuerpo.position.y = 0;
    cuerpo.rotation.set(0, 0, 0);
    torso.rotation.set(0, 0, 0);
    piernaIzq.rotation.set(0, 0, 0);
    piernaDer.rotation.set(0, 0, 0);
    brazoIzq.rotation.set(0, 0, 0);
    brazoDer.rotation.set(0, 0, 0);
    arcoTajo.visible = false;
    matTajo.opacity = 0;
    aplicarFlash(0);
  }

  reiniciar();

  function intentarAtacar() {
    if (estado.muerto || estado.enfriamientoAtaque > 0) return false;
    estado.enfriamientoAtaque = CONFIG.jugador.enfriamientoAtaque;
    estado.tiempoAtaqueRestante = CONFIG.jugador.duracionAtaque;
    estado.golpeadosEnEsteAtaque.clear();
    arcoTajo.visible = true;
    return true;
  }

  function recibirDano(cantidad) {
    if (estado.muerto) return false;
    estado.vida = Math.max(0, estado.vida - cantidad);
    estado.tiempoFlashDano = CONFIG.jugador.duracionFlashDano;
    if (estado.vida <= 0) {
      estado.muerto = true;
      cuerpo.rotation.x = -Math.PI / 2;
      cuerpo.position.y = 0.35;
    }
    return true;
  }

  function actualizar(delta, dirMovimiento, resolverColisiones) {
    if (estado.tiempoFlashDano > 0) {
      estado.tiempoFlashDano = Math.max(0, estado.tiempoFlashDano - delta);
      aplicarFlash(estado.tiempoFlashDano / CONFIG.jugador.duracionFlashDano);
    }

    if (estado.muerto) {
      arcoTajo.visible = false;
      return;
    }

    if (estado.enfriamientoAtaque > 0) {
      estado.enfriamientoAtaque = Math.max(0, estado.enfriamientoAtaque - delta);
    }

    const estaAndando = dirMovimiento.lengthSq() > 0.001;

    if (estaAndando) {
      grupo.position.x += dirMovimiento.x * CONFIG.jugador.velocidad * delta;
      grupo.position.z += dirMovimiento.z * CONFIG.jugador.velocidad * delta;
      resolverColisiones(grupo.position, CONFIG.jugador.radioColision);

      const anguloDeseado = Math.atan2(dirMovimiento.x, dirMovimiento.z);
      let diff = anguloDeseado - grupo.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const factorGiro = 1 - Math.exp(-CONFIG.jugador.velocidadRotacion * delta);
      grupo.rotation.y += diff * factorGiro;

      estado.fasePaso += delta * CONFIG.jugador.frecuenciaPaso;
      const oscilacion = Math.sin(estado.fasePaso) * CONFIG.jugador.amplitudPaso;

      piernaIzq.rotation.x = oscilacion;
      piernaDer.rotation.x = -oscilacion;
      brazoIzq.rotation.x = -oscilacion * 0.7;
      if (estado.tiempoAtaqueRestante <= 0) {
        brazoDer.rotation.x = oscilacion * 0.7;
      }
      cuerpo.position.y = Math.abs(Math.sin(estado.fasePaso)) * 0.06;
    } else {
      const factorReposo = 1 - Math.exp(-14 * delta);
      piernaIzq.rotation.x *= 1 - factorReposo;
      piernaDer.rotation.x *= 1 - factorReposo;
      brazoIzq.rotation.x *= 1 - factorReposo;
      if (estado.tiempoAtaqueRestante <= 0) {
        brazoDer.rotation.x *= 1 - factorReposo;
      }
      cuerpo.position.y *= 1 - factorReposo;
    }

    // Animación de tajo de espada
    if (estado.tiempoAtaqueRestante > 0) {
      estado.tiempoAtaqueRestante = Math.max(
        0,
        estado.tiempoAtaqueRestante - delta
      );
      const progreso =
        1 - estado.tiempoAtaqueRestante / CONFIG.jugador.duracionAtaque;

      brazoDer.rotation.x = -1.25;
      brazoDer.rotation.z = THREE.MathUtils.lerp(-1.1, 1.1, progreso);
      torso.rotation.y = THREE.MathUtils.lerp(0.45, -0.45, progreso);

      arcoTajo.rotation.z = THREE.MathUtils.lerp(0.25, 2.75, progreso);
      matTajo.opacity = Math.sin(progreso * Math.PI) * 0.72;
    } else {
      const factorVuelta = 1 - Math.exp(-16 * delta);
      brazoDer.rotation.z *= 1 - factorVuelta;
      torso.rotation.y *= 1 - factorVuelta;
      arcoTajo.visible = false;
      matTajo.opacity = 0;
    }
  }

  function obtenerFrente(salida) {
    _dirFrente.set(0, 0, 1).applyAxisAngle(
      THREE.Object3D.DEFAULT_UP,
      grupo.rotation.y
    );
    return salida.copy(_dirFrente).normalize();
  }

  function puedeGolpearPosicion(posObjetivo) {
    if (estado.tiempoAtaqueRestante <= 0) return false;

    const dx = posObjetivo.x - grupo.position.x;
    const dz = posObjetivo.z - grupo.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > CONFIG.jugador.alcanceAtaque) return false;

    if (dist < 0.01) return true;
    _dirObjetivo.set(dx / dist, 0, dz / dist);
    obtenerFrente(_dirFrente);

    const producto = _dirFrente.dot(_dirObjetivo);
    const cosUmbral = Math.cos(CONFIG.jugador.anguloAtaque * 0.5);
    return producto >= cosUmbral;
  }

  return {
    grupo,
    estado,
    reiniciar,
    intentarAtacar,
    recibirDano,
    actualizar,
    puedeGolpearPosicion,
  };
}
