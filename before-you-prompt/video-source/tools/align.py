"""Force-align the narration script to the supplied recording (word level).

Usage (from video-source/):
    ffmpeg -v error -y -i assets/narration.mp3 -ac 1 -ar 16000 -f s16le build/narration16k.raw
    python3 tools/align.py align/script.txt build/narration16k.raw align/words.json

Requires: pip install pocketsphinx (its English model ships with the package).
The script text must match the recording. "placeholder" is not in the
pronouncing dictionary, so it is aligned as "place holder".
"""
import json
import re
import sys

from pocketsphinx import Decoder

script_path, raw_path, out_path = sys.argv[1:4]

text = open(script_path, encoding='utf-8').read().lower()
text = text.replace('-', ' ').replace('\u2019', "'")
text = text.replace('placeholders', 'place holders').replace('placeholder', 'place holder')
tokens = re.findall(r"[a-z']+", text)

decoder = Decoder(samprate=16000, bestpath=False)
decoder.set_align_text(' '.join(tokens))
decoder.start_utt()
decoder.process_raw(open(raw_path, 'rb').read(), full_utt=True)
decoder.end_utt()

words = []
for seg in decoder.seg():
    if seg.word in ('<s>', '</s>', '<sil>', '[NOISE]'):
        continue
    words.append((seg.word, seg.start_frame / 100, (seg.end_frame + 1) / 100))

if len(words) != len(tokens):
    sys.exit(f'Aligned {len(words)} words but the script has {len(tokens)}')
json.dump(words, open(out_path, 'w'))
print(f'Aligned {len(words)} words')
