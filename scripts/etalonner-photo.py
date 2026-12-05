"""
Étalonnage « studio chaud » des vraies photos WITISUSHI, puis export WebP aux largeurs du site.

  python3 scripts/etalonner-photo.py <photo-originale> <nom> [force]

Exemple : python3 scripts/etalonner-photo.py ~/manioc.jpg manioc-hero
→ public/assets/photos/manioc-hero-480/800/1280/1600.webp (jamais agrandie au-delà de l'original).

Le traitement ne change pas le contenu de l'image : il neutralise les dominantes bleues des fonds,
réchauffe les ombres et les tons moyens, ajoute une courbe de contraste douce, de la vibrance,
une vignette légère et de la netteté. force = 1 par défaut (0,5 = plus discret).
Dépendances : Pillow et numpy (pip install pillow numpy).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageOps

WIDTHS = [480, 800, 1280, 1600]


def grade(im: Image.Image, k: float = 1.0) -> Image.Image:
    a = np.asarray(im.convert('RGB')).astype(np.float32) / 255.0
    L = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]

    # 1. Balance des ombres : on mesure la dominante des tons sombres et on la ramène vers un brun neutre chaud.
    dark = L < 0.3
    if dark.sum() > 500:
        m = a[dark].mean(axis=0)
        g = m.mean()
        target = np.array([g * 1.08, g * 1.0, g * 0.88])  # ombres légèrement chaudes
        shift = (target - m) * k
        w = np.clip(1 - L / 0.55, 0, 1)[..., None]  # surtout dans les ombres
        a = a + shift * w

    # 1b. Ardoises et fonds bleutés : on désature les bleus/cyans (jamais présents dans les plats) pour un noir neutre.
    blue = (a[..., 2] >= a[..., 0]) & (a[..., 2] >= a[..., 1] - 0.02)
    lum_ = a.mean(axis=2, keepdims=True)
    amt = (np.where(blue, 0.85, 0.0) * k)[..., None]
    a = a + (lum_ * np.array([1.04, 1.0, 0.93]) - a) * amt

    # 2. Réchauffement des tons moyens.
    mid = (np.exp(-((L - 0.5) ** 2) / 0.08))[..., None]
    a = a * (1 + mid * np.array([0.035, 0.008, -0.04]) * k)

    # 3. Courbe en S douce + noirs légèrement relevés (rendu « papier »).
    def scurve(x, s=0.55 * k):
        return x - s * np.sin(2 * np.pi * x) / (2 * np.pi)
    a = np.clip(a, 0, 1)
    a = scurve(a)
    a = 0.018 + a * (1 - 0.018)

    # 4. Vibrance : sature davantage les couleurs peu saturées.
    mx, mn = a.max(axis=2, keepdims=True), a.min(axis=2, keepdims=True)
    sat = mx - mn
    lum = a.mean(axis=2, keepdims=True)
    a = lum + (a - lum) * (1 + 0.22 * k * (1 - sat))

    # 5. Vignette douce.
    h, w_ = L.shape
    yy, xx = np.mgrid[0:h, 0:w_]
    r = np.sqrt(((xx - w_ / 2) / (w_ / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    a = a * (1 - 0.22 * k * np.clip(r - 0.35, 0, 1) ** 1.6)[..., None]

    out = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    return out.filter(ImageFilter.UnsharpMask(radius=1.4, percent=int(40 * k), threshold=2))


if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    src, name = Path(sys.argv[1]), sys.argv[2]
    k = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
    im = ImageOps.exif_transpose(Image.open(src))  # orientation, puis métadonnées supprimées à l'export
    out = grade(im, k)
    dest = Path(__file__).resolve().parent.parent / 'public' / 'assets' / 'photos'
    for w in WIDTHS:
        if w > out.width and w != WIDTHS[0]:
            continue
        r = out if out.width <= w else out.resize((w, round(out.height * w / out.width)), Image.LANCZOS)
        p = dest / f'{name}-{w}.webp'
        r.save(p, 'WEBP', quality=76, method=6)
        print(p.relative_to(dest.parent.parent.parent), f'{r.width}x{r.height}', f'{p.stat().st_size // 1024} Ko')
