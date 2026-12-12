"""
Étalonnage « maison » WITISUSHI : donne à toutes les photos le même rendu que les créations de la carte
(studio sombre et chaud). Même chaleur, hautes lumières contenues, ombres brunes, jaunes calmés, vignette (le grain vient du CSS).
Le contenu de l'image n'est jamais modifié.

  python3 scripts/harmoniser-photos.py <source> <nom> [largeurs...]

Exemple : python3 scripts/harmoniser-photos.py photo.jpg geste-attieke 480 800
→ public/assets/photos/geste-attieke-480.webp, -800.webp (jamais agrandie au-delà de la source).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageOps

BRUN = np.array([0.165, 0.086, 0.035])  # ombres visées : brun très sombre de la marque


def maison(im: Image.Image, seed: int = 7) -> Image.Image:
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255.0
    lum = lambda x: (0.2126 * x[..., 0] + 0.7152 * x[..., 1] + 0.0722 * x[..., 2])[..., None]

    # 1. Exposition ramenée vers une luminance moyenne commune, plus basse (rendu « studio » des créations).
    mean = float(lum(a).mean())
    if mean > 0.42:
        a = a * (0.42 / mean) ** 0.8

    # 2. Hautes lumières contenues et teintées ivoire (#F7E9D8) : plus de blancs froids ni cramés.
    L = lum(a)
    hi = np.clip((L - 0.55) / 0.45, 0, 1)
    a = a * (1 - hi * 0.2) + hi * 0.2 * np.array([0.93, 0.85, 0.74]) * L

    # 3. Balance chaude commune.
    a = a * np.array([1.05, 1.0, 0.88])

    # 4. Jaunes vifs (attiéké, bambou) légèrement calmés, sans griser.
    m = a.mean(axis=2, keepdims=True)
    yellow = ((a[..., 0:1] > a[..., 2:3] + 0.15) & (a[..., 1:2] > a[..., 2:3] + 0.12) & (np.abs(a[..., 0:1] - a[..., 1:2]) < 0.1)).astype(np.float32)
    a = a + (m - a) * 0.12 * yellow

    # 5. Ombres teintées brun (comme le fond des créations).
    L = lum(a)
    w = np.clip(1 - L / 0.4, 0, 1) ** 1.3
    a = a + (BRUN * (L / 0.25 + 0.3) - a) * 0.3 * w

    # 6. Contraste : courbe en S.
    a = np.clip(a, 0, 1)
    a = a - 0.38 * np.sin(2 * np.pi * a) / (2 * np.pi)

    # 7. Vibrance légère (les couleurs peu saturées gagnent un peu).
    m = a.mean(axis=2, keepdims=True)
    sat = a.max(axis=2, keepdims=True) - a.min(axis=2, keepdims=True)
    a = m + (a - m) * (1 + 0.2 * (1 - sat))

    # 8. Vignette marquée (profondeur, regard vers le centre).
    h, w_ = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w_]
    r = np.sqrt(((xx - w_ / 2) / (w_ / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    a = a * (1 - 0.3 * np.clip(r - 0.3, 0, 1) ** 1.4)[..., None]

    # 9. Pas de grain ici : le site pose déjà un grain commun en CSS (.grain),
    #    et un grain dans l'image alourdit fortement les fichiers.

    out = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    return out.filter(ImageFilter.UnsharpMask(radius=1.0, percent=35, threshold=2))


def export(src: Path, name: str, widths: list[int]):
    im = ImageOps.exif_transpose(Image.open(src))
    out = maison(im)
    dest = Path(__file__).resolve().parent.parent / 'public' / 'assets' / 'photos'
    for w in widths:
        r = out if out.width <= w else out.resize((w, round(out.height * w / out.width)), Image.LANCZOS)
        r.save(dest / f'{name}-{w}.webp', 'WEBP', quality=82, method=6)
        print('écrit', dest / f'{name}-{w}.webp', r.size)


if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    export(Path(sys.argv[1]), sys.argv[2], [int(x) for x in sys.argv[3:]] or [480, 800, 1280])
