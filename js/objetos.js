import * as THREE from 'three';
import { CONFIG } from './config.js';

export function crearObjetos(escena) {
  // === LA LLAVE ===
  const grupoPedestal = new THREE.Group();
  grupoPedestal.position.set(CONFIG.objetos.llave.x, 0, CONFIG.objetos.llave.z);

  const matPiedra = new THREE.MeshStandardMaterial({
    color: 0x2d2936,
    roughness: 0.84,
    metalness: 0.12,
  });
  const matOro = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0x713f12,
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.92,
  });

  const basePedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.66, 0.24, 8),
    matPiedra
  );
  basePedestal.position.y = 0.12;
  basePedestal.receiveShadow = true;
  basePedestal.castShadow = true;
  grupoPedestal.add(basePedestal);

  const columnaPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.42, 0.36, 8),
    matPiedra
  );
  columnaPedestal.position.y = 0.42;
  columnaPedestal.receiveShadow = true;
  columnaPedestal.castShadow = true;
  grupoPedestal.add(columnaPedestal);

  // Anillo luminoso en el suelo bajo el pedestal
  const matHalo = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const haloSuelo = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.92, 24),
    matHalo
  );
  haloSuelo.rotation.x = -Math.PI / 2;
  haloSuelo.position.y = 0.025;
  grupoPedestal.add(haloSuelo);

  // Llave compuesta low poly
  const grupoLlave = new THREE.Group();
  grupoLlave.position.y = CONFIG.objetos.llave.alturaBase;

  const anilloLlave = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.045, 8, 16),
    matOro
  );
  anilloLlave.position.y = 0.24;
  anilloLlave.castShadow = true;
  grupoLlave.add(anilloLlave);

  const vastago = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.48, 8),
    matOro
  );
  vastago.position.y = -0.08;
  vastago.castShadow = true;
  grupoLlave.add(vastago);

  const diente1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.06, 0.05),
    matOro
  );
  diente1.position.set(0.08, -0.26, 0);
  const diente2 = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.06, 0.05),
    matOro
  );
  diente2.position.set(0.06, -0.15, 0);
  grupoLlave.add(diente1, diente2);

  const luzLlave = new THREE.PointLight(0xfde047, 4.2, 6.5, 1.8);
  luzLlave.position.set(0, 0.2, 0);
  grupoLlave.add(luzLlave);

  grupoPedestal.add(grupoLlave);
  escena.add(grupoPedestal);

  // === LA PUERTA DE SALIDA ===
  const grupoPuerta = new THREE.Group();
  grupoPuerta.position.set(CONFIG.objetos.puerta.x, 0, CONFIG.objetos.puerta.z);

  const anchoP = CONFIG.objetos.puerta.ancho;
  const altoP = CONFIG.objetos.puerta.alto;

  const matMarco = new THREE.MeshStandardMaterial({
    color: 0x26222e,
    roughness: 0.78,
    metalness: 0.16,
  });
  const matMaderaPuerta = new THREE.MeshStandardMaterial({
    color: 0x452719,
    roughness: 0.86,
    metalness: 0.06,
  });
  const matHerraje = new THREE.MeshStandardMaterial({
    color: 0x3b3e4a,
    roughness: 0.38,
    metalness: 0.85,
  });
  const matCerradura = new THREE.MeshStandardMaterial({
    color: 0xd99b26,
    emissive: 0x000000,
    roughness: 0.28,
    metalness: 0.9,
  });

  // Pilares del marco y dintel
  const jambaIzq = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, altoP + 0.2, 0.56),
    matMarco
  );
  jambaIzq.position.set(-anchoP / 2 - 0.18, (altoP + 0.2) / 2, 0);
  jambaIzq.castShadow = true;
  jambaIzq.receiveShadow = true;

  const jambaDer = jambaIzq.clone();
  jambaDer.position.x = anchoP / 2 + 0.18;

  const arcoSuperior = new THREE.Mesh(
    new THREE.BoxGeometry(anchoP + 0.84, 0.42, 0.62),
    matMarco
  );
  arcoSuperior.position.set(0, altoP + 0.2, 0);
  arcoSuperior.castShadow = true;

  const umbral = new THREE.Mesh(
    new THREE.BoxGeometry(anchoP + 0.4, 0.08, 0.7),
    matMarco
  );
  umbral.position.set(0, 0.04, 0.12);
  umbral.receiveShadow = true;

  grupoPuerta.add(jambaIzq, jambaDer, arcoSuperior, umbral);

  // Luz cálida tras la puerta (visible al abrirse)
  const fondoSalida = new THREE.Mesh(
    new THREE.PlaneGeometry(anchoP, altoP),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
  );
  fondoSalida.position.set(0, altoP / 2, -0.18);
  grupoPuerta.add(fondoSalida);

  const luzSalida = new THREE.PointLight(0xfde68a, 0, 9, 1.5);
  luzSalida.position.set(0, altoP * 0.5, 0.8);
  grupoPuerta.add(luzSalida);

  // Hojas dobles de la puerta con bisagras en los extremos
  function crearHoja(lado) {
    const pivote = new THREE.Group();
    pivote.position.set(lado * (anchoP / 2), 0, 0.06);

    const mitadAncho = anchoP / 2 - 0.02;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(mitadAncho, altoP - 0.06, 0.16),
      matMaderaPuerta
    );
    panel.position.set(-lado * (mitadAncho / 2), (altoP - 0.06) / 2, 0);
    panel.castShadow = true;
    panel.receiveShadow = true;
    pivote.add(panel);

    for (const alturaBanda of [0.7, 1.75, 2.75]) {
      const banda = new THREE.Mesh(
        new THREE.BoxGeometry(mitadAncho + 0.02, 0.12, 0.2),
        matHerraje
      );
      banda.position.set(-lado * (mitadAncho / 2), alturaBanda, 0);
      pivote.add(banda);
    }

    const placaCerradura = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.34, 0.22),
      matCerradura
    );
    placaCerradura.position.set(-lado * (mitadAncho - 0.14), 1.45, 0);
    pivote.add(placaCerradura);

    return pivote;
  }

  const hojaIzq = crearHoja(-1);
  const hojaDer = crearHoja(1);
  grupoPuerta.add(hojaIzq, hojaDer);

  escena.add(grupoPuerta);

  const estado = {
    llaveRecogida: false,
    puertaAbierta: false,
    aperturaActual: 0,
  };

  function reiniciar() {
    estado.llaveRecogida = false;
    estado.puertaAbierta = false;
    estado.aperturaActual = 0;

    grupoLlave.visible = true;
    haloSuelo.visible = true;
    hojaIzq.rotation.y = 0;
    hojaDer.rotation.y = 0;
    luzSalida.intensity = 0;
    matCerradura.emissive.setHex(0x000000);
    matCerradura.emissiveIntensity = 0;
  }

  reiniciar();

  function actualizar(tiempoTranscurrido, delta, jugador) {
    let evento = null;

    if (!estado.llaveRecogida) {
      grupoLlave.rotation.y =
        tiempoTranscurrido * CONFIG.objetos.llave.velocidadGiro;
      grupoLlave.position.y =
        CONFIG.objetos.llave.alturaBase +
        Math.sin(tiempoTranscurrido * 2.8) *
          CONFIG.objetos.llave.amplitudFlotacion;
      haloSuelo.rotation.z = tiempoTranscurrido * 0.7;

      const distLlave = Math.hypot(
        jugador.grupo.position.x - CONFIG.objetos.llave.x,
        jugador.grupo.position.z - CONFIG.objetos.llave.z
      );

      if (!jugador.estado.muerto && distLlave <= CONFIG.objetos.llave.radioRecogida) {
        estado.llaveRecogida = true;
        jugador.estado.tieneLlave = true;
        grupoLlave.visible = false;
        haloSuelo.visible = false;
        matCerradura.emissive.setHex(0xfacc15);
        matCerradura.emissiveIntensity = 0.7;
        evento = 'llave_recogida';
      }
    }

    if (!estado.puertaAbierta && !jugador.estado.muerto) {
      const distPuerta = Math.hypot(
        jugador.grupo.position.x - CONFIG.objetos.puerta.x,
        jugador.grupo.position.z - CONFIG.objetos.puerta.z
      );

      // Si no tiene la llave, no pasa nada al tocar la puerta
      if (
        distPuerta <= CONFIG.objetos.puerta.radioInteraccion &&
        jugador.estado.tieneLlave
      ) {
        estado.puertaAbierta = true;
        evento = 'victoria';
      }
    }

    if (estado.puertaAbierta) {
      const factor = 1 - Math.exp(-5.5 * delta);
      estado.aperturaActual = THREE.MathUtils.lerp(
        estado.aperturaActual,
        1,
        factor
      );
      const angulo = estado.aperturaActual * (Math.PI * 0.48);
      hojaIzq.rotation.y = angulo;
      hojaDer.rotation.y = -angulo;
      luzSalida.intensity = estado.aperturaActual * 8.0;
    }

    return evento;
  }

  return {
    estado,
    reiniciar,
    actualizar,
  };
}
