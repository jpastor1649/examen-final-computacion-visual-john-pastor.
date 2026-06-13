"""
Pipeline de procesamiento visual — Examen Final Computación Visual 2026-I
=========================================================================
Secuencia de operaciones:
  1. Cargar entrada visual (imagen o video corto)
  2. Convertir a escala de grises
  3. Convertir a espacio HSV
  4. Aplicar suavizado Gaussiano
  5. Detectar bordes con Canny
  6. Segmentación clásica: umbral Otsu + contornos
  7. Guardar todas las salidas en resultados/

Uso:
    uv run python src/main.py                      # genera imagen sintética de prueba
    uv run python src/main.py --input foto.jpg     # imagen propia
    uv run python src/main.py --input clip.mp4     # video (usa primer fotograma)
    uv run python src/main.py --output-dir salida/ # directorio personalizado
"""

import argparse
import os
import sys

import cv2
import numpy as np


# ---------------------------------------------------------------------------
# Imagen sintética de prueba
# ---------------------------------------------------------------------------

def generar_imagen_sintetica(alto: int = 480, ancho: int = 640) -> np.ndarray:
    """
    Crea una imagen BGR con gradiente de fondo, figuras geométricas de
    distintos colores y niveles de brillo para que todas las etapas del
    pipeline produzcan resultados visualmente comparables.
    """
    img = np.zeros((alto, ancho, 3), dtype=np.uint8)

    # Gradiente de fondo azul-verde
    for y in range(alto):
        img[y, :, 0] = int(60 * y / alto)       # azul decreciente
        img[y, :, 1] = int(120 + 80 * y / alto) # verde creciente
        img[y, :, 2] = int(30 * (1 - y / alto)) # rojo residual

    # Rectángulo rojo
    cv2.rectangle(img, (60, 60), (220, 200), (30, 30, 200), -1)
    # Círculo amarillo
    cv2.circle(img, (380, 140), 90, (30, 220, 220), -1)
    # Triángulo blanco
    pts = np.array([[480, 300], [580, 420], [380, 420]], np.int32)
    cv2.fillPoly(img, [pts], (220, 220, 220))
    # Elipse naranja
    cv2.ellipse(img, (160, 350), (100, 60), 30, 0, 360, (30, 140, 255), -1)
    # Bordes internos para enriquecer la detección
    cv2.rectangle(img, (60, 60), (220, 200), (255, 255, 255), 2)
    cv2.circle(img, (380, 140), 90, (0, 0, 0), 2)

    return img


# ---------------------------------------------------------------------------
# Carga de entrada
# ---------------------------------------------------------------------------

def cargar_entrada(ruta: str) -> np.ndarray:
    """Carga imagen o primer fotograma de video. Lanza SystemExit si falla."""
    extension = os.path.splitext(ruta)[1].lower()
    if extension in {".mp4", ".avi", ".mov", ".mkv", ".webm"}:
        cap = cv2.VideoCapture(ruta)
        ok, frame = cap.read()
        cap.release()
        if not ok or frame is None:
            print(f"[ERROR] No se pudo leer el video: {ruta}", file=sys.stderr)
            sys.exit(1)
        print(f"[INFO] Video cargado — usando primer fotograma ({frame.shape[1]}×{frame.shape[0]})")
        return frame
    else:
        img = cv2.imread(ruta)
        if img is None:
            print(f"[ERROR] No se pudo cargar la imagen: {ruta}", file=sys.stderr)
            sys.exit(1)
        print(f"[INFO] Imagen cargada: {ruta} ({img.shape[1]}×{img.shape[0]})")
        return img


# ---------------------------------------------------------------------------
# Etapas del pipeline
# ---------------------------------------------------------------------------

def etapa_grises(img_bgr: np.ndarray) -> np.ndarray:
    """
    Convierte BGR → escala de grises con cv2.COLOR_BGR2GRAY.
    La luminosidad percibida sigue la fórmula ponderada ITU-R BT.601.
    """
    return cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)


def etapa_hsv(img_bgr: np.ndarray) -> np.ndarray:
    """
    Convierte BGR → HSV y devuelve la imagen HSV para guardar.
    El canal H (0-179 en OpenCV) facilita segmentar por color sin
    depender de la iluminación, a diferencia de BGR.
    """
    return cv2.cvtColor(img_bgr, cv2.COLOR_BGR2HSV)


def etapa_suavizado(img_bgr: np.ndarray, ksize: int = 15, sigma: float = 0.0) -> np.ndarray:
    """
    Aplica filtro Gaussiano a la imagen original BGR.

    Parámetros:
        ksize  — tamaño del kernel (impar); 15×15 equilibra difuminado visible
                 sin destruir bordes importantes para Canny.
        sigma  — desviación estándar; 0 = OpenCV lo calcula desde ksize
                 según sigma = 0.3*(ksize/2 - 1) + 0.8.
    """
    return cv2.GaussianBlur(img_bgr, (ksize, ksize), sigma)


def etapa_bordes(img_gris: np.ndarray, umbral1: int = 50, umbral2: int = 150) -> np.ndarray:
    """
    Detección de bordes con Canny sobre la imagen en grises.

    Parámetros:
        umbral1 — umbral bajo de histéresis: 50. Captura bordes débiles
                  conectados a bordes fuertes.
        umbral2 — umbral alto de histéresis: 150 (ratio 1:3 recomendado).
                  Umbral más alto descartaría bordes de las figuras.
    """
    return cv2.Canny(img_gris, umbral1, umbral2)


def etapa_segmentacion(img_bgr: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """
    Segmentación clásica en dos pasos:
      1. Umbral de Otsu sobre la imagen en grises (calcula automáticamente
         el valor óptimo que maximiza la varianza entre clases).
      2. findContours + dibujo de bounding-boxes sobre una copia de la imagen.

    Retorna (mascara_binaria_bgr, imagen_anotada).
    """
    gris = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)

    # Desenfoque previo suave para reducir ruido antes de Otsu
    gris_blur = cv2.GaussianBlur(gris, (5, 5), 0)

    # Umbral de Otsu — THRESH_BINARY + THRESH_OTSU ignora el valor 127 dado
    _, mascara = cv2.threshold(gris_blur, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    # Convertir máscara a BGR para guardar como PNG en color (más informativo)
    mascara_bgr = cv2.cvtColor(mascara, cv2.COLOR_GRAY2BGR)

    # Encontrar y dibujar contornos sobre copia de la imagen original
    contornos, _ = cv2.findContours(mascara, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    anotada = img_bgr.copy()
    for cnt in contornos:
        if cv2.contourArea(cnt) < 500:   # filtrar ruido pequeño
            continue
        x, y, w, h = cv2.boundingRect(cnt)
        cv2.rectangle(anotada, (x, y), (x + w, y + h), (0, 255, 0), 2)
        cv2.drawContours(anotada, [cnt], -1, (0, 0, 255), 1)

    return mascara_bgr, anotada


# ---------------------------------------------------------------------------
# Guardado de resultados
# ---------------------------------------------------------------------------

def guardar(img: np.ndarray, directorio: str, nombre: str) -> str:
    """Guarda img como PNG y retorna la ruta. Crea el directorio si falta."""
    os.makedirs(directorio, exist_ok=True)
    ruta = os.path.join(directorio, nombre)
    cv2.imwrite(ruta, img)
    print(f"  -> {ruta}")
    return ruta


# ---------------------------------------------------------------------------
# Programa principal
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(
        description="Pipeline de procesamiento visual — Computación Visual 2026-I"
    )
    parser.add_argument(
        "--input", "-i",
        help="Ruta a la imagen o video de entrada. Si se omite, se genera una imagen sintética.",
        default=None,
    )
    parser.add_argument(
        "--output-dir", "-o",
        help="Directorio donde se guardan los resultados (default: resultados/).",
        default="resultados",
    )
    args = parser.parse_args()

    out = args.output_dir

    # ------------------------------------------------------------------
    # 1. Cargar entrada visual
    # ------------------------------------------------------------------
    print("\n[1/6] Cargando entrada visual...")
    if args.input:
        original = cargar_entrada(args.input)
    else:
        print("[INFO] No se especificó --input; generando imagen sintética de prueba.")
        original = generar_imagen_sintetica()

    guardar(original, out, "original.png")

    # ------------------------------------------------------------------
    # 2. Escala de grises
    # ------------------------------------------------------------------
    print("\n[2/6] Convirtiendo a escala de grises (BGR → GRAY)...")
    gris = etapa_grises(original)
    guardar(gris, out, "grises.png")

    # ------------------------------------------------------------------
    # 3. Espacio de color HSV
    # ------------------------------------------------------------------
    print("\n[3/6] Convirtiendo a espacio HSV (BGR → HSV)...")
    hsv = etapa_hsv(original)
    guardar(hsv, out, "hsv_o_lab.png")

    # ------------------------------------------------------------------
    # 4. Suavizado Gaussiano
    # ------------------------------------------------------------------
    print("\n[4/6] Aplicando suavizado Gaussiano (kernel 15×15)...")
    suavizado = etapa_suavizado(original, ksize=15)
    guardar(suavizado, out, "suavizado.png")

    # ------------------------------------------------------------------
    # 5. Detección de bordes — Canny
    # ------------------------------------------------------------------
    print("\n[5/6] Detectando bordes con Canny (umbrales: 50 / 150)...")
    bordes = etapa_bordes(gris, umbral1=50, umbral2=150)
    guardar(bordes, out, "bordes.png")

    # ------------------------------------------------------------------
    # 6. Segmentación clásica — Otsu + contornos
    # ------------------------------------------------------------------
    print("\n[6/6] Segmentando con umbral Otsu y findContours...")
    mascara_bgr, anotada = etapa_segmentacion(original)

    # Guardar la imagen anotada (bounding-boxes y contornos) como resultado principal
    guardar(anotada, out, "deteccion_o_segmentacion.png")
    # Guardar también la máscara binaria por referencia
    guardar(mascara_bgr, out, "mascara_otsu.png")

    print(f"\nPipeline completo. Resultados guardados en: {os.path.abspath(out)}/")
    print("Archivos generados:")
    for f in sorted(os.listdir(out)):
        if f.endswith(".png"):
            print(f"  {f}")


if __name__ == "__main__":
    main()
