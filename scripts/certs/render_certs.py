"""Rasteriza los certificados a WebP tapando datos personales.

Uso (los originales viven fuera del repo, en private/certs-src/, que está en .gitignore):

    REDACT_TERMS="<dni>;<dni con puntos>" python scripts/certs/render_certs.py \
        --src private/certs-src --out public/certificados

- REDACT_TERMS (variable de entorno, separada por ';'): textos a tapar donde aparezcan
  en la capa de texto del PDF (DNI, CUIL...). Nunca se escriben en un archivo del repo.
- scripts/certs/manual-redactions.json: por archivo, el id de salida y rectángulos extra
  en fracciones 0-1 de la página ([x0, y0, x1, y1]), para lo que no está como texto
  (imágenes JPG, QR, datos dentro de una imagen).

Los rectángulos son opacos (no desenfoque) y el resultado es una imagen: no queda
ninguna capa de texto debajo.
"""
import argparse
import io
import json
import os
import pathlib
import sys

import pymupdf
from PIL import Image, ImageDraw

WIDTH = 1600
FILL = (11, 11, 12)  # carbono
PAD = 3  # puntos PDF alrededor de cada coincidencia


def load_config(path: pathlib.Path) -> dict:
    return json.loads(path.read_text(encoding='utf-8'))


def terms_from_env() -> list[str]:
    raw = os.environ.get('REDACT_TERMS', '')
    return [t.strip() for t in raw.split(';') if t.strip()]


def to_image_rects(rects, width, height):
    return [(x0 * width, y0 * height, x1 * width, y1 * height) for x0, y0, x1, y1 in rects]


def render_pdf(path: pathlib.Path, terms: list[str], manual: list) -> tuple[Image.Image, int]:
    doc = pymupdf.open(path)
    page = doc[0]
    hits = 0
    for term in terms:
        for rect in page.search_for(term):
            page.add_redact_annot(rect + (-PAD, -PAD, PAD, PAD), fill=tuple(c / 255 for c in FILL))
            hits += 1
    r = page.rect
    for x0, y0, x1, y1 in manual:
        page.add_redact_annot(pymupdf.Rect(x0 * r.width, y0 * r.height, x1 * r.width, y1 * r.height), fill=tuple(c / 255 for c in FILL))
    page.apply_redactions()
    # verificación: ningún término sigue en la capa de texto
    leftover = [t for t in terms if page.search_for(t)]
    if leftover:
        raise SystemExit(f'{path.name}: quedó un término sin tapar')
    zoom = WIDTH / r.width
    pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
    return Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB'), hits


def render_image(path: pathlib.Path, manual: list) -> Image.Image:
    image = Image.open(path).convert('RGB')
    draw = ImageDraw.Draw(image)
    for box in to_image_rects(manual, image.width, image.height):
        draw.rectangle(box, fill=FILL)
    height = round(image.height * WIDTH / image.width)
    return image.resize((WIDTH, height), Image.LANCZOS)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument('--src', required=True, type=pathlib.Path)
    parser.add_argument('--out', required=True, type=pathlib.Path)
    parser.add_argument('--config', type=pathlib.Path, default=pathlib.Path(__file__).with_name('manual-redactions.json'))
    args = parser.parse_args()

    terms = terms_from_env()
    if not terms:
        print('Falta REDACT_TERMS: no se genera nada sin saber qué tapar.', file=sys.stderr)
        return 1

    config = load_config(args.config)
    args.out.mkdir(parents=True, exist_ok=True)
    for name, entry in config.items():
        src = args.src / name
        if not src.exists():
            print(f'No encontré {name}', file=sys.stderr)
            return 1
        manual = entry.get('rects', [])
        if src.suffix.lower() == '.pdf':
            image, hits = render_pdf(src, terms, manual)
        else:
            image, hits = render_image(src, manual), 0
        target = args.out / f"{entry['id']}.webp"
        image.save(target, 'WEBP', quality=82, method=6)
        print(f'{name} -> {target.name} ({image.width}x{image.height}, {hits} coincidencias de texto, {len(manual)} rectángulos manuales)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
