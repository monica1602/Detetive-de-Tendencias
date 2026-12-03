# Apresentação do Detetive de Tendências

Apresentação de 12 slides, em português, que explica como o site [Detetive de Tendências](https://monica1602.github.io/Detetive-de-Tendencias/) funciona. As imagens são capturas de tela do site publicado.

Abrir no navegador (as setas do teclado passam os slides): https://monica1602.github.io/Detetive-de-Tendencias/apresentacao/Detetive_de_Tendencias_apresentacao.html

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `Detetive_de_Tendencias_apresentacao.pdf` | Apresentar ou enviar |
| `Detetive_de_Tendencias_apresentacao.pptx` | Abrir no PowerPoint (cada slide é uma imagem, sem texto editável) |
| `Detetive_de_Tendencias_apresentacao.html` | Abrir no navegador |
| `fonte/` | Código que gera a apresentação |

## Slides

1. Capa
2. O que é o site
3. Como funciona (5 passos)
4. Os dados da NASA POWER
5. O resultado: direção, taxa por década, valor-p
6. Interpretação em linguagem simples e limitações
7. Métodos estatísticos e regra de decisão
8. Escala mensal e comparação entre regiões
9. Os cinco estudos de caso
10. Assistente do Detetive
11. Exportar e compartilhar (e a versão para celular)
12. Encerramento

## Como editar e gerar de novo

Requer Python com `playwright`, `pillow` e `python-pptx`, e o Chrome com CDP em `localhost:29229`.

1. Textos e layout: `fonte/slides.html` e `fonte/style.css`.
2. Capturas de tela do site (opcional): `python3 fonte/capturas.py`.
3. HTML autocontido: `python3 fonte/build.py`.
4. Imagens dos slides: `python3 fonte/render.py 2`.
5. PDF e PPTX: `python3 fonte/exportar.py`.

Fontes Inter e Source Serif 4, licença SIL Open Font License.

## Vídeo

O vídeo de demonstração do site, com narração e legendas, está em [`video/`](video/).
