"""Gera o PDF e o PPTX a partir de png/ (rode antes: build.py e render.py 2)."""
import pathlib
from PIL import Image
from pptx import Presentation
from pptx.util import Emu

d = pathlib.Path(__file__).parent
pngs = sorted((d / "png").glob("s*.png"))
nome = d.parent / "Detetive_de_Tendencias_apresentacao"

imgs = [Image.open(f).convert("RGB") for f in pngs]
imgs[0].save(f"{nome}.pdf", save_all=True, append_images=imgs[1:], resolution=192)

prs = Presentation()
prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)
for f in pngs:
    s = prs.slides.add_slide(prs.slide_layouts[6])
    s.shapes.add_picture(str(f), 0, 0, prs.slide_width, prs.slide_height)
prs.save(f"{nome}.pptx")
print("ok", len(pngs), "slides")
