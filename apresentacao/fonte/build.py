"""Gera ../Detetive_de_Tendencias_apresentacao.html (autocontido, com fontes e imagens embutidas)."""
import base64, pathlib, re

d = pathlib.Path(__file__).parent
b64 = lambda f: base64.b64encode((d / f).read_bytes()).decode()

fonts = (
    "@font-face{font-family:'Source Serif 4';font-weight:600;"
    f"src:url(data:font/woff2;base64,{b64('fonts/serif.woff2')}) format('woff2')}}"
    "@font-face{font-family:'Inter';font-weight:100 900;"
    f"src:url(data:font/woff2;base64,{b64('fonts/inter.woff2')}) format('woff2')}}"
)
nav = """<script>
(function(){const s=[...document.querySelectorAll('.slide')];
function fit(){const k=Math.min(innerWidth/1330,1);s.forEach(e=>{e.style.zoom=k});}
addEventListener('resize',fit);fit();
addEventListener('keydown',e=>{const d=s.map(x=>Math.abs(x.getBoundingClientRect().top)),fim=scrollY+innerHeight>=document.documentElement.scrollHeight-2,i=fim?s.length-1:d.indexOf(Math.min(...d));
 if(['ArrowRight','ArrowDown','PageDown',' '].includes(e.key)){e.preventDefault();s[Math.min(i+1,s.length-1)].scrollIntoView({behavior:'smooth'});}
 if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();s[Math.max(i-1,0)].scrollIntoView({behavior:'smooth'});}});})();
</script>"""

body = (d / "slides.html").read_text(encoding="utf-8")
body = re.sub(r"img/[\w.-]+\.png", lambda m: "data:image/png;base64," + b64(m.group(0)), body)
css = (d / "style.css").read_text(encoding="utf-8") + ""
html = f"""<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Detetive de Tendências — apresentação</title><style>{fonts}\n{css}</style></head><body>
{body}
{nav}</body></html>"""
out = d.parent / "Detetive_de_Tendencias_apresentacao.html"
out.write_text(html, encoding="utf-8")
print("ok", out, len(html) // 1024, "KB")
