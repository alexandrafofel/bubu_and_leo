# Cuts the recorded George lines (george-raw/<hero>_<lang>_<mid|nest>.mp3, ten lines each, made with Krea: Boon with Seed Audio 1.5
# and his own start-card clips as reference voice, Killer with ElevenLabs Jessica) into one clip per line:
# george-clips/<lang>/<level>_<mid|nest>_<b|k>.mp3. The cut is the same as for the start card (intro_split.choose: silences and
# the expected length of every line). Then: python3 tools/pack-george.py
import os, subprocess, json
import george as G
from intro_split import probe, choose

def main():
    rep = {}
    for lang in ('ro', 'en'):
        os.makedirs('george-clips/' + lang, exist_ok=True)
        for who in ('b', 'k'):
            for kind in ('mid', 'nest'):
                path = 'george-raw/%s_%s_%s.mp3' % (who, lang, kind)
                if not os.path.exists(path): print('lipseste', path); continue
                L = G.lines(lang, who, kind)
                dur, gaps = probe(path); segs, a = choose(dur, gaps, [t for _, t in L])
                for (key, t), (s, e) in zip(L, segs):
                    s = max(0, s - 0.06); e = min(dur, e + 0.12); out = 'george-clips/%s/%s_%s_%s.mp3' % (lang, key, kind, who)
                    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-ss', '%.3f' % s, '-to', '%.3f' % e, '-ac', '1', '-ar', '24000', '-b:a', '40k', out], check=True)
                    rep[out] = [round(s, 2), round(e, 2), t]
    json.dump(rep, open('george-split-report.json', 'w'), ensure_ascii=False, indent=1)
    print(len(rep), 'clips')

if __name__ == '__main__':
    main()
