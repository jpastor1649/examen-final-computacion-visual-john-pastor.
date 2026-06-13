# Ejercicio 1 — Procesamiento Visual e IA

## Propósito

Implementar un pipeline de procesamiento de imágenes como secuencia clara y reproducible de operaciones: carga, conversión de color, suavizado, detección de bordes y segmentación. Si no se proporciona imagen de entrada, el script genera una imagen sintética para que el pipeline siempre produzca resultados comparables sin depender de archivos externos.

## Herramientas y librerías

| Herramienta | Versión mínima | Uso |
|---|---|---|
| Python | 3.11 | Lenguaje principal |
| uv | 0.4+ | Gestión del entorno virtual |
| OpenCV (`opencv-python`) | 4.9 | Procesamiento de imágenes |
| NumPy | 1.26 | Operaciones matriciales |

## Instalación y ejecución

```bash
# Desde ejercicio_1_procesamiento_visual/
uv venv
uv pip install -r requirements.txt

# Ejecutar con imagen sintética (sin argumentos)
uv run python src/main.py

# Ejecutar con imagen propia
uv run python src/main.py --input foto.jpg

# Ejecutar con video (usa el primer fotograma)
uv run python src/main.py --input clip.mp4

# Directorio de salida personalizado
uv run python src/main.py --input foto.jpg --output-dir mis_resultados/
```

## Estructura del pipeline

El script `src/main.py` ejecuta las siguientes etapas en orden:

| Paso | Operación | Función/API | Salida |
|---|---|---|---|
| 1 | Cargar entrada | `cv2.imread` / `cv2.VideoCapture` | `original.png` |
| 2 | Escala de grises | `cv2.cvtColor(BGR2GRAY)` | `grises.png` |
| 3 | Espacio HSV | `cv2.cvtColor(BGR2HSV)` | `hsv_o_lab.png` |
| 4 | Suavizado Gaussiano | `cv2.GaussianBlur(15×15)` | `suavizado.png` |
| 5 | Detección de bordes | `cv2.Canny(50, 150)` | `bordes.png` |
| 6 | Segmentación Otsu + contornos | `cv2.threshold + findContours` | `deteccion_o_segmentacion.png` |

## Decisiones técnicas y parámetros

### Espacio de color: HSV
Se eligió HSV sobre LAB porque facilita la segmentación posterior por color sin depender del brillo, lo que es ventajoso en condiciones de iluminación variable. El canal H (0–179 en OpenCV) codifica el tono de forma circular, separando cromaticidad de intensidad.

### Suavizado: Gaussiano con kernel 15×15
Un kernel de tamaño 15 produce un difuminado visible pero no destruye los bordes que luego detecta Canny. `sigma=0` delega el cálculo a OpenCV (`σ = 0.3*(ksize/2-1) + 0.8 ≈ 1.85`), valor que equilibra bien la reducción de ruido con la preservación de transiciones.

### Detección de bordes: Canny con umbrales 50/150
Se usa el ratio 1:3 recomendado en la literatura. El umbral bajo (50) permite capturar bordes débiles conectados a bordes fuertes; el umbral alto (150) excluye ruido débil aislado. Los umbrales se aplican sobre la imagen en grises (no sobre la suavizada BGR) para maximizar la sensibilidad a bordes finos.

### Segmentación: umbral de Otsu + `findContours`
Otsu calcula automáticamente el valor de umbral óptimo que maximiza la varianza entre las dos clases (fondo / objeto), sin necesidad de ajuste manual. Se aplica un desenfoque previo suave (5×5) para reducir el efecto de ruido en el histograma. Los contornos con área < 500 px² se filtran para eliminar artefactos.

## Resultados esperados

Tras ejecutar `uv run python src/main.py` se crean en `resultados/`:

```
resultados/
├── original.png                  # imagen de entrada (o sintética)
├── grises.png                    # conversión a luminosidad
├── hsv_o_lab.png                 # canal de tono/saturación/valor
├── suavizado.png                 # imagen difuminada
├── bordes.png                    # mapa de bordes en blanco/negro
├── deteccion_o_segmentacion.png  # contornos y bounding-boxes dibujados
└── mascara_otsu.png              # máscara binaria de Otsu (referencia)
```

## Dificultades y resoluciones

- **Imagen de prueba sin archivos externos:** la función `generar_imagen_sintetica()` crea una imagen con gradiente y figuras geométricas de distintos colores, lo que garantiza que Canny y Otsu produzcan resultados no triviales sin necesidad de depender de un archivo externo.
- **Video como entrada:** al usar `cv2.VideoCapture`, se lee solo el primer fotograma para no generar cientos de imágenes de resultado; es suficiente para evaluar el pipeline frame a frame.

## Uso de IA

El código fue asistido por Claude Code (Anthropic). Las decisiones de parámetros (ratio Canny, tamaño de kernel, umbral Otsu), la justificación técnica de cada etapa y la verificación del pipeline fueron revisadas manualmente.

## Verificación manual

- Se ejecutó `uv run python src/main.py` y se confirmó que los 6 archivos PNG obligatorios aparecen en `resultados/`.
- Se inspeccionaron visualmente `bordes.png` (bordes de figuras detectados) y `deteccion_o_segmentacion.png` (bounding-boxes sobre cada figura).
- Se ejecutó con `--input foto.jpg` para confirmar que el argparse funciona con imágenes reales.
