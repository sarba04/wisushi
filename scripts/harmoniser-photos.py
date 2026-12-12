"""
Harmonise les photos d'ambiance sur la référence : la photo des mains (geste-attieke), dans son étalonnage d'origine.
Transfert de couleur (méthode de Reinhard, espace Lab) : chaque photo prend la moyenne et le contraste de couleur
de la référence, dosé par --force (0 = inchangé, 1 = identique). La photo des mains elle-même n'est jamais modifiée.

Usage : python3 scripts/harmoniser-photos.py source.webp nom 480 800 [1280 ...] [--force 0.7] [--q 82] [--teinte-seule]
--teinte-seule : pour les photos sombres, aligne la couleur sans toucher à la lumière.
Écrit public/assets/photos/nom-<largeur>.webp.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
REF = ROOT / 'public' / 'assets' / 'photos' / 'geste-attieke-800.webp'

M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
WHITE = np.array([0.95047, 1.0, 1.08883])


def rgb_to_lab(rgb):
    c = rgb / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    xyz = c @ M.T / WHITE
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def lab_to_rgb(lab):
    fy = (lab[..., 0] + 16) / 116
    f = np.stack([fy + lab[..., 1] / 500, fy, fy - lab[..., 2] / 200], -1)
    xyz = np.where(f ** 3 > 0.008856, f ** 3, (f - 16 / 116) / 7.787) * WHITE
    c = xyz @ np.linalg.inv(M).T
    c = np.where(c > 0.0031308, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055, 12.92 * c)
    return np.clip(c * 255 + 0.5, 0, 255).astype(np.uint8)


def lab_array(im):
    return rgb_to_lab(np.asarray(im.convert('RGB')).astype(np.float64))


def stats(a):
    return a.reshape(-1, 3).mean(0), a.reshape(-1, 3).std(0) + 1e-6


def comme_les_mains(im, force=0.7, teinte_seule=False):
    ref_m, ref_s = stats(lab_array(Image.open(REF)))
    a = lab_array(im)
    m, s = stats(a)
    t = (a - m) / s * ref_s + ref_m
    if teinte_seule:  # photos sombres : on garde leur lumière, on n'aligne que la couleur
        t[..., 0] = a[..., 0]
    res = Image.fromarray(lab_to_rgb(a + (t - a) * force))
    return res.filter(ImageFilter.UnsharpMask(radius=1.0, percent=30, threshold=2))


def export(src, name, widths, force=0.7, q=82, teinte_seule=False):
    out = comme_les_mains(ImageOps.exif_transpose(Image.open(src)), force, teinte_seule)
    dest = ROOT / 'public' / 'assets' / 'photos'
    for w in widths:
        r = out if out.width <= w else out.resize((w, round(out.height * w / out.width)), Image.LANCZOS)
        r.save(dest / f'{name}-{w}.webp', 'WEBP', quality=q, method=6)
        print('écrit', dest / f'{name}-{w}.webp', r.size, (dest / f'{name}-{w}.webp').stat().st_size)


if __name__ == '__main__':
    args = sys.argv[1:]
    teinte = '--teinte-seule' in args
    if teinte: args.remove('--teinte-seule')
    opt = {'--force': 0.7, '--q': 82}
    for k in list(opt):
        if k in args:
            i = args.index(k); opt[k] = float(args[i + 1]); del args[i:i + 2]
    if len(args) < 3 or args[1] == 'geste-attieke':
        sys.exit(__doc__)
    export(args[0], args[1], [int(w) for w in args[2:]], opt['--force'], int(opt['--q']), teinte)
