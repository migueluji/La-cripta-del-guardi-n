export const CONFIG = {
  sala: {
    ancho: 24,
    largo: 24,
    alturaMuroAlto: 4.2,
    alturaMuroBajo: 1.1,
    grosorMuro: 0.8,
    tamanoLosa: 2.0,
    columnas: [
      { x: -5.5, z: -4.5, radio: 0.72, altura: 4.2 },
      { x: 5.5, z: -4.5, radio: 0.72, altura: 4.2 },
      { x: -5.5, z: 4.5, radio: 0.72, altura: 4.2 },
      { x: 5.5, z: 4.5, radio: 0.72, altura: 4.2 },
    ],
    antorchas: [
      { x: -8.0, y: 2.5, z: -11.78, rotacionY: 0 },
      { x: -3.2, y: 2.5, z: -11.78, rotacionY: 0 },
      { x: 3.2, y: 2.5, z: -11.78, rotacionY: 0 },
      { x: 8.0, y: 2.5, z: -11.78, rotacionY: 0 },
      { x: -11.78, y: 2.5, z: -6.0, rotacionY: Math.PI / 2 },
      { x: -11.78, y: 2.5, z: 0.0, rotacionY: Math.PI / 2 },
      { x: -11.78, y: 2.5, z: 6.0, rotacionY: Math.PI / 2 },
    ],
    luzAntorcha: {
      color: 0xff8a36,
      intensidadBase: 7.5,
      distancia: 13.5,
      decaimiento: 1.7,
      amplitudParpadeo: 1.35,
    },
  },

  camara: {
    tamanoFrustum: 13.5,
    offset: { x: 12, y: 14, z: 12 },
    alturaObjetivo: 0.9,
    suavizado: 8.0,
    cercano: 0.5,
    lejano: 80,
  },

  render: {
    colorFondo: 0x0d0b10,
    colorNiebla: 0x0d0b10,
    densidadNiebla: 0.014,
    exposicion: 1.12,
  },

  jugador: {
    posicionInicial: { x: 0, z: 8.8 },
    radioColision: 0.46,
    velocidad: 5.6,
    velocidadRotacion: 14.0,
    vidaMaxima: 5,
    danoAtaque: 1,
    alcanceAtaque: 2.25,
    anguloAtaque: Math.PI * 0.78,
    duracionAtaque: 0.26,
    enfriamientoAtaque: 0.42,
    duracionFlashDano: 0.28,
    amplitudPaso: 0.65,
    frecuenciaPaso: 11.0,
  },

  esqueletos: {
    cantidad: 3,
    vidaMaxima: 3,
    radioColision: 0.44,
    velocidadPatrulla: 1.85,
    velocidadPersecucion: 3.25,
    velocidadRotacion: 10.0,
    radioVision: 5.5,
    multiplicadorAbandono: 2.0,
    distanciaAtaque: 1.65,
    intervaloAtaque: 1.0,
    primerRetrasoAtaque: 0.72,
    danoAtaque: 1,
    pausaPatrulla: 0.45,
    duracionMuerte: 0.35,
    duracionFlashDano: 0.2,
    fuerzaEmpuje: 2.4,
    configuracionIndividual: [
      {
        id: 1,
        inicio: { x: -7.8, z: 1.5 },
        ruta: [
          { x: -8.5, z: 3.0 },
          { x: -8.2, z: -5.8 },
        ],
      },
      {
        id: 2,
        inicio: { x: 0.0, z: -2.0 },
        ruta: [
          { x: -3.2, z: -2.0 },
          { x: 3.2, z: -2.0 },
        ],
      },
      {
        id: 3,
        inicio: { x: 7.8, z: -3.5 },
        ruta: [
          { x: 8.6, z: 2.2 },
          { x: 7.8, z: -7.5 },
        ],
      },
    ],
  },

  objetos: {
    llave: {
      x: 8.6,
      z: -8.4,
      alturaBase: 0.9,
      radioRecogida: 1.05,
      velocidadGiro: 1.9,
      amplitudFlotacion: 0.14,
    },
    puerta: {
      x: 0.0,
      z: -11.9,
      ancho: 2.6,
      alto: 3.4,
      radioInteraccion: 1.85,
    },
  },
};
