# Ejercicio 2 — Escena 3D Interactiva: Salón Barroco

## Propósito

Construir una escena 3D interactiva ambientada en un **salón barroco** (palacio, candelabros, cortinas de terciopelo, bailarines), cumpliendo todos los requerimientos del enunciado: jerarquía de objetos, materiales PBR, iluminación temática, animaciones, interacción entre elementos e interacción del usuario.

## Tema elegido

**Entorno barroco** — Salón de palacio con columnas de mármol, candelabros dorados, cortinas de terciopelo rojo y dos bailarines que danzan orbitando el uno alrededor del otro.

## Herramientas y librerías

| Herramienta / Librería | Versión | Rol |
|---|---|---|
| React | 18.x | Gestión de estado y UI |
| Three.js | ^0.169 | Motor 3D WebGL |
| @react-three/fiber | ^8.17 | Binding React para Three.js |
| @react-three/drei | ^9.115 | Helpers: `OrbitControls`, `Suspense`, etc. |
| Vite | ^5.4 | Bundler y servidor de desarrollo |
| Node.js | ≥18 | Entorno de ejecución |

## Instalación y ejecución

```bash
# Desde ejercicio_2_escena_3d_interactiva/
npm install

# Servidor de desarrollo (abre http://localhost:5173)
npm run dev

# Build de producción
npm run build

# Previsualizar el build
npm run preview
```

## Estructura de archivos

```
ejercicio_2_escena_3d_interactiva/
├── src/
│   ├── main.jsx          # punto de entrada React
│   ├── App.jsx           # Canvas + OrbitControls + UI de controles
│   └── components/
│       ├── Salon.jsx     # estructura del salón (suelo, techo, paredes, columnas)
│       ├── Candelabro.jsx# candelabro con jerarquía y velas parpadeando
│       ├── Cortinas.jsx  # par de cortinas con animación de tela
│       └── Bailarines.jsx# dos bailarines con órbita y movimiento corporal
├── index.html
├── package.json
├── vite.config.js
├── media/
│   ├── captura_1.png    # captura estática de la escena
│   └── demo.gif         # animación de la escena interactiva
└── README.md
```

## Checklist de requerimientos del examen

| Requerimiento | Implementación |
|---|---|
| Escena 3D completa (tema barroco) | Salón con columnas, techo, suelo, cortinas, candelabros y bailarines |
| Jerarquía de objetos | `Salon > Columna > {basa, fuste, capitel}`, `Candelabro > {fuste, aro, Vela > {vela, platillo, llama, luz}}`, `Bailarin > {torso > {cabeza, brazos}, falda, piernas}` |
| Transformaciones | Posición/escala en columnas; rotación de bailarines en órbita; oscilación del candelabro |
| Cámara interactiva | `OrbitControls` — arrastrar para rotar, scroll para zoom, clic derecho para pan |
| Materiales PBR | `meshStandardMaterial` con `metalness`/`roughness` en oro, mármol, terciopelo y cera |
| Iluminación coherente | `ambientLight` tenue + `pointLight` por vela (`color: #ffaa44`, decay=2) |
| Animaciones | Velas parpadeando (`useFrame`), candelabros oscilando, bailarines con movimiento corporal |
| Interacción entre elementos | Los dos bailarines orbitan con desfase π, mirándose mutuamente |
| Interacción del usuario | Botón para encender/apagar velas + slider para velocidad del baile |

## Decisiones técnicas

### Por qué React Three Fiber sobre Three.js puro
R3F permite declarar la escena como JSX, lo que facilita pasar estado React (p. ej. `encendido`, `velocidad`) como props a los componentes 3D sin necesidad de referencias manuales al render loop.

### Geometría primitiva (sin modelos GLB)
Se usan exclusivamente primitivas de Three.js (`cylinderGeometry`, `boxGeometry`, `coneGeometry`, `torusGeometry`). Esto mantiene el repositorio ligero (< 100 KB de código) y hace la escena 100 % reproducible sin assets externos.

### Materiales PBR
`meshStandardMaterial` con `metalness` y `roughness` calibrados: oro (metalness=0.85, roughness=0.25), mármol (metalness=0.15, roughness=0.35), terciopelo (roughness=0.85, metalness=0.05). Las llamas usan `emissive` + `emissiveIntensity` para brillar en la oscuridad.

### Parpadeo de velas
El parpadeo combina dos sinusoides de frecuencia prima (7.3 Hz y 13.7 Hz) desfasadas por el ángulo de cada vela, lo que genera variación pseudo-aleatoria sin necesidad de un generador de ruido.

### Órbita de bailarines
`position.x = cos(t × ω + fase) × R` y `position.z = sin(t × ω + fase) × R`. El desfase `π` entre los dos hace que siempre estén diametralmente opuestos. `rotation.y = -(angulo) + π/2` los mantiene mirando hacia el centro.

## Resultados obtenidos

### Demo animado

![Demo de la escena barroca](media/demo.gif)

### Captura estática

![Captura de la escena](media/captura_1.png)

La escena muestra:
- Salón barroco con 6 columnas de mármol, suelo de mármol y techo dorado.
- 3 candelabros colgantes con velas parpadeantes y pointLights cálidas.
- 2 cortinas de terciopelo rojo con animación sutil.
- 2 bailarines (vestidos carmesí y azul noche) orbitando y bailando.
- Panel de controles en la parte inferior (botón velas + slider velocidad).

## Dificultades y resoluciones

- **Candelabro colgante del techo:** la posición `y=4.7` lo pone cerca del techo y la geometría crece hacia abajo con el fuste y el aro a `y-1.35`. Inicialmente la orientación quedaba invertida; se resolvió ajustando los offsets del grupo.
- **Bailarines mirando hacia adentro:** `rotation.y = -(angulo) + π/2` corrige la orientación en cada tick del `useFrame`.

## Uso de IA

El código fue asistido por Claude Code (Anthropic). La estructura de componentes, los valores de metalness/roughness, el algoritmo de parpadeo y la lógica de órbita fueron diseñados y verificados manualmente.

## Verificación manual

- `npm install` y `npm run build` completan sin errores.
- `npm run dev` levanta la escena en el navegador.
- Se verificó que el botón de velas apaga/enciende los `pointLight`s y las llamas emisivas.
- Se verificó que el slider modifica la velocidad de la órbita y el movimiento corporal.
- Se probó `OrbitControls` (rotar, zoom, pan).
- Las evidencias (`media/demo.gif`, `media/captura_1.png`) fueron grabadas y verificadas durante la ejecución en el navegador.
