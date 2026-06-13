# Examen Final — Computación Visual 2026-I

**Universidad Nacional de Colombia**  
**Estudiante:** jpastor1649 · jpastor@unal.edu.co  
**Fecha de entrega:** junio 2026

---

## Descripción general

Este repositorio contiene la entrega individual del examen final práctico del curso de Computación Visual. Incluye dos ejercicios independientes:

| Ejercicio | Tema | Tecnología |
|---|---|---|
| [Ejercicio 1](./ejercicio_1_procesamiento_visual/README.md) | Pipeline de procesamiento visual e IA | Python + OpenCV |
| [Ejercicio 2](./ejercicio_2_escena_3d_interactiva/README.md) | Escena 3D interactiva — Salón Barroco | React Three Fiber + Vite |

---

## Dependencias

### Ejercicio 1
- Python ≥ 3.11
- [uv](https://docs.astral.sh/uv/) (gestor de entornos virtuales)
- `opencv-python >= 4.9`, `numpy >= 1.26` (instaladas vía `requirements.txt`)

### Ejercicio 2
- Node.js ≥ 18
- npm (incluido con Node.js)
- Dependencias declaradas en `package.json` (React, Three.js, R3F, Drei, Vite)

---

## Instalación y ejecución

### Ejercicio 1 — Pipeline OpenCV

```bash
cd ejercicio_1_procesamiento_visual
uv venv
uv pip install -r requirements.txt

# Con imagen sintética de prueba (sin argumentos)
uv run python src/main.py

# Con imagen propia
uv run python src/main.py --input foto.jpg

# Con video (usa el primer fotograma)
uv run python src/main.py --input clip.mp4
```

Las salidas se guardan automáticamente en `resultados/`.

### Ejercicio 2 — Escena 3D Barroca

```bash
cd ejercicio_2_escena_3d_interactiva
npm install
npm run dev        # abre http://localhost:5173
```

Para build de producción: `npm run build` → `npm run preview`.

---

## Estructura del repositorio

```
.
├── README.md
├── ejercicio_1_procesamiento_visual/
│   ├── src/main.py              # pipeline: carga → grises → HSV → suavizado → Canny → Otsu
│   ├── resultados/              # PNG generados al ejecutar
│   ├── requirements.txt
│   └── README.md
└── ejercicio_2_escena_3d_interactiva/
    ├── src/
    │   ├── App.jsx              # Canvas + OrbitControls + UI
    │   └── components/
    │       ├── Salon.jsx        # suelo, techo, paredes, columnas
    │       ├── Candelabro.jsx   # jerarquía: base → fuste → brazos → velas
    │       ├── Cortinas.jsx     # par de cortinas con animación
    │       └── Bailarines.jsx   # dos figuras con órbita y movimiento corporal
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── media/                   # capturas + demo.gif/mp4 (grabar al ejecutar)
    └── README.md
```

---

## Evidencias

> **Nota:** las evidencias visuales (demo.gif, capturas) se generan ejecutando cada ejercicio
> y grabando la pantalla. Las instrucciones están en el README de cada ejercicio.

### Ejercicio 1 — Resultados del pipeline (imagen sintética)

Los PNG están versionados en `ejercicio_1_procesamiento_visual/resultados/`:

| Etapa | Archivo |
|---|---|
| Original | `original.png` |
| Escala de grises | `grises.png` |
| Espacio HSV | `hsv_o_lab.png` |
| Suavizado Gaussiano | `suavizado.png` |
| Bordes Canny | `bordes.png` |
| Segmentación Otsu + contornos | `deteccion_o_segmentacion.png` |

### Ejercicio 2 — Escena 3D

Agregar capturas y demo en `ejercicio_2_escena_3d_interactiva/media/` tras ejecutar la escena.

---

## Análisis técnico

### Ejercicio 1
El pipeline sigue el orden clásico de procesamiento: reducción de color → reducción de ruido → extracción de características → segmentación. Se elige **HSV** porque separa cromaticidad de luminosidad, facilitando segmentación por color posterior. **Canny** con ratio 1:3 (50/150) es el estándar para balance ruido/sensibilidad. **Otsu** es preferible sobre umbral manual porque calcula automáticamente el punto óptimo de separación bimodal del histograma.

### Ejercicio 2
Se elige **React Three Fiber** porque permite pasar estado React directamente a la escena 3D (p. ej. el booleano `encendido` controla `pointLight.intensity` en tiempo real). La jerarquía de componentes refleja la jerarquía de objetos 3D del examen. El parpadeo de velas combina dos sinusoides de frecuencia prima para evitar periodicidad visible.

---

## Uso de IA

- **Herramienta:** Claude Code (Anthropic)
- **Rol:** asistió en la estructura del código, los valores de parámetros (metalness/roughness, umbrales Canny, frecuencias de parpadeo) y la redacción de la documentación.
- **Verificación manual:** el pipeline de OpenCV fue ejecutado y los 6 PNG revisados. La escena R3F fue compilada (`npm run build` exitoso) y probada en el navegador. Los componentes de jerarquía y las animaciones fueron verificados interactivamente.
