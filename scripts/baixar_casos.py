"""Baixa da API NASA POWER as séries usadas nos estudos de caso e grava
dados/casos.json. Esses dados são o plano B do site quando a API não responde.

Uso: python3 scripts/baixar_casos.py
"""
import datetime
import json
import math
import urllib.parse
import urllib.request

BASE = "https://power.larc.nasa.gov/api/temporal/monthly/"
INICIO, FIM = 1981, 2025

CASOS = [
    {"id": "amazonia-temperatura", "parametro": "T2M", "area": [-5, -62, -1, -58]},
    {"id": "nordeste-chuva", "parametro": "PRECTOTCORR", "area": [-9, -41, -5, -37]},
    {"id": "sao-paulo-temperatura", "parametro": "T2M", "ponto": [-23.55, -46.63]},
    {"id": "cerrado-agua-no-solo", "parametro": "GWETROOT", "area": [-12, -47, -8, -43]},
    {"id": "atlantico-superficie", "parametro": "TS", "ponto": [-25.0, -40.0]},
]


def url_caso(c):
    q = {"parameters": c["parametro"], "community": "AG", "start": INICIO, "end": FIM, "format": "JSON"}
    if "ponto" in c:
        q.update(latitude=c["ponto"][0], longitude=c["ponto"][1])
        return BASE + "point?" + urllib.parse.urlencode(q)
    s, w, n, e = c["area"]
    q.update({"latitude-min": s, "latitude-max": n, "longitude-min": w, "longitude-max": e})
    return BASE + "regional?" + urllib.parse.urlencode(q)


def media_espacial(features, parametro):
    """Média ponderada por cos(latitude) dos pontos de grade válidos, mês a mês."""
    serie = {}
    for f in features:
        lat = f["geometry"]["coordinates"][1]
        peso = math.cos(math.radians(lat))
        for k, v in f["properties"]["parameter"][parametro].items():
            if k.endswith("13") or v == -999:
                continue
            soma, pesos = serie.get(k, (0.0, 0.0))
            serie[k] = (soma + v * peso, pesos + peso)
    return {k: s / p for k, (s, p) in serie.items()}


def main():
    saida = {"obtidoEm": datetime.date.today().isoformat(), "inicio": INICIO, "fim": FIM, "casos": {}}
    for c in CASOS:
        url = url_caso(c)
        with urllib.request.urlopen(url, timeout=120) as r:
            d = json.load(r)
        feats = d.get("features") or [d]
        mensal = media_espacial(feats, c["parametro"])
        valores = []
        for ano in range(INICIO, FIM + 1):
            for mes in range(1, 13):
                v = mensal.get(f"{ano}{mes:02d}")
                valores.append(None if v is None else round(v, 4))
        saida["casos"][c["id"]] = {
            "parametro": c["parametro"], "url": url, "pontosDeGrade": len(feats),
            "fontes": d.get("header", {}).get("sources", []), "valores": valores,
        }
        print(c["id"], len(feats), "pontos de grade")
    with open("dados/casos.json", "w", encoding="utf-8") as f:
        json.dump(saida, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main()
