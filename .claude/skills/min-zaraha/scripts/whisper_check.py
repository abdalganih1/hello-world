"""Hear what a take says (Arabic), to check a George take or a cut piece before it goes in the timeline.
Usage: python3 whisper_check.py A.mp3 [B.mp3 ...] [--model medium] [--expect "النص المتوقع"]
Prints the duration, what Whisper heard, and (with --expect) a similarity ratio. Whisper cannot judge accent or delivery,
writes numbers as digits and English terms sometimes in Arabic letters: those differences are expected, not errors.
faster_whisper is given a decoded numpy array: passing a file path fails inside av (metadata_errors TypeError)."""
import argparse, difflib, re, subprocess
import numpy as np
import imageio_ffmpeg
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser(); ap.add_argument("files", nargs="+"); ap.add_argument("--model", default="medium"); ap.add_argument("--expect")
a = ap.parse_args()
FF = imageio_ffmpeg.get_ffmpeg_exe(); model = WhisperModel(a.model, device="cpu", compute_type="int8")
norm = lambda s: re.sub(r"[ً-ْـ.,،؟?!…:]", "", s).replace("أ", "ا").replace("إ", "ا").replace("آ", "ا").replace("ة", "ه").replace("ى", "ي").split()
for f in a.files:
    pcm = subprocess.run([FF, "-v", "error", "-i", f, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, np.float32).copy(); segs, _ = model.transcribe(x, language="ar", beam_size=5); heard = " ".join(s.text.strip() for s in segs)
    line = f"{f}  {len(x) / 16000:.2f}s  heard: {heard}"
    if a.expect: line += f"  sim={difflib.SequenceMatcher(None, norm(a.expect), norm(heard)).ratio():.2f}"
    print(line)
