#!/usr/bin/env python3
"""Lola si Caine: taie un latrat sau un mieunat din sunetul unui clip Krea.
  python3 tools/animale/sunet.py clip.mp4 woof_0 2.04 3.63      -> tools/animale/sunete/woof_0.mp3 (mono, 44.1 kHz)
Bucata are aceleasi secunde ca miscarea din banda anim_<animal>_say<N>.png: gura si sunetul merg impreuna.
Capetele sunt inmuiate (15 ms) si volumul e adus la acelasi varf pentru toate."""
import os, subprocess, sys
src, name, a, b = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sunete', name + '.mp3'); d = b - a
vol = subprocess.run(['ffmpeg', '-v', 'info', '-ss', str(a), '-t', str(d), '-i', src, '-vn', '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
peak = float(vol.split('max_volume:')[1].split('dB')[0])
af = 'afade=t=in:d=0.015,afade=t=out:st=%.3f:d=0.015,volume=%.1fdB,lowpass=f=7000' % (d - 0.015, -3 - peak)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a), '-t', str(d), '-i', src, '-vn', '-ac', '1', '-ar', '44100', '-af', af, '-b:a', '80k', out], check=True)
print(out, round(d, 2), 's', os.path.getsize(out) // 1024, 'KB', 'peak was', peak, 'dB')
