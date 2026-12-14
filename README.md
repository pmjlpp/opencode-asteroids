# Asteroids

Clon del clásico arcade **Asteroids** implementado en canvas HTML5 puro, sin dependencias ni bundler.

## Descripción

Nave espacial en un campo de asteroides con envolvimiento de bordes (el espacio es toroidal). Destruye asteroides para sumar puntos: los grandes se parten en medianos, los medianos en pequeños. Incluye power-ups especiales y tipos de asteroides únicos como la estrella fugaz.

## Tecnologías

- **HTML5 Canvas** — renderizado 2D
- **JavaScript (ES6+)** — lógica del juego en un solo archivo `game.js`
- Sin frameworks, sin bundler, sin dependencias

## Cómo correr

Abre `index.html` directamente en el navegador (doble clic), o usa un servidor local:

```bash
npx serve .
```

Luego visita `http://localhost:3000`.

## Controles

| Tecla     | Acción     |
| --------- | ---------- |
| `←` `→`   | Rotar nave (elegir skin en el menú) |
| `↑`       | Propulsar  |
| `Espacio` | Disparar (aceptar en el menú) |
| `S`       | Abrir/cerrar menú de skins |
| `C`       | Cambiar skin rápidamente |
| `Enter` / `Esc` | Aceptar / cerrar el menú de skins |

## Puntuación

| Asteroide      | Puntos |
| -------------- | ------ |
| Grande         | 20     |
| Mediano        | 50     |
| Pequeño        | 100    |
| Estrella fugaz | 150    |

## Características

- 3 vidas con invencibilidad temporal al reaparecer (parpadeo)
- Asteroides se parten en fragmentos más pequeños al ser destruidos
- Partículas de explosión al destruir asteroides
- Power-ups al destruir asteroides (20%): **Velocidad** (V, empuje x2 por 5 s), **Triple disparo** (3, tres balas en línea por 5 s) y **Escudo** (S, protege de colisiones unos segundos)
- Estrella fugaz: aparece ocasionalmente, cruza rápido la pantalla y desaparece con el tiempo (no se divide)
- 4 skins para la nave (Clásica, Dardo, Delta y Rombo): cambia con `S` (menú con vista previa) o `C` (atajo rápido). La elección se recuerda entre partidas.
