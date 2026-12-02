import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CONFIG } from './config.js';

const _objetivoCamara = new THREE.Vector3();
const _posicionDeseadaCamara = new THREE.Vector3();

function detectarSoftwareWebGL() {
  const lienzo = document.createElement('canvas');
  const gl = lienzo.getContext('webgl2') || lienzo.getContext('webgl');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param) || '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function crearTexturaPiedra(baseHex, variacionHex, lineas, maxAnisotropia) {
  const tam = 256;
  const canvas = document.createElement('canvas');
  canvas.width = tam;
  canvas.height = tam;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, tam, tam);

  // Grano mineral sutil para dar relieve low-poly con textura orgánica
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * tam;
    const y = Math.random() * tam;
    const w = 2 + Math.random() * 8;
    const h = 2 + Math.random() * 6;
    ctx.fillStyle =
      Math.random() > 0.5 ? variacionHex : 'rgba(10, 8, 14, 0.22)';
    ctx.fillRect(x, y, w, h);
  }

  if (lineas) {
    ctx.strokeStyle = 'rgba(8, 6, 12, 0.55)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, tam - 4, tam - 4);
    ctx.beginPath();
    ctx.moveTo(0, tam * 0.5);
    ctx.lineTo(tam, tam * 0.5);
    ctx.moveTo(tam * 0.5, 0);
    ctx.lineTo(tam * 0.5, tam * 0.5);
    ctx.moveTo(tam * 0.25, tam * 0.5);
    ctx.lineTo(tam * 0.25, tam);
    ctx.stroke();
  }

  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = THREE.RepeatWrapping;
  textura.wrapT = THREE.RepeatWrapping;
  textura.anisotropy = maxAnisotropia;
  return textura;
}

export function crearEscena(contenedor) {
  const esSoftwareGl = detectarSoftwareWebGL();

  const probeCanvas = document.createElement('canvas');
  const soportaWebGL = Boolean(
    probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl')
  );
  if (!soportaWebGL) {
    return null;
  }

  const renderer = new THREE.WebGLRenderer({
    antialias: !esSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = CONFIG.render.exposicion;
  renderer.setPixelRatio(
    esSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  );
  renderer.setSize(contenedor.clientWidth, contenedor.clientHeight);
  renderer.shadowMap.enabled = !esSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  contenedor.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  escena.background = new THREE.Color(CONFIG.render.colorFondo);
  escena.fog = new THREE.FogExp2(
    CONFIG.render.colorNiebla,
    CONFIG.render.densidadNiebla
  );

  // Entorno PBR procedural para reflejos metálicos realistas en armas, llave y herrajes
  const pmrem = new THREE.PMREMGenerator(renderer);
  const entorno = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environment = entorno;
  escena.environmentIntensity = 0.42;
  pmrem.dispose();

  // Cámara ortográfica isométrica
  const aspecto = Math.max(contenedor.clientWidth / contenedor.clientHeight, 0.5);
  const frustum = CONFIG.camara.tamanoFrustum;
  const camara = new THREE.OrthographicCamera(
    (-frustum * aspecto) / 2,
    (frustum * aspecto) / 2,
    frustum / 2,
    -frustum / 2,
    CONFIG.camara.cercano,
    CONFIG.camara.lejano
  );
  camara.position.set(
    CONFIG.camara.offset.x,
    CONFIG.camara.offset.y,
    CONFIG.camara.offset.z
  );
  camara.lookAt(0, CONFIG.camara.alturaObjetivo, 0);

  // Iluminación: contraste frío ambiental + luz direccional lunar + antorchas cálidas
  const luzHemisferica = new THREE.HemisphereLight(0x6378a6, 0x1c1518, 0.9);
  escena.add(luzHemisferica);

  const luzDireccional = new THREE.DirectionalLight(0xd9e4ff, 0.85);
  luzDireccional.position.set(-10, 18, 8);
  luzDireccional.castShadow = !esSoftwareGl;
  luzDireccional.shadow.mapSize.width = 1024;
  luzDireccional.shadow.mapSize.height = 1024;
  luzDireccional.shadow.camera.near = 2;
  luzDireccional.shadow.camera.far = 48;
  const d = 16;
  luzDireccional.shadow.camera.left = -d;
  luzDireccional.shadow.camera.right = d;
  luzDireccional.shadow.camera.top = d;
  luzDireccional.shadow.camera.bottom = -d;
  luzDireccional.shadow.bias = -0.0005;
  luzDireccional.shadow.normalBias = 0.02;
  escena.add(luzDireccional);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const texturaSuelo = crearTexturaPiedra(
    '#2f2d38',
    'rgba(82, 78, 96, 0.25)',
    false,
    maxAniso
  );
  const texturaMuro = crearTexturaPiedra(
    '#34313d',
    'rgba(92, 86, 108, 0.24)',
    true,
    maxAniso
  );
  texturaMuro.repeat.set(3, 1.5);

  const materialBaseSuelo = new THREE.MeshStandardMaterial({
    color: 0x16141b,
    roughness: 0.95,
    metalness: 0.05,
  });
  const materialLosa = new THREE.MeshStandardMaterial({
    map: texturaSuelo,
    roughness: 0.88,
    metalness: 0.06,
  });
  const materialMuro = new THREE.MeshStandardMaterial({
    map: texturaMuro,
    roughness: 0.85,
    metalness: 0.08,
  });
  const materialMoldura = new THREE.MeshStandardMaterial({
    color: 0x25222c,
    roughness: 0.78,
    metalness: 0.14,
  });
  const materialHierro = new THREE.MeshStandardMaterial({
    color: 0x3b3d47,
    roughness: 0.42,
    metalness: 0.82,
  });

  // Base oscura bajo las losas (desplazada en Y para evitar z-fighting)
  const baseSuelo = new THREE.Mesh(
    new THREE.PlaneGeometry(CONFIG.sala.ancho + 6, CONFIG.sala.largo + 6),
    materialBaseSuelo
  );
  baseSuelo.rotation.x = -Math.PI / 2;
  baseSuelo.position.y = -0.05;
  baseSuelo.receiveShadow = true;
  escena.add(baseSuelo);

  // Suelo de losas instanciadas
  const tamLosa = CONFIG.sala.tamanoLosa;
  const cols = Math.round(CONFIG.sala.ancho / tamLosa);
  const filas = Math.round(CONFIG.sala.largo / tamLosa);
  const totalLosas = cols * filas;
  const geoLosa = new THREE.BoxGeometry(tamLosa - 0.08, 0.08, tamLosa - 0.08);
  const mallaLosas = new THREE.InstancedMesh(geoLosa, materialLosa, totalLosas);
  mallaLosas.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const colorLosa = new THREE.Color();
  let indice = 0;
  for (let ix = 0; ix < cols; ix++) {
    for (let iz = 0; iz < filas; iz++) {
      const px = -CONFIG.sala.ancho / 2 + tamLosa * 0.5 + ix * tamLosa;
      const pz = -CONFIG.sala.largo / 2 + tamLosa * 0.5 + iz * tamLosa;
      const alturaExtra = ((ix + iz) % 2 === 0 ? 0.01 : -0.005);
      dummy.position.set(px, -0.04 + alturaExtra, pz);
      dummy.rotation.set(0, ((ix * 7 + iz * 13) % 4) * (Math.PI / 2), 0);
      dummy.updateMatrix();
      mallaLosas.setMatrixAt(indice, dummy.matrix);

      const tono = 0.84 + ((ix * 19 + iz * 31) % 7) * 0.04;
      colorLosa.setRGB(tono, tono * 0.98, tono * 1.03);
      mallaLosas.setColorAt(indice, colorLosa);
      indice++;
    }
  }
  mallaLosas.instanceMatrix.needsUpdate = true;
  if (mallaLosas.instanceColor) mallaLosas.instanceColor.needsUpdate = true;
  mallaLosas.computeBoundingSphere();
  escena.add(mallaLosas);

  // Muros de la cripta (Norte y Oeste altos; Sur y Este bajos para no tapar la cámara isométrica)
  const construirMuros = () => {
    const grupoMuros = new THREE.Group();
    const mitadAncho = CONFIG.sala.ancho / 2;
    const mitadLargo = CONFIG.sala.largo / 2;
    const grosor = CONFIG.sala.grosorMuro;
    const hAlto = CONFIG.sala.alturaMuroAlto;
    const hBajo = CONFIG.sala.alturaMuroBajo;

    // Muro Norte (-Z) dividido en dos tramos para dejar hueco al arco de la puerta
    const anchoPuerta = CONFIG.objetos.puerta.ancho;
    const tramoNorte = (CONFIG.sala.ancho - anchoPuerta) / 2;

    const muroNorteIzq = new THREE.Mesh(
      new THREE.BoxGeometry(tramoNorte + grosor, hAlto, grosor),
      materialMuro
    );
    muroNorteIzq.position.set(
      -(anchoPuerta / 2 + tramoNorte / 2 + grosor / 2),
      hAlto / 2,
      -mitadLargo - grosor / 2
    );
    muroNorteIzq.castShadow = true;
    muroNorteIzq.receiveShadow = true;
    grupoMuros.add(muroNorteIzq);

    const muroNorteDer = new THREE.Mesh(
      new THREE.BoxGeometry(tramoNorte + grosor, hAlto, grosor),
      materialMuro
    );
    muroNorteDer.position.set(
      anchoPuerta / 2 + tramoNorte / 2 + grosor / 2,
      hAlto / 2,
      -mitadLargo - grosor / 2
    );
    muroNorteDer.castShadow = true;
    muroNorteDer.receiveShadow = true;
    grupoMuros.add(muroNorteDer);

    const dintelPuerta = new THREE.Mesh(
      new THREE.BoxGeometry(anchoPuerta + 0.4, hAlto - CONFIG.objetos.puerta.alto, grosor),
      materialMuro
    );
    dintelPuerta.position.set(
      0,
      CONFIG.objetos.puerta.alto + (hAlto - CONFIG.objetos.puerta.alto) / 2,
      -mitadLargo - grosor / 2
    );
    dintelPuerta.castShadow = true;
    dintelPuerta.receiveShadow = true;
    grupoMuros.add(dintelPuerta);

    // Cornisa superior del muro Norte
    const cornisaNorte = new THREE.Mesh(
      new THREE.BoxGeometry(CONFIG.sala.ancho + grosor * 2, 0.28, grosor + 0.24),
      materialMoldura
    );
    cornisaNorte.position.set(0, hAlto + 0.14, -mitadLargo - grosor / 2);
    grupoMuros.add(cornisaNorte);

    // Muro Oeste (-X) completo
    const muroOeste = new THREE.Mesh(
      new THREE.BoxGeometry(grosor, hAlto, CONFIG.sala.largo + grosor * 2),
      materialMuro
    );
    muroOeste.position.set(-mitadAncho - grosor / 2, hAlto / 2, 0);
    muroOeste.castShadow = true;
    muroOeste.receiveShadow = true;
    grupoMuros.add(muroOeste);

    const cornisaOeste = new THREE.Mesh(
      new THREE.BoxGeometry(grosor + 0.24, 0.28, CONFIG.sala.largo + grosor * 2),
      materialMoldura
    );
    cornisaOeste.position.set(-mitadAncho - grosor / 2, hAlto + 0.14, 0);
    grupoMuros.add(cornisaOeste);

    // Contrafuertes decorativos en muros altos
    for (const px of [-8.0, -3.5, 3.5, 8.0]) {
      const pilastra = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, hAlto, 0.3),
        materialMoldura
      );
      pilastra.position.set(px, hAlto / 2, -mitadLargo + 0.05);
      pilastra.receiveShadow = true;
      grupoMuros.add(pilastra);
    }
    for (const pz of [-6.0, 0.0, 6.0]) {
      const pilastra = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, hAlto, 0.55),
        materialMoldura
      );
      pilastra.position.set(-mitadAncho + 0.05, hAlto / 2, pz);
      pilastra.receiveShadow = true;
      grupoMuros.add(pilastra);
    }

    // Muros Sur (+Z) y Este (+X) como parapetos bajos para vista isométrica despejada
    const muroSur = new THREE.Mesh(
      new THREE.BoxGeometry(CONFIG.sala.ancho + grosor * 2, hBajo, grosor),
      materialMuro
    );
    muroSur.position.set(0, hBajo / 2, mitadLargo + grosor / 2);
    muroSur.receiveShadow = true;
    grupoMuros.add(muroSur);

    const remateSur = new THREE.Mesh(
      new THREE.BoxGeometry(CONFIG.sala.ancho + grosor * 2, 0.16, grosor + 0.18),
      materialMoldura
    );
    remateSur.position.set(0, hBajo + 0.08, mitadLargo + grosor / 2);
    grupoMuros.add(remateSur);

    const muroEste = new THREE.Mesh(
      new THREE.BoxGeometry(grosor, hBajo, CONFIG.sala.largo + grosor * 2),
      materialMuro
    );
    muroEste.position.set(mitadAncho + grosor / 2, hBajo / 2, 0);
    muroEste.receiveShadow = true;
    grupoMuros.add(muroEste);

    const remateEste = new THREE.Mesh(
      new THREE.BoxGeometry(grosor + 0.18, 0.16, CONFIG.sala.largo + grosor * 2),
      materialMoldura
    );
    remateEste.position.set(mitadAncho + grosor / 2, hBajo + 0.08, 0);
    grupoMuros.add(remateEste);

    escena.add(grupoMuros);
  };
  construirMuros();

  // Columnas compuestas low poly
  const construirColumnas = () => {
    for (const col of CONFIG.sala.columnas) {
      const grupoCol = new THREE.Group();
      grupoCol.position.set(col.x, 0, col.z);

      // Plinto inferior
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(col.radio * 1.05, col.radio * 1.12, 0.42, 8),
        materialMoldura
      );
      base.position.y = 0.21;
      base.castShadow = true;
      base.receiveShadow = true;
      grupoCol.add(base);

      // Fuste octogonal
      const fuste = new THREE.Mesh(
        new THREE.CylinderGeometry(col.radio * 0.78, col.radio * 0.85, col.altura - 0.85, 8),
        materialMuro
      );
      fuste.position.y = 0.42 + (col.altura - 0.85) / 2;
      fuste.castShadow = true;
      fuste.receiveShadow = true;
      grupoCol.add(fuste);

      // Aro de hierro forjado
      const aro = new THREE.Mesh(
        new THREE.CylinderGeometry(col.radio * 0.86, col.radio * 0.86, 0.14, 8),
        materialHierro
      );
      aro.position.y = 1.65;
      grupoCol.add(aro);

      // Capitel superior
      const capitel = new THREE.Mesh(
        new THREE.CylinderGeometry(col.radio * 1.12, col.radio * 0.84, 0.45, 8),
        materialMoldura
      );
      capitel.position.y = col.altura - 0.225;
      capitel.castShadow = true;
      capitel.receiveShadow = true;
      grupoCol.add(capitel);

      escena.add(grupoCol);
    }
  };
  construirColumnas();

  // Antorchas de pared con fuego animado y partículas ascendentes
  const antorchasAnimadas = [];
  const matMadera = new THREE.MeshStandardMaterial({
    color: 0x4b3121,
    roughness: 0.9,
    metalness: 0.05,
  });
  const matLlamaExt = new THREE.MeshBasicMaterial({ color: 0xff6a1a });
  const matLlamaInt = new THREE.MeshBasicMaterial({ color: 0xffdf6b });

  CONFIG.sala.antorchas.forEach((def, idx) => {
    const grupoAnt = new THREE.Group();
    grupoAnt.position.set(def.x, def.y, def.z);
    grupoAnt.rotation.y = def.rotacionY;

    // Soporte de hierro en muro
    const placa = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.34, 0.08),
      materialHierro
    );
    placa.position.set(0, -0.1, 0.04);
    grupoAnt.add(placa);

    const brazo = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.08, 0.34),
      materialHierro
    );
    brazo.position.set(0, -0.08, 0.2);
    grupoAnt.add(brazo);

    const mango = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.035, 0.56, 6),
      matMadera
    );
    mango.position.set(0, 0.06, 0.36);
    mango.rotation.x = 0.22;
    grupoAnt.add(mango);

    const cazoleta = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.06, 0.14, 6),
      materialHierro
    );
    cazoleta.position.set(0, 0.33, 0.42);
    grupoAnt.add(cazoleta);

    const llamaExt = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      matLlamaExt
    );
    llamaExt.position.set(0, 0.49, 0.42);
    llamaExt.scale.set(0.85, 1.55, 0.85);
    grupoAnt.add(llamaExt);

    const llamaInt = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.095, 0),
      matLlamaInt
    );
    llamaInt.position.set(0, 0.47, 0.42);
    llamaInt.scale.set(0.75, 1.35, 0.75);
    grupoAnt.add(llamaInt);

    const luz = new THREE.PointLight(
      CONFIG.sala.luzAntorcha.color,
      CONFIG.sala.luzAntorcha.intensidadBase,
      CONFIG.sala.luzAntorcha.distancia,
      CONFIG.sala.luzAntorcha.decaimiento
    );
    luz.position.set(0, 0.58, 0.56);
    grupoAnt.add(luz);

    // Chispas ascendentes ligeras
    const chispas = [];
    for (let c = 0; c < 3; c++) {
      const chispa = new THREE.Mesh(
        new THREE.BoxGeometry(0.04, 0.04, 0.04),
        matLlamaInt
      );
      chispa.position.set(0, 0.52 + c * 0.18, 0.42);
      grupoAnt.add(chispa);
      chispas.push({
        malla: chispa,
        fase: idx * 1.3 + c * 2.1,
      });
    }

    escena.add(grupoAnt);
    antorchasAnimadas.push({
      luz,
      llamaExt,
      llamaInt,
      chispas,
      fase: idx * 1.7,
    });
  });

  function actualizarCamara(delta, objetivoPos, instantaneo = false) {
    _objetivoCamara.set(
      objetivoPos.x,
      CONFIG.camara.alturaObjetivo,
      objetivoPos.z
    );
    _posicionDeseadaCamara.set(
      objetivoPos.x + CONFIG.camara.offset.x,
      CONFIG.camara.offset.y,
      objetivoPos.z + CONFIG.camara.offset.z
    );

    if (instantaneo) {
      camara.position.copy(_posicionDeseadaCamara);
    } else {
      const factor = 1 - Math.exp(-CONFIG.camara.suavizado * delta);
      camara.position.lerp(_posicionDeseadaCamara, factor);
    }
    camara.lookAt(
      camara.position.x - CONFIG.camara.offset.x,
      CONFIG.camara.alturaObjetivo,
      camara.position.z - CONFIG.camara.offset.z
    );
  }

  function resolverColisiones(posicion, radio) {
    const limiteX = CONFIG.sala.ancho / 2 - radio;
    const limiteZ = CONFIG.sala.largo / 2 - radio;

    if (posicion.x < -limiteX) posicion.x = -limiteX;
    if (posicion.x > limiteX) posicion.x = limiteX;
    if (posicion.z < -limiteZ) posicion.z = -limiteZ;
    if (posicion.z > limiteZ) posicion.z = limiteZ;

    for (const col of CONFIG.sala.columnas) {
      const dx = posicion.x - col.x;
      const dz = posicion.z - col.z;
      const distMin = radio + col.radio;
      const distSq = dx * dx + dz * dz;

      if (distSq < distMin * distMin) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const empuje = distMin - dist;
          posicion.x += (dx / dist) * empuje;
          posicion.z += (dz / dist) * empuje;
        } else {
          posicion.z += distMin;
        }
      }
    }

    // Reasegurar límites de muros tras empuje de columnas cercanas
    if (posicion.x < -limiteX) posicion.x = -limiteX;
    if (posicion.x > limiteX) posicion.x = limiteX;
    if (posicion.z < -limiteZ) posicion.z = -limiteZ;
    if (posicion.z > limiteZ) posicion.z = limiteZ;
  }

  function actualizarEscena(tiempoTranscurrido) {
    const base = CONFIG.sala.luzAntorcha.intensidadBase;
    const amp = CONFIG.sala.luzAntorcha.amplitudParpadeo;

    for (const ant of antorchasAnimadas) {
      const onda =
        Math.sin(tiempoTranscurrido * 7.5 + ant.fase) * 0.55 +
        Math.sin(tiempoTranscurrido * 13.2 + ant.fase * 1.7) * 0.35 +
        Math.cos(tiempoTranscurrido * 21.0 + ant.fase * 0.5) * 0.1;

      ant.luz.intensity = base + onda * amp;

      const escalaY = 1.45 + onda * 0.25;
      const escalaXZ = 0.85 - onda * 0.06;
      ant.llamaExt.scale.set(escalaXZ, escalaY, escalaXZ);
      ant.llamaExt.rotation.y = tiempoTranscurrido * 2.5 + ant.fase;
      ant.llamaInt.scale.set(escalaXZ * 0.85, escalaY * 0.85, escalaXZ * 0.85);

      for (const c of ant.chispas) {
        const progreso = (tiempoTranscurrido * 0.9 + c.fase) % 1;
        c.malla.position.y = 0.5 + progreso * 0.55;
        c.malla.position.x = Math.sin(progreso * 8 + c.fase) * 0.06;
        const escala = (1 - progreso) * 0.9 + 0.1;
        c.malla.scale.setScalar(escala);
      }
    }
  }

  function redimensionar() {
    const ancho = contenedor.clientWidth;
    const alto = Math.max(contenedor.clientHeight, 1);
    const nuevoAspecto = ancho / alto;
    const f = CONFIG.camara.tamanoFrustum;
    camara.left = (-f * nuevoAspecto) / 2;
    camara.right = (f * nuevoAspecto) / 2;
    camara.top = f / 2;
    camara.bottom = -f / 2;
    camara.updateProjectionMatrix();
    renderer.setSize(ancho, alto);
  }

  return {
    escena,
    camara,
    renderer,
    esSoftwareGl,
    actualizarCamara,
    actualizarEscena,
    resolverColisiones,
    redimensionar,
  };
}
