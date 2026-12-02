# Briques SVG. Aucune couleur ici : tout arrive en paramètre (style de l'épisode).
from xml.sax.saxutils import escape

def pts(p): return " ".join(f"{x:.1f},{y:.1f}" for x, y in p)
def chemin(p): return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in p)

def poly(p, fond, encre, w=7, extra=""):
    return f'<polygon points="{pts(p)}" fill="{fond}" stroke="{encre}" stroke-width="{w}" stroke-linejoin="round" {extra}/>'

def rect(x, y, w, h, fond, encre=None, ep=0, extra=""):
    s = f' stroke="{encre}" stroke-width="{ep}" stroke-linejoin="round"' if encre and ep else ""
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fond}"{s} {extra}/>'

def membre(p, fond, encre, w, contour):
    d = chemin(p); cap = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
    return (f'<path d="{d}" {cap} stroke="{encre}" stroke-width="{w + contour}"/>'
            f'<path d="{d}" {cap} stroke="{fond}" stroke-width="{w}"/>')

def trait(p, encre, w, extra=""):
    return f'<path d="{chemin(p)}" fill="none" stroke="{encre}" stroke-width="{w}" stroke-linecap="round" {extra}/>'

def texte(x, y, t, taille, fond, encre, police, rot=0, ep=20, ancre="middle", largeur_max=None):
    if largeur_max: taille = min(taille, largeur_max / (0.52 * max(1, len(t))))
    return (f'<text transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f})" font-family="{police}" font-size="{taille:.0f}" '
            f'text-anchor="{ancre}" fill="{fond}" stroke="{encre}" stroke-width="{ep}" paint-order="stroke" stroke-linejoin="round">{escape(t)}</text>')
