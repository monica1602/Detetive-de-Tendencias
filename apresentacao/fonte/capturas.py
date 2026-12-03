"""Capturas de tela do site publicado para os slides (requer Chrome com CDP em localhost:29229)."""
import pathlib
from playwright.sync_api import sync_playwright

U = "https://monica1602.github.io/Detetive-de-Tendencias/"
d = pathlib.Path(__file__).parent / "img"
SEM_TOPO = ".topo{display:none!important}"
ABRIR_EXTRAS = "document.querySelectorAll('.grafico-extra').forEach(e=>e.open=true)"

with sync_playwright() as p:
    b = p.chromium.connect_over_cdp("http://localhost:29229")
    ctx = b.new_context(viewport={"width": 1280, "height": 800}, device_scale_factor=2)
    pg = ctx.new_page()
    shot = lambda sel, nome: pg.locator(sel).first.screenshot(path=str(d / f"{nome}.png"))

    pg.goto(U + "#inicio"); pg.wait_for_timeout(2000)
    pg.screenshot(path=str(d / "inicio.png"))

    pg.goto(U + "#casos"); pg.wait_for_timeout(1000)
    pg.add_style_tag(content=SEM_TOPO)
    shot("#lista-casos", "casos")
    pg.click('#lista-casos [data-abrir-caso="amazonia-temperatura"]')
    pg.wait_for_selector("#g-serie .main-svg", timeout=60000); pg.wait_for_timeout(1500)
    shot("#form-investigacao", "formulario")
    shot(".selos", "selos")
    shot("#g-serie", "grafico")
    shot(".interpretacao", "interpretacao")
    shot(".painel", "painel")
    pg.evaluate(ABRIR_EXTRAS); pg.wait_for_timeout(1500)
    shot("#g-clima", "ciclo")

    pg.goto(U + "#investigar?v=PRECTOTCORR&i=1990&f=2025&e=mensal&a=0.05&m=area&l=4&A=r%3Asertao&B=p%3A-25.43%2C-49.27%3ACuritiba")
    pg.add_style_tag(content=SEM_TOPO)
    pg.wait_for_selector("#g-serie .main-svg", timeout=90000); pg.wait_for_timeout(1500)
    shot("#g-serie", "mensal")
    shot(".comparacao", "comparacao")
    ctx.close()

    ctx = b.new_context(viewport={"width": 760, "height": 900}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.goto(U + "#assistente"); pg.wait_for_timeout(800)
    pg.fill("#chat-entrada", "Está chovendo menos no Nordeste desde 1990?"); pg.press("#chat-entrada", "Enter")
    pg.wait_for_selector("[data-abrir-assistente]", timeout=90000); pg.wait_for_timeout(800)
    pg.screenshot(path=str(d / "assistente.png"))
    ctx.close()

    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    pg.goto(U + "#casos"); pg.wait_for_timeout(1000)
    pg.click('#lista-casos [data-abrir-caso="cerrado-agua-no-solo"]')
    pg.wait_for_selector("#g-serie .main-svg", timeout=60000); pg.wait_for_timeout(1500)
    pg.locator("#resultado").scroll_into_view_if_needed(); pg.evaluate("window.scrollBy(0,-60)"); pg.wait_for_timeout(500)
    pg.screenshot(path=str(d / "celular.png"))
    ctx.close()
print("ok")
