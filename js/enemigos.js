import * as THREE from 'three';
import { CONFIG } from './config.js';

const ESTADO = {
  PATRULLA: 'patrulla',
  PERSECUCION: 'persecucion',
};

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
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.48)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, tam, tam);

  const tex = new THREE.CanvasTexture(canvas);
  const malla = new THREE.Mesh(
    new THREE.PlaneGeometry(radio * 2.3, radio * 2.3),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
    })
  );
  malla.rotation.x = -Math.PI / 2;
  malla.position.y = 0.016;
  return malla;
}

function construirModeloEsqueleto(matHueso, matTela, matHierroOxido, matOjos) {
  const grupo = new THREE.Group();
  grupo.add(crearSombraContacto(CONFIG.esqueletos.radioColision));

  const cuerpo = new THREE.Group();
  grupo.add(cuerpo);

  function crearPierna(offsetX) {
    const pivote = new THREE.Group();
    pivote.position.set(offsetX, 0.64, 0);

    const hueso = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.05, 0.56, 6),
      matHueso
    );
    hueso.position.y = -0.28;
    hueso.castShadow = true;
    pivote.add(hueso);

    const pie = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.09, 0.22),
      matHueso
    );
    pie.position.set(0, -0.59, 0.04);
    pie.castShadow = true;
    pivote.add(pie);

    return pivote;
  }

  const piernaIzq = crearPierna(-0.13);
  const piernaDer = crearPierna(0.13);
  cuerpo.add(piernaIzq, piernaDer);

  const torso = new THREE.Group();
  torso.position.y = 0.64;
  cuerpo.add(torso);

  const pelvis = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.14, 0.2),
    matHueso
  );
  pelvis.position.y = 0.05;
  torso.add(pelvis);

  const taparrabo = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.28, 0.22),
    matTela
  );
  taparrabo.position.y = -0.06;
  torso.add(taparrabo);

  const columna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.52, 6),
    matHueso
  );
  columna.position.y = 0.36;
  torso.add(columna);

  // Costillas escalonadas
  for (let i = 0; i < 3; i++) {
    const costilla = new THREE.Mesh(
      new THREE.BoxGeometry(0.42 - i * 0.04, 0.07, 0.24),
      matHueso
    );
    costilla.position.y = 0.27 + i * 0.12;
    costilla.castShadow = true;
    torso.add(costilla);
  }

  const hombreras = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.09, 0.22),
    matHueso
  );
  hombreras.position.y = 0.6;
  torso.add(hombreras);

  // Cráneo con mandíbula y ojos brillantes según estado
  const cabeza = new THREE.Group();
  cabeza.position.y = 0.68;
  torso.add(cabeza);

  const craneo = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.3, 0.32),
    matHueso
  );
  craneo.position.y = 0.19;
  craneo.castShadow = true;
  cabeza.add(craneo);

  const mandibula = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.1, 0.24),
    matHueso
  );
  mandibula.position.set(0, 0.03, 0.03);
  cabeza.add(mandibula);

  const ojoIzq = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 0.055, 0.04),
    matOjos
  );
  ojoIzq.position.set(-0.07, 0.19, 0.16);
  const ojoDer = ojoIzq.clone();
  ojoDer.position.x = 0.07;
  cabeza.add(ojoIzq, ojoDer);

  // Brazos
  const brazoIzq = new THREE.Group();
  brazoIzq.position.set(-0.34, 0.57, 0);
  torso.add(brazoIzq);
  const huesoBrazoIzq = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.04, 0.48, 6),
    matHueso
  );
  huesoBrazoIzq.position.y = -0.24;
  huesoBrazoIzq.castShadow = true;
  brazoIzq.add(huesoBrazoIzq);

  const brazoDer = new THREE.Group();
  brazoDer.position.set(0.34, 0.57, 0);
  torso.add(brazoDer);
  const huesoBrazoDer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.04, 0.48, 6),
    matHueso
  );
  huesoBrazoDer.position.y = -0.24;
  huesoBrazoDer.castShadow = true;
  brazoDer.add(huesoBrazoDer);

  // Espada oxidada del esqueleto
  const arma = new THREE.Group();
  arma.position.set(0, -0.46, 0.08);
  arma.rotation.x = Math.PI / 2 - 0.15;
  const mangoArma = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.18, 6),
    matTela
  );
  const hojaArma = new THREE.Mesh(
    new THREE.BoxGeometry(0.07, 0.58, 0.03),
    matHierroOxido
  );
  hojaArma.position.y = 0.36;
  hojaArma.castShadow = true;
  arma.add(mangoArma, hojaArma);
  brazoDer.add(arma);

  // Indicador minimalista de 3 golpes sobre la cabeza (solo visible tras recibir daño)
  const barraGrupo = new THREE.Group();
  barraGrupo.position.y = 2.05;
  barraGrupo.visible = false;
  const pips = [];
  for (let i = 0; i < CONFIG.esqueletos.vidaMaxima; i++) {
    const pip = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.06, 0.04),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    pip.position.x = (i - 1) * 0.2;
    barraGrupo.add(pip);
    pips.push(pip);
  }
  grupo.add(barraGrupo);

  return {
    grupo,
    cuerpo,
    torso,
    piernaIzq,
    piernaDer,
    brazoIzq,
    brazoDer,
    barraGrupo,
    pips,
  };
}

export function crearEsqueletos(escena) {
  const lista = [];

  for (const def of CONFIG.esqueletos.configuracionIndividual) {
    const matHueso = new THREE.MeshStandardMaterial({
      color: 0xd9d2c5,
      roughness: 0.72,
      metalness: 0.05,
    });
    const matTela = new THREE.MeshStandardMaterial({
      color: 0x2a3338,
      roughness: 0.9,
      metalness: 0.04,
    });
    const matHierroOxido = new THREE.MeshStandardMaterial({
      color: 0x6b5349,
      roughness: 0.62,
      metalness: 0.65,
    });
    const matOjos = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

    const modelo = construirModeloEsqueleto(
      matHueso,
      matTela,
      matHierroOxido,
      matOjos
    );
    escena.add(modelo.grupo);

    lista.push({
      id: def.id,
      def,
      ...modelo,
      matHueso,
      matOjos,
      estadoIA: ESTADO.PATRULLA,
      vida: CONFIG.esqueletos.vidaMaxima,
      eliminado: false,
      muriendo: false,
      tiempoMuerte: 0,
      indiceRuta: 0,
      pausaRestante: 0,
      temporizadorAtaque: CONFIG.esqueletos.primerRetrasoAtaque,
      tiempoAnimAtaque: 0,
      tiempoFlashDano: 0,
      fasePaso: def.id * 1.4,
      empujeX: 0,
      empujeZ: 0,
    });
  }

  function actualizarBarraPips(esq) {
    if (esq.vida < CONFIG.esqueletos.vidaMaxima && esq.vida > 0) {
      esq.barraGrupo.visible = true;
      for (let i = 0; i < esq.pips.length; i++) {
        esq.pips[i].material.color.setHex(i < esq.vida ? 0xef4444 : 0x332d3a);
      }
    } else {
      esq.barraGrupo.visible = false;
    }
  }

  function reiniciar() {
    for (const esq of lista) {
      esq.grupo.visible = true;
      esq.grupo.position.set(esq.def.inicio.x, 0, esq.def.inicio.z);
      esq.grupo.rotation.set(0, 0, 0);
      esq.cuerpo.position.set(0, 0, 0);
      esq.cuerpo.rotation.set(0, 0, 0);
      esq.cuerpo.scale.setScalar(1);
      esq.piernaIzq.rotation.set(0, 0, 0);
      esq.piernaDer.rotation.set(0, 0, 0);
      esq.brazoIzq.rotation.set(0, 0, 0);
      esq.brazoDer.rotation.set(0, 0, 0);
      esq.matHueso.emissive.setRGB(0, 0, 0);
      esq.matOjos.color.setHex(0xf59e0b);

      esq.estadoIA = ESTADO.PATRULLA;
      esq.vida = CONFIG.esqueletos.vidaMaxima;
      esq.eliminado = false;
      esq.muriendo = false;
      esq.tiempoMuerte = 0;
      esq.indiceRuta = 0;
      esq.pausaRestante = 0;
      esq.temporizadorAtaque = CONFIG.esqueletos.primerRetrasoAtaque;
      esq.tiempoAnimAtaque = 0;
      esq.tiempoFlashDano = 0;
      esq.empujeX = 0;
      esq.empujeZ = 0;
      actualizarBarraPips(esq);
    }
  }

  reiniciar();

  function recibirGolpe(esq, dano, posAtacante) {
    if (esq.eliminado || esq.muriendo) return false;

    esq.vida = Math.max(0, esq.vida - dano);
    esq.tiempoFlashDano = CONFIG.esqueletos.duracionFlashDano;

    // Al recibir un golpe mientras patrullaba, pasa a perseguir al héroe
    if (esq.estadoIA === ESTADO.PATRULLA) {
      esq.estadoIA = ESTADO.PERSECUCION;
      esq.matOjos.color.setHex(0xef4444);
    }

    const dx = esq.grupo.position.x - posAtacante.x;
    const dz = esq.grupo.position.z - posAtacante.z;
    const dist = Math.hypot(dx, dz) || 1;
    esq.empujeX = (dx / dist) * CONFIG.esqueletos.fuerzaEmpuje;
    esq.empujeZ = (dz / dist) * CONFIG.esqueletos.fuerzaEmpuje;

    actualizarBarraPips(esq);

    if (esq.vida <= 0) {
      esq.muriendo = true;
      esq.tiempoMuerte = CONFIG.esqueletos.duracionMuerte;
      esq.barraGrupo.visible = false;
    }
    return true;
  }

  function girarHacia(esq, dx, dz, delta) {
    const angulo = Math.atan2(dx, dz);
    let diff = angulo - esq.grupo.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const factor = 1 - Math.exp(-CONFIG.esqueletos.velocidadRotacion * delta);
    esq.grupo.rotation.y += diff * factor;
  }

  function actualizar(
    delta,
    jugadorPos,
    jugadorMuerto,
    resolverColisiones,
    alAtacarJugador,
    camara
  ) {
    const radioVision = CONFIG.esqueletos.radioVision;
    const radioAbandono = radioVision * CONFIG.esqueletos.multiplicadorAbandono;

    for (const esq of lista) {
      if (esq.eliminado) continue;

      if (esq.tiempoFlashDano > 0) {
        esq.tiempoFlashDano = Math.max(0, esq.tiempoFlashDano - delta);
        const f = esq.tiempoFlashDano / CONFIG.esqueletos.duracionFlashDano;
        esq.matHueso.emissive.setRGB(f * 0.9, f * 0.25, f * 0.25);
      } else {
        esq.matHueso.emissive.setRGB(0, 0, 0);
      }

      if (esq.muriendo) {
        esq.tiempoMuerte = Math.max(0, esq.tiempoMuerte - delta);
        const progreso = 1 - esq.tiempoMuerte / CONFIG.esqueletos.duracionMuerte;
        esq.cuerpo.rotation.x = progreso * (Math.PI / 2);
        esq.cuerpo.scale.setScalar(Math.max(0.01, 1 - progreso * 0.65));
        if (esq.tiempoMuerte <= 0) {
          esq.eliminado = true;
          esq.grupo.visible = false;
        }
        continue;
      }

      // Aplicar empuje residual tras golpe
      if (Math.abs(esq.empujeX) > 0.02 || Math.abs(esq.empujeZ) > 0.02) {
        esq.grupo.position.x += esq.empujeX * delta;
        esq.grupo.position.z += esq.empujeZ * delta;
        const amort = Math.exp(-10 * delta);
        esq.empujeX *= amort;
        esq.empujeZ *= amort;
        resolverColisiones(esq.grupo.position, CONFIG.esqueletos.radioColision);
      }

      const dxJug = jugadorPos.x - esq.grupo.position.x;
      const dzJug = jugadorPos.z - esq.grupo.position.z;
      const distJug = Math.hypot(dxJug, dzJug);

      // Transiciones de estado según reglas
      if (jugadorMuerto) {
        if (esq.estadoIA !== ESTADO.PATRULLA) {
          esq.estadoIA = ESTADO.PATRULLA;
          esq.matOjos.color.setHex(0xf59e0b);
        }
      } else if (esq.estadoIA === ESTADO.PATRULLA) {
        if (distJug <= radioVision) {
          esq.estadoIA = ESTADO.PERSECUCION;
          esq.temporizadorAtaque = CONFIG.esqueletos.primerRetrasoAtaque;
          esq.matOjos.color.setHex(0xef4444);
        }
      } else if (esq.estadoIA === ESTADO.PERSECUCION) {
        if (distJug > radioAbandono) {
          esq.estadoIA = ESTADO.PATRULLA;
          esq.temporizadorAtaque = CONFIG.esqueletos.primerRetrasoAtaque;
          esq.matOjos.color.setHex(0xf59e0b);
        }
      }

      let moviendose = false;

      if (esq.estadoIA === ESTADO.PATRULLA) {
        if (esq.pausaRestante > 0) {
          esq.pausaRestante = Math.max(0, esq.pausaRestante - delta);
        } else {
          const destino = esq.def.ruta[esq.indiceRuta];
          const dx = destino.x - esq.grupo.position.x;
          const dz = destino.z - esq.grupo.position.z;
          const dist = Math.hypot(dx, dz);

          if (dist < 0.25) {
            esq.indiceRuta = (esq.indiceRuta + 1) % esq.def.ruta.length;
            esq.pausaRestante = CONFIG.esqueletos.pausaPatrulla;
          } else {
            const nx = dx / dist;
            const nz = dz / dist;
            esq.grupo.position.x +=
              nx * CONFIG.esqueletos.velocidadPatrulla * delta;
            esq.grupo.position.z +=
              nz * CONFIG.esqueletos.velocidadPatrulla * delta;
            girarHacia(esq, nx, nz, delta);
            moviendose = true;
          }
        }
      } else {
        // Estado PERSECUCION
        if (distJug > 0.001) {
          girarHacia(esq, dxJug / distJug, dzJug / distJug, delta);
        }

        if (distJug <= CONFIG.esqueletos.distanciaAtaque) {
          esq.temporizadorAtaque += delta;
          if (esq.temporizadorAtaque >= CONFIG.esqueletos.intervaloAtaque) {
            esq.temporizadorAtaque -= CONFIG.esqueletos.intervaloAtaque;
            esq.tiempoAnimAtaque = 0.28;
            alAtacarJugador(CONFIG.esqueletos.danoAtaque);
          }
        } else {
          const nx = dxJug / (distJug || 1);
          const nz = dzJug / (distJug || 1);
          esq.grupo.position.x +=
            nx * CONFIG.esqueletos.velocidadPersecucion * delta;
          esq.grupo.position.z +=
            nz * CONFIG.esqueletos.velocidadPersecucion * delta;
          moviendose = true;
          // Reinicia parcialmente la cadencia al salir de distancia de ataque
          esq.temporizadorAtaque = Math.min(
            esq.temporizadorAtaque,
            CONFIG.esqueletos.primerRetrasoAtaque
          );
        }
      }

      // Separación suave entre esqueletos vivos para no solaparse
      for (const otro of lista) {
        if (otro === esq || otro.eliminado || otro.muriendo) continue;
        const sx = esq.grupo.position.x - otro.grupo.position.x;
        const sz = esq.grupo.position.z - otro.grupo.position.z;
        const distS = Math.hypot(sx, sz);
        const minSep = CONFIG.esqueletos.radioColision * 2.1;
        if (distS > 0.0001 && distS < minSep) {
          const empuje = (minSep - distS) * 0.5;
          esq.grupo.position.x += (sx / distS) * empuje;
          esq.grupo.position.z += (sz / distS) * empuje;
        }
      }

      resolverColisiones(esq.grupo.position, CONFIG.esqueletos.radioColision);

      // Animación de marcha o reposo
      if (moviendose) {
        esq.fasePaso += delta * 9.5;
        const osc = Math.sin(esq.fasePaso) * 0.55;
        esq.piernaIzq.rotation.x = osc;
        esq.piernaDer.rotation.x = -osc;
        esq.brazoIzq.rotation.x = -osc * 0.6;
        if (esq.tiempoAnimAtaque <= 0) {
          esq.brazoDer.rotation.x = osc * 0.5 - 0.3;
        }
        esq.cuerpo.position.y = Math.abs(Math.sin(esq.fasePaso)) * 0.05;
      } else {
        const factor = 1 - Math.exp(-12 * delta);
        esq.piernaIzq.rotation.x *= 1 - factor;
        esq.piernaDer.rotation.x *= 1 - factor;
        esq.brazoIzq.rotation.x *= 1 - factor;
        esq.cuerpo.position.y *= 1 - factor;
      }

      // Animación de golpe del esqueleto
      if (esq.tiempoAnimAtaque > 0) {
        esq.tiempoAnimAtaque = Math.max(0, esq.tiempoAnimAtaque - delta);
        const p = 1 - esq.tiempoAnimAtaque / 0.28;
        esq.brazoDer.rotation.x = -1.6 + Math.sin(p * Math.PI) * 1.4;
      } else if (!moviendose) {
        const factor = 1 - Math.exp(-12 * delta);
        esq.brazoDer.rotation.x = THREE.MathUtils.lerp(
          esq.brazoDer.rotation.x,
          -0.35,
          factor
        );
      }

      // Orientar los pips de vida hacia la cámara isométrica
      if (esq.barraGrupo.visible && camara) {
        esq.barraGrupo.quaternion.copy(camara.quaternion);
      }
    }
  }

  return {
    lista,
    reiniciar,
    recibirGolpe,
    actualizar,
  };
}
