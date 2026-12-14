"""Miniaturas de vista previa (Discord/WhatsApp/X): cuadradas, pequeñas y minimalistas.
Una por sección en assets/og/sq/<slug>.png (512x512). Úsalas con twitter:card="summary".
Uso:  python3 tools/make_og_sq.py
"""
import pathlib
from PIL import Image, ImageDraw, ImageFont
root = pathlib.Path(__file__).resolve().parent.parent
S = 512
RED = (214, 40, 52)
NAMES = {  # slug: texto bajo el logo (None = solo logo)
    'inicio': None, 'servicios': 'SERVICIOS', 'proyectos': 'PROYECTOS', 'launcher': 'LAUNCHER',
    'estudio': 'EQUIPO', 'partners': 'PARTNERS', 'contacto': 'CONTACTO', 'inscripcion': 'INSCRIPCIÓN',
    'aviso-legal': 'AVISO LEGAL', 'privacidad': 'PRIVACIDAD', 'cookies': 'COOKIES',
}
LOGO = root / 'assets' / 'LMCStudios_gato_solo_original_negro.png'
BG = Image.open(LOGO).convert('RGBA').getpixel((4, 4))[:3]

def font(size):
    f = ImageFont.truetype(str(root / 'tools' / 'BricolageGrotesque.ttf'), size)
    try:
        vals = []
        for a in f.get_variation_axes():
            n = a['name'].decode() if isinstance(a['name'], bytes) else a['name']
            vals.append(800 if 'eight' in n else (min(max(size / 4, a['minimum']), a['maximum']) if 'ptical' in n else a['default']))
        f.set_variation_by_axes(vals)
    except Exception:
        pass
    return f

def spaced(d, cx, cy, text, f, fill, tr):
    w = sum(d.textlength(c, font=f) for c in text) + tr * (len(text) - 1)
    x = cx - w / 2
    for c in text:
        d.text((x, cy), c, font=f, fill=fill, anchor='lm'); x += d.textlength(c, font=f) + tr
    return w

logo = Image.open(LOGO).convert('RGBA')
logo = logo.crop(logo.getbbox())
out = root / 'assets' / 'og' / 'sq'; out.mkdir(parents=True, exist_ok=True)
for slug, name in NAMES.items():
    im = Image.new('RGB', (S, S), BG); d = ImageDraw.Draw(im)
    lw = 300 if name is None else 210
    lg = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    if name is None:
        im.paste(lg, ((S - lw) // 2, (S - lg.height) // 2), lg)
    else:
        f = font(46); w = 99
        while True:
            f = font(46 if w < 0 else 46)
            break
        size = 46
        while sum(d.textlength(c, font=font(size)) for c in name) + 5 * (len(name) - 1) > S - 90 and size > 24: size -= 2
        total = lg.height + 34 + 3 + 30 + size
        y = (S - total) // 2
        im.paste(lg, ((S - lw) // 2, y), lg); y += lg.height + 34
        d.rectangle((S // 2 - 22, y, S // 2 + 22, y + 2), fill=RED); y += 3 + 30
        spaced(d, S // 2, y + size // 2, name, font(size), (244, 245, 247), 5)
    im.save(out / f'{slug}.png', optimize=True); print('sq:', slug)
