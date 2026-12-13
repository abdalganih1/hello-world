"""Cut a piece out of an existing George take, at a silence, so a line can be rebuilt without a new TTS request
(used when the voice key is refused or out of credit).
Usage:
  python3 cut_take.py IN.mp3 --silences                 list the silences (start-end) to choose a cut point
  python3 cut_take.py IN.mp3 OUT.mp3 --to 4.12          keep 0 .. 4.12 s
  python3 cut_take.py IN.mp3 OUT.mp3 --from 2.78        keep 2.78 s .. end
  python3 cut_take.py IN.mp3 OUT.mp3 --from 1.0 --to 3.5
A 15 ms fade is put on each cut edge so it does not click. Check the result with whisper_check.py."""
import argparse, re, subprocess
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()
ap = argparse.ArgumentParser()
ap.add_argument("inp"); ap.add_argument("out", nargs="?")
ap.add_argument("--silences", action="store_true"); ap.add_argument("--db", type=float, default=-35); ap.add_argument("--min", type=float, default=0.12)
ap.add_argument("--from", dest="t0", type=float, default=0.0); ap.add_argument("--to", dest="t1", type=float)
a = ap.parse_args()

def duration(p):
    e = subprocess.run([FF, "-i", p], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", e).groups(); return int(h) * 3600 + int(m) * 60 + float(s)

if a.silences:
    e = subprocess.run([FF, "-hide_banner", "-i", a.inp, "-af", f"silencedetect=noise={a.db}dB:d={a.min}", "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", e)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", e)]
    print(f"duration {duration(a.inp):.2f}s");
    for s, t in zip(st, en + [None] * (len(st) - len(en))): print(f"  silence {s:.2f} - {t if t is None else round(t, 2)}   (cut around {s + 0.05:.2f})")
    raise SystemExit
if not a.out: raise SystemExit("OUT.mp3 is needed (or --silences)")
end = a.t1 if a.t1 is not None else duration(a.inp); d = end - a.t0
af = f"afade=t=in:st=0:d=0.015,afade=t=out:st={max(0, d - 0.015):.3f}:d=0.015"
subprocess.run([FF, "-y", "-v", "error", "-ss", f"{a.t0:.3f}", "-t", f"{d:.3f}", "-i", a.inp, "-af", af, "-c:a", "libmp3lame", "-b:a", "128k", "-ar", "44100", a.out], check=True)
print(f"{a.out}: {d:.2f}s  (from {a.t0:.2f} to {end:.2f})")
