"""Corta a gravação (raw.mkv) por trecho, junta com a narração e grava as legendas no vídeo final."""
import json, re, subprocess, pathlib
D = json.load(open("dur.json")); T = json.load(open("times.json")); PAD = 0.5
narr = json.load(open("narr.json")); keys = [k for k, _ in narr]
pathlib.Path("clips").mkdir(exist_ok=True); lst = []
for i, k in enumerate(keys):
    L = D[k] + PAD + (0.8 if k == "end" else 0); t = T[k]
    vf = "scale=1920:1080:flags=lanczos,fps=30,format=yuv420p"
    if i == 0: vf += ",fade=t=in:st=0:d=0.8"
    if k == "end": vf += f",fade=t=out:st={L-1.2:.2f}:d=1.2"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.3f}", "-t", f"{L:.3f}", "-i", "raw.mkv", "-i", f"audio/{k}.mp3",
        "-filter_complex", f"[0:v]{vf}[v];[1:a]aresample=48000,apad,atrim=0:{L:.3f},afade=t=in:d=0.05[a]", "-map", "[v]", "-map", "[a]",
        "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2", f"clips/{i:02d}.mp4"], check=True)
    lst.append(f"file 'clips/{i:02d}.mp4'")
open("list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt", "-c", "copy", "clips/sem_legenda.mp4"], check=True)

def ts(x): h, r = divmod(x, 3600); m, s = divmod(r, 60); return f"{int(h):02d}:{int(m):02d}:{s:06.3f}".replace(".", ",")
srt, n, ini = [], 1, 0.0
for k, txt in narr:
    partes = [p for p in re.split(r"(?<=[.?!:])\s+", txt) if p]
    tot = sum(len(p) for p in partes); t = ini
    for p in partes:
        dur = D[k] * len(p) / tot
        srt.append(f"{n}\n{ts(t)} --> {ts(t + dur)}\n{p}\n"); n += 1; t += dur
    ini += D[k] + PAD + (0.8 if k == "end" else 0)
out = pathlib.Path("..")
(out / "Detetive_de_Tendencias_video.srt").write_text("\n".join(srt), encoding="utf-8")
estilo = "FontName=DejaVu Sans,FontSize=12,PrimaryColour=&H00FFFFFF,BackColour=&H99000000,BorderStyle=4,Outline=0,Shadow=0,MarginV=14,MarginL=40,MarginR=40"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "clips/sem_legenda.mp4", "-vf", f"subtitles=../Detetive_de_Tendencias_video.srt:force_style='{estilo}'",
    "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-c:a", "copy", "-movflags", "+faststart", "../Detetive_de_Tendencias_video.mp4"], check=True)
print(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration,size", "-of", "csv=p=0", "../Detetive_de_Tendencias_video.mp4"]).decode())
