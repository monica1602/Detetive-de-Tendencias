# Vídeo do Detetive de Tendências

Vídeo de 2min26s, em português, que mostra o site publicado em uso e explica como ele funciona.

- [`Detetive_de_Tendencias_video.mp4`](Detetive_de_Tendencias_video.mp4): 1920×1080, H.264 + AAC, com legendas gravadas na imagem.
- [`Detetive_de_Tendencias_video.srt`](Detetive_de_Tendencias_video.srt): as mesmas legendas em arquivo separado.

Para assistir no navegador sem baixar: https://cdn.jsdelivr.net/gh/monica1602/Detetive-de-Tendencias@main/apresentacao/video/Detetive_de_Tendencias_video.mp4

## Roteiro

1. O que é o site.
2. Estudo de caso: temperatura do ar na Amazônia central (1981–2025).
3. Resultado: série histórica, tendência, intervalo de confiança e valor-p.
4. Interpretação em linguagem simples, painel estatístico e limitações.
5. Busca livre: chuva em Curitiba, consultada ao vivo na NASA POWER.
6. Comparação mensal entre o Sertão nordestino e Curitiba.
7. Assistente: "Está chovendo menos no Nordeste desde 1990?".
8. Relatório em PDF, CSV, link compartilhável, método e glossário.

## Como gerar de novo

Requer Python 3, Playwright, Chrome, FFmpeg (com libass) e `edge-tts`, num ambiente Linux com display X (`:0`).

```bash
cd apresentacao/video/fonte
python3 tts.py                  # narração (narr.json -> audio/*.mp3 e dur.json)
DISPLAY=:0 python3 record.py    # grava o site publicado seguindo a duração de cada trecho
python3 edit.py                 # corta, junta com a narração e grava as legendas
```

O texto da narração fica em `fonte/narr.json`. Durante a gravação, `record.py` esconde o rodapé, a página Proposta e a frase da capa que citam a origem do projeto, para que o vídeo trate só do site.
