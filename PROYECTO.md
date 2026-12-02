# La cripta del guardián

## Descripción
Videojuego RPG de acción 3D low poly para navegador de ordenador. El jugador controla a un héroe que explora una sala de cripta iluminada por antorchas, combate contra esqueletos, recoge la llave y escapa por la puerta de salida.

## Características (v1)
- **Escenario**: Sala única de cripta low poly (`24 × 24`) con suelo de losas instanciadas, muros perimetrales (parapetos bajos en Sur y Este para no obstruir la cámara isométrica), 4 columnas octogonales y antorchas animadas con luz cálida parpadeante.
- **Cámara**: Cámara ortográfica isométrica que sigue al héroe con suavizado exponencial.
- **Héroe y controles**: Modelo compuesto por formas geométricas básicas con animación de brazos y piernas al andar, espada y escudo. Movimiento con `WASD` o `Flechas`, ataque en arco frontal con `Espacio` y `5` puntos de vida con barra visible.
- **Esqueletos (3)**: Patrullan rutas independientes; al detectar al héroe dentro de su `radioVision` lo persiguen; atacan cada `1` segundo dentro de `distanciaAtaque` restando `1` de vida por golpe; vuelven a patrullar si el héroe se aleja más del doble de `radioVision`; desaparecen al recibir `3` golpes (un único impacto por cada tajo de espada).
- **Objetivo**: Recoger la llave flotante (se refleja en el HUD) y llegar a la puerta norte para escapar (`¡Has escapado de la cripta!`). Si la vida llega a `0`, aparece `Has caído` con botón `Reintentar`.

## Tecnologías
- HTML5, CSS3 y JavaScript con módulos ES nativos (`type="module"`).
- Three.js `0.170.0` cargado desde CDN (jsDelivr) mediante `<script type="importmap">` en `index.html`.
- Audio de combate e interacción sintetizado de forma procedural con Web Audio API (sin archivos externos).
- Web estática compatible con GitHub Pages sin compilación ni servidor en tiempo de ejecución.

## Estructura de archivos
- `index.html`: Documento raíz con import map y HUD semántico.
- `css/estilos.css`: Estilos de interfaz, barra de vida, indicador de llave y pantallas de fin.
- `js/config.js`: Todos los parámetros ajustables (dimensiones, velocidades, vida, daño, radios, tiempos y posiciones).
- `js/escena.js`: Inicialización de Three.js, cámara isométrica, iluminación, sala, columnas, antorchas y colisiones.
- `js/jugador.js`: Modelo 3D del héroe, animaciones de marcha/ataque, gestión de vida e impactos.
- `js/enemigos.js`: Modelo 3D de los 3 esqueletos, máquina de estados (`patrulla` / `persecucion`), ataques y eliminación.
- `js/controles.js`: Lectura de teclado (`WASD`, `Flechas`, `Espacio`) mapeada al plano isométrico.
- `js/objetos.js`: Llave dorada sobre pedestal y puerta doble de salida con animación de apertura.
- `js/interfaz.js`: Actualización del HUD y modales de victoria/derrota con reinicio.
- `js/main.js`: Bucle principal, registro único de golpes, sonido procedural y ciclo de partida.
- `assets/icono.svg`: Icono SVG de la aplicación.

## Reglas técnicas del proyecto
1. HTML, CSS y JavaScript con módulos ES. Three.js cargado desde CDN con import map y versión fija (`0.170.0`).
2. Sitio web estático: sin React, TypeScript, npm, servidor ni compilación para el juego.
3. `index.html` en la raíz cargando directamente `css/estilos.css` y `js/main.js` con rutas relativas compatibles con GitHub Pages.
4. Organización estricta en `js/main.js`, `js/config.js`, `js/escena.js`, `js/jugador.js`, `js/enemigos.js`, `js/controles.js`, `js/objetos.js`, `js/interfaz.js` y `assets/`.
5. Todos los valores ajustables centralizados en `js/config.js`.
6. Mantener actualizados `PROYECTO.md` y `ESTADO.md`.
7. Sin claves de API ni funciones de Gemini dentro del juego.
8. Sin sistemas no solicitados (sin inventario, ni diálogos, ni niveles).
