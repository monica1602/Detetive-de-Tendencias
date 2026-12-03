"""Grava a tela do site (Chrome visível no display :0) seguindo a narração de dur.json."""
from playwright.sync_api import sync_playwright
import subprocess, json, time, glob

U = "https://monica1602.github.io/Detetive-de-Tendencias/"
COMP = U + "#investigar?v=PRECTOTCORR&i=1990&f=2025&e=mensal&a=0.05&m=area&l=4&A=r%3Asertao&B=p%3A-25.43%2C-49.27%3ACuritiba"
# O vídeo explica só o site: esconde menções ao desafio (rodapé, sobretítulo da capa e a página Proposta).
LIMPAR = """(()=>{const f=()=>{if(!document.body)return;document.documentElement.classList.add('notranslate');document.querySelectorAll('a[href="#proposta"], footer').forEach(e=>e.style.display='none');
document.querySelectorAll('p,li,span,h1,h2,h3').forEach(e=>{if(/Space Apps|desafio/i.test(e.textContent)&&!e.closest('#proposta'))e.style.display='none'});};
addEventListener('DOMContentLoaded',()=>{const m=document.createElement('meta');m.name='google';m.content='notranslate';document.head.prepend(m);f()});setInterval(f,300);})();"""
D = json.load(open("dur.json")); PAD = 0.5; T = {}

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=sorted(glob.glob("/opt/.devin/chrome/chrome/linux-*/chrome-linux64/chrome"))[-1], headless=False, args=["--window-position=0,0", "--window-size=1448,901", "--force-device-scale-factor=1.3333333", "--disable-infobars", "--no-first-run", "--lang=pt-BR", "--disable-features=Translate,TranslateUI"], ignore_default_args=["--enable-automation"])
    ctx = b.new_context(no_viewport=True, locale="pt-BR"); ctx.add_init_script(LIMPAR); pg = ctx.new_page()
    pg.goto(U + "#inicio", timeout=120000); pg.wait_for_timeout(5000)
    g = pg.evaluate("({ow:outerWidth,oh:outerHeight,iw:innerWidth,ih:innerHeight,dpr:devicePixelRatio})"); print(g, flush=True)
    s = g["dpr"]; bx = round((g["ow"] - g["iw"]) / 2 * s); by = round((g["oh"] - g["ih"]) * s - bx); W = round(g["iw"] * s) // 2 * 2; H = round(g["ih"] * s) // 2 * 2
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "x11grab", "-draw_mouse", "0", "-framerate", "30", "-video_size", f"{W}x{H}", "-i", f":0.0+{bx},{by}", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "14", "raw.mkv"], stdin=subprocess.PIPE)
    T0 = time.time() + 0.25; time.sleep(1.5)
    st = [0.0]
    def seg(k):
        T[k] = time.time() - T0; st[0] = time.time(); return D[k] + PAD
    def resto(L): time.sleep(max(0, L - (time.time() - st[0])))
    def scroll(dist, dur):
        n = max(1, int(dur / 0.04)); t0 = time.time()
        for i in range(n):
            pg.mouse.wheel(0, dist / n); dt = t0 + (i + 1) * dur / n - time.time()
            if dt > 0: time.sleep(dt)
    def ir(sel, off=90):
        pg.evaluate(f"(()=>{{const e=document.querySelector('{sel}');scrollTo({{top:e.getBoundingClientRect().top+scrollY-{off},behavior:'smooth'}})}})()"); time.sleep(1.3)
    def nav(h): pg.click(f'nav a[href="#{h}"]'); pg.mouse.move(1425, 600); time.sleep(1.2)
    pg.mouse.move(900, 450)

    L = seg("home"); time.sleep(5); scroll(650, 5); resto(L)
    nav("casos"); pg.evaluate("scrollTo(0,0)")
    L = seg("casos"); time.sleep(2.5); scroll(250, 3); time.sleep(max(0, L - 7))
    pg.click('#lista-casos [data-abrir-caso="amazonia-temperatura"]'); resto(L)
    pg.wait_for_selector("#g-serie .main-svg", timeout=90000); time.sleep(1); ir("#resultado")
    L = seg("result"); time.sleep(7); scroll(420, 5); resto(L)
    ir(".interpretacao")
    L = seg("interp"); time.sleep(7); scroll(900, 8); resto(L)
    ir("#form-investigacao", 70); pg.select_option("#escala", "anual")
    L = seg("livre1"); time.sleep(0.8)
    pg.check('input[name="modo"][value="ponto"]'); time.sleep(0.4); pg.click("#busca-lugar"); pg.keyboard.type("Curitiba", delay=90); pg.click("#botao-buscar"); time.sleep(2.2)
    ir("#variavel", 300); pg.select_option("#variavel", "PRECTOTCORR"); time.sleep(1.2)
    ir("#botao-investigar", 400); pg.click("#botao-investigar"); resto(L)
    pg.wait_for_function("document.querySelector('.interpretacao') && document.querySelector('.interpretacao').innerText.includes('Curitiba')", timeout=90000)
    time.sleep(1); ir("#resultado")
    L = seg("livre2"); time.sleep(5); scroll(450, 4); resto(L)
    pg.goto(COMP); pg.wait_for_function("document.querySelector('.comparacao')", timeout=120000); time.sleep(1.5); ir("#resultado")
    L = seg("comparar"); time.sleep(3); scroll(500, 4); time.sleep(1); ir(".comparacao", 200); resto(L)
    nav("assistente")
    L = seg("assist"); time.sleep(1)
    pg.click("#chat-entrada"); pg.keyboard.type("Está chovendo menos no Nordeste desde 1990?", delay=55); pg.keyboard.press("Enter")
    pg.wait_for_selector("[data-abrir-assistente]", timeout=90000); time.sleep(1.5); scroll(300, 3); resto(L)
    nav("investigar"); ir(".descobertas", 250)
    L = seg("export"); pg.mouse.move(700, 560); time.sleep(4.5); nav("metodo"); scroll(500, 2.5); nav("glossario"); resto(L)
    nav("inicio"); pg.evaluate("scrollTo(0,0)"); time.sleep(0.8)
    L = seg("end"); time.sleep(L + 1)
    ff.communicate(b"q"); json.dump(T, open("times.json", "w"), indent=1); print(T)
    b.close()
