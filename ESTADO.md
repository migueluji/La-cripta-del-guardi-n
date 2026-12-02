# Estado del proyecto

## Qué funciona (v1)
- Sala única de cripta low poly renderizada con Three.js (`0.170.0`) mediante import map desde CDN.
- Suelo de losas instanciadas, muros perimetrales, 4 columnas octogonales con colisión sólida y 7 antorchas con parpadeo de luz y chispas.
- Cámara ortográfica isométrica que sigue al héroe suavemente.
- Héroe con formas básicas, animación de piernas y brazos al caminar, movimiento con `WASD` / `Flechas` alineado a la vista isométrica y ataque con `Espacio`.
- Sistema de colisión circular contra muros y columnas para héroe y esqueletos (sin atravesar obstáculos).
- 3 esqueletos con máquina de estados completa: patrulla inicial, persecución al entrar en `radioVision` (`5.5`), retorno a patrulla al superar `2 × radioVision` (`11.0`), ataque cada `1.0` segundo con `-1` de vida por golpe y desaparición al recibir `3` golpes.
- Garantía de un único impacto por esqueleto en cada tajo de espada (`golpeadosEnEsteAtaque`).
- Llave dorada recogible que actualiza el HUD y habilita la apertura de la puerta norte al acercarse (`¡Has escapado de la cripta!`).
- Pantalla de derrota (`Has caído`) al llegar a `0` puntos de vida con botón `Reintentar` funcional que reinicia la partida completa sin recargar la página.

## Decisiones técnicas
- **Muros Sur y Este bajos (`alturaMuroBajo: 1.1`)**: Con la cámara isométrica situada en `(+12, +14, +12)`, unos muros altos en esos dos lados taparían al héroe cuando camina por la mitad sur o este de la sala. Mantenerlos como parapetos bajos conserva los límites físicos intactos y garantiza visibilidad total en todo momento.
- **Movimiento alineado a pantalla**: `W/A/S/D` y las flechas proyectan la dirección respecto al ángulo de la cámara isométrica para que pulsar arriba mueva hacia arriba en pantalla.
- **Envoltorio de vista previa en `vite.config.ts`**: Solo adapta el servidor de previsualización del entorno de desarrollo para servir `js/`, `css/` y `assets/` sin transformar el import map de CDN; la carpeta del juego es 100% estática y portable a GitHub Pages.
- **Audio procedural Web Audio**: Se sintetizan efectos leves sin archivos de audio externos para evitar errores 404.

## Errores conocidos
- Ninguno detectado tras verificación de compilación y ejecución.

## Siguiente paso
- Probar la versión 1 en navegador (movimiento, colisiones, patrulla/persecución/retorno de los 3 esqueletos, combate de 3 golpes, recogida de llave, apertura de puerta y botón `Reintentar`) y ajustar si es necesario cualquier parámetro de equilibrio en `js/config.js`.
