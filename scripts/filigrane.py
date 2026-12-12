#!/usr/bin/env python3
"""Ajoute le filigrane officiel WITISUSHI au centre d'une photo de création
et l'exporte aux tailles du site (480, 800, 1280) dans public/assets/products/.

Le filigrane est le rendu exact du SVG officiel 08_monochrome_blanc.svg
(scripts/assets/filigrane-witisushi.png) : jamais retapé ni redessiné.

Usage :
  python3 scripts/filigrane.py photo.png carte-crunchy-thon-avocat
  python3 scripts/filigrane.py photo.png carte-crunchy-thon-avocat --x 0.45 --y 0.63 --taille 0.2 --opacite 0.3

  --x, --y    centre du filigrane, en fraction de la largeur / hauteur (0.5 = milieu)
  --taille    largeur du filigrane, en fraction de la largeur de la photo (défaut 0.20)
  --opacite   0 à 1 (défaut 0.30 : discret)
"""
import argparse
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
LOGO = ROOT / 'scripts/assets/filigrane-witisushi.png'
OUT = ROOT / 'public/assets/products'
WIDTHS = (480, 800, 1280)

ap = argparse.ArgumentParser()
ap.add_argument('photo')
ap.add_argument('nom')
ap.add_argument('--x', type=float, default=0.5)
ap.add_argument('--y', type=float, default=0.6)
ap.add_argument('--taille', type=float, default=0.20)
ap.add_argument('--opacite', type=float, default=0.30)
a = ap.parse_args()

img = ImageOps.exif_transpose(Image.open(a.photo)).convert('RGB')
# Recadrage centré au format 4:5 des cartes
w, h = img.size
if abs(w / h - 0.8) > 0.01:
    if w / h > 0.8:
        nw = round(h * 0.8); img = img.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = round(w / 0.8); img = img.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
base = img.convert('RGBA')

logo = Image.open(LOGO).convert('RGBA')
lw = round(base.width * a.taille)
logo = logo.resize((lw, round(lw * logo.height / logo.width)), Image.LANCZOS)
logo.putalpha(logo.getchannel('A').point(lambda v: round(v * a.opacite)))
cx, cy = round(base.width * a.x), round(base.height * a.y)
base.alpha_composite(logo, (cx - logo.width // 2, cy - logo.height // 2))
final = base.convert('RGB')  # ré-encodage : supprime les métadonnées

for tw in WIDTHS:
    out = final.resize((tw, round(tw * 1.25)), Image.LANCZOS)
    # Netteté de finition après réduction (texture de l'attiéké et de la panure), sans halo.
    out = out.filter(ImageFilter.UnsharpMask(radius=1.1, percent=55, threshold=2))
    out.save(OUT / f'{a.nom}-{tw}.webp', 'WEBP', quality=86, method=6)
    print('écrit', OUT / f'{a.nom}-{tw}.webp')
