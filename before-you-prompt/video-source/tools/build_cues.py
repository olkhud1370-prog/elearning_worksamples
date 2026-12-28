"""Build the edit timeline from the word alignment.

Reads align/script.txt and align/words.json (source times in the original
recording), applies the reading holds below, and writes:
  cues.js / cues.json      named cue times in the final (edited) timeline
  build/narration_edit.wav editing copy of the narration with holds inserted
  ../media/captions.vtt    WebVTT captions on the edited timeline

The original assets/narration.mp3 is never modified.
Run from video-source/:  python3 tools/build_cues.py
"""
import json
import re
import subprocess

SOURCE_DURATION = 188.682438

# (source time, seconds of silence inserted). Every insert sits inside a
# measured pause in the recording, so no word or breath is cut.
HOLDS = [
    (0.00, 1.0, 'Lead-in before the first line'),
    (25.00, 9.5, 'Read the full original prompt'),
    (38.00, 1.0, 'Transition to the scenario policy'),
    (58.90, 2.5, 'Read the full policy together'),
    (77.25, 1.0, 'Hold both guiding questions together'),
    (79.80, 1.0, 'Transition back to the prompt editor'),
    (133.50, 1.5, 'Resolve wording into the revised prompt'),
    (135.55, 8.0, 'Read the full revised prompt'),
    (161.30, 1.2, 'Transition to the closing photograph'),
    (SOURCE_DURATION, 6.0, 'End frame: Put it into practice'),
]


def out_time(t):
    return round(t + sum(d for s, d, _ in HOLDS if s <= t), 3)


def norm(text):
    text = text.lower().replace('-', ' ').replace('\u2019', "'")
    text = text.replace('placeholders', 'place holders').replace('placeholder', 'place holder')
    return re.findall(r"[a-z']+", text)


script = open('align/script.txt', encoding='utf-8').read().strip()
words = [(re.sub(r'\(\d+\)$', '', w), s, e) for w, s, e in json.load(open('align/words.json'))]
tokens = [w for w, _, _ in words]


def find(phrase, after=0.0, which='start'):
    """Source time of the first occurrence of phrase starting at or after `after`."""
    p = norm(phrase)
    for i in range(len(tokens) - len(p) + 1):
        if tokens[i:i + len(p)] == p and words[i][1] >= after:
            return words[i][1] if which == 'start' else words[i + len(p) - 1][2]
    raise SystemExit(f'Phrase not found: {phrase!r} after {after}')


CUE_PHRASES = [
    # name, phrase, anchor cue (search after), start or end
    ('s1_line1', 'You need to write', None, 'start'),
    ('s1_save_time', 'To save some time', None, 'start'),
    ('s1_gather', 'You gather the relevant details', None, 'start'),
    ('s1_put_together', 'put together a prompt', None, 'start'),
    ('s2_before_submit', 'Before you hit submit', None, 'start'),
    ('s2_hit_submit', 'hit submit', None, 'start'),
    ('s2_closer_look', 'closer look', None, 'start'),
    ('s2_even_routine', 'Even a routine workplace task', None, 'start'),
    ('s2_lets_look', "Let's look at an example", None, 'start'),
    ('s2_lets_look_end', "Let's look at an example", None, 'end'),
    ('s2_first_glance', 'At first glance', None, 'start'),
    ('s2_context', 'context', 's2_first_glance', 'start'),
    ('s2_task', 'the task', 's2_first_glance', 'start'),
    ('s2_tone', 'desired tone', 's2_first_glance', 'start'),
    ('s2_but_also', 'But it also contains', None, 'start'),
    ('s2_sensitive', 'sensitive information', 's2_but_also', 'start'),
    ('s2_sensitive_end', 'sensitive information', 's2_but_also', 'end'),
    ('s3_scenario', 'In this scenario', None, 'start'),
    ('s3_approved', 'use an approved AI tool', None, 'start'),
    ('s3_however', 'However its policy', None, 'start'),
    ('s3_records', 'identifiable customer records', None, 'start'),
    ('s3_histories', 'individual customer histories', None, 'start'),
    ('s3_contract', 'confidential contract information', None, 'start'),
    ('s3_generalized', 'Generalized non identifying', None, 'start'),
    ('s3_generalized_end', 'context is permitted', None, 'end'),
    ('s4_so_how', 'So how can we revise', None, 'start'),
    ('s4_start_review', 'Start by reviewing', None, 'start'),
    ('s4_two_questions', 'two questions', None, 'start'),
    ('s4_q1', 'Am I permitted to share', None, 'start'),
    ('s4_q2', 'And what information does the tool', None, 'start'),
    ('s4_q2_end', 'complete the task', 's4_q2', 'end'),
    ('s4_apply', "Let's apply these questions", None, 'start'),
    ('s4_apply_end', 'to our example', 's4_apply', 'end'),
    ('s5_first', 'First consider', None, 'start'),
    ('s5_name', "customer's name and account number", None, 'start'),
    ('s5_account', 'account number', 's5_first', 'start'),
    ('s5_neither', 'Neither is needed', None, 'start'),
    ('s5_remove', 'remove the account number', None, 'start'),
    ('s5_remove_end', 'remove the account number', None, 'end'),
    ('s5_replace', "replace the customer's name", None, 'start'),
    ('s5_placeholder', 'place holder', 's5_replace', 'start'),
    ('s5_placeholder_end', 'place holder', 's5_replace', 'end'),
    ('s6_next', 'Next look at the reason', None, 'start'),
    ('s6_dispute', 'The confidential contract dispute', None, 'start'),
    ('s6_some_context', 'some context about the delay', None, 'start'),
    ('s6_replace', 'We can replace the specific reason', None, 'start'),
    ('s6_general', 'more general description', None, 'start'),
    ('s6_supply', 'supply delays', None, 'start'),
    ('s6_supply_end', 'supply delays', None, 'end'),
    ('s7_now', "Now consider the customer's previous", None, 'start'),
    ('s7_previous', 'previous delivery delays', None, 'start'),
    ('s7_helps', 'This information helps explain', None, 'start'),
    ('s7_history', "the individual customer's history", None, 'start'),
    ('s7_cannot', 'cannot be shared', 's7_history', 'start'),
    ('s7_cannot_end', 'cannot be shared', 's7_history', 'end'),
    ('s7_instead', 'Instead we can communicate', None, 'start'),
    ('s7_acknowledge', 'acknowledge any inconvenience', None, 'start'),
    ('s7_acknowledge_end', 'potential frustration', None, 'end'),
    ('s8_finally', 'Finally the three', None, 'start'),
    ('s8_three_day', 'three business day delay', None, 'start'),
    ('s8_requested_tone', 'the requested tone', None, 'start'),
    ('s8_permitted_relevant', 'permitted and relevant', 's8_finally', 'start'),
    ('s8_keep', 'We can keep those details', None, 'start'),
    ('s8_keep_end', 'We can keep those details', None, 'end'),
    ('s9_take_look', 'Take a look at our revised prompt', None, 'start'),
    ('s9_take_look_end', 'Take a look at our revised prompt', None, 'end'),
    ('s9_kept', "We've kept the information", None, 'start'),
    ('s9_removing', 'removing or replacing', None, 'start'),
    ('s9_removing_end', 'cannot be shared', 's9_removing', 'end'),
    ('s9_once', 'Once the draft is generated', None, 'start'),
    ('s9_review', 'review it for accuracy', None, 'start'),
    ('s9_add', 'add the necessary', None, 'start'),
    ('s9_add_end', 'approved systems', 's9_add', 'end'),
    ('s9_same', 'The same approach applies', None, 'start'),
    ('s9_drafting', 'drafting communications', None, 'start'),
    ('s9_summarizing', 'summarizing information', None, 'start'),
    ('s9_preparing', 'preparing documents', None, 'start'),
    ('s9_preparing_end', 'preparing documents', None, 'end'),
    ('s10_before', 'Before submitting a prompt', None, 'start'),
    ('s10_check', 'check what your organization permits', None, 'start'),
    ('s10_retain', 'Retain the relevant', None, 'start'),
    ('s10_remove', 'remove unnecessary details', None, 'start'),
    ('s10_generalize', 'use generalizations or place holders', None, 'start'),
    ('s10_generalize_end', 'appropriate and permitted', None, 'end'),
    ('s10_effective', 'Effective prompting', None, 'start'),
    ('s10_right_info', "It's about providing the right information", None, 'start'),
    ('s10_right_info_word', 'the right information', 's10_right_info', 'start'),
    ('s10_within', 'within the right boundaries', None, 'start'),
    ('s10_within_end', 'within the right boundaries', None, 'end'),
    ('s10_practice', "Now let's put that approach", None, 'start'),
    ('s10_practice_end', 'into practice', None, 'end'),
]

source_cues = {}
for name, phrase, anchor, which in CUE_PHRASES:
    after = source_cues[anchor] if anchor else 0.0
    source_cues[name] = round(find(phrase, after, which), 3)

cues = {k: out_time(v) for k, v in source_cues.items()}
duration = round(SOURCE_DURATION + sum(d for _, d, _ in HOLDS), 3)
holds_out = [dict(source=s, output=out_time(s) - d if s else 0.0, seconds=d, purpose=p)
             for s, d, p in HOLDS]

json.dump(dict(duration=duration, fps=30, holds=holds_out, cues=cues, source_cues=source_cues),
          open('cues.json', 'w'), indent=1)
with open('cues.js', 'w') as f:
    f.write('// Generated by tools/build_cues.py. Times are seconds on the edited timeline.\n')
    f.write('window.TIMELINE = ' + json.dumps(dict(duration=duration, fps=30, holds=holds_out)) + ';\n')
    f.write('window.CUE = ' + json.dumps(cues, indent=1) + ';\n')

# Edited audio: original recording with silence inserted at each hold.
parts, labels, prev = [], [], 0.0
inputs = ['-i', 'assets/narration.mp3']
for i, (s, d, _) in enumerate(HOLDS):
    if s > prev:
        parts.append(f'[0:a]atrim={prev}:{s},asetpts=PTS-STARTPTS[a{i}];')
        labels.append(f'[a{i}]')
    parts.append(f'anullsrc=r=44100:cl=mono,atrim=0:{d}[s{i}];')
    labels.append(f'[s{i}]')
    prev = s
if prev < SOURCE_DURATION:
    parts.append(f'[0:a]atrim={prev},asetpts=PTS-STARTPTS[aend];')
    labels.append('[aend]')
graph = ''.join(parts) + ''.join(labels) + f'concat=n={len(labels)}:v=0:a=1[out]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', graph,
                '-map', '[out]', '-ar', '44100', '-ac', '1', 'build/narration_edit.wav'], check=True)

# Captions: one or two lines, split at punctuation or word boundaries.
def vtt(t):
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    return f'{int(h):02d}:{int(m):02d}:{s:06.3f}'


CONJ = {'and', 'but', 'or', 'while', 'whether', 'within', 'with', 'by', 'without', 'such', 'because', 'to', 'that'}


def split_balanced(items, limit=74):
    """Split a sentence into caption-sized pieces at natural phrase boundaries."""
    text = ' '.join(w for w, _ in items)
    if len(text) <= limit:
        return [items]
    best, best_score = 1, None
    for k in range(1, len(items)):
        left = ' '.join(w for w, _ in items[:k])
        right = ' '.join(w for w, _ in items[k:])
        score = abs(len(left) - len(right))
        if left.endswith(','):
            score -= 30
        if items[k][0].lower().strip(',') in CONJ:
            score -= 18
        if len(left) < 16 or len(right) < 16:
            score += 60
        if best_score is None or score < best_score:
            best, best_score = k, score
    return split_balanced(items[:best], limit) + split_balanced(items[best:], limit)


sentences = re.split(r'(?<=[.?!])\s+', script.replace('\n', ' '))
chunks, wi = [], 0
for sent in sentences:
    disp = sent.split()
    counts = [len(norm(w)) for w in disp]
    groups = split_balanced(list(zip(disp, counts)))
    for g in groups:
        n = sum(c for _, c in g)
        start, end = words[wi][1], words[wi + n - 1][2]
        wi += n
        chunks.append([out_time(start), out_time(end), ' '.join(x for x, _ in g)])
assert wi == len(words), (wi, len(words))


def two_lines(text):
    if len(text) <= 42:
        return text
    ws = text.split()
    best = min(range(1, len(ws)), key=lambda k: abs(len(' '.join(ws[:k])) - len(' '.join(ws[k:]))))
    return ' '.join(ws[:best]) + '\n' + ' '.join(ws[best:])


with open('../media/captions.vtt', 'w', encoding='utf-8') as f:
    f.write('WEBVTT\n\n')
    for i, (s, e, text) in enumerate(chunks):
        nxt = chunks[i + 1][0] if i + 1 < len(chunks) else e + 1.5
        e = min(max(e + 0.25, s + 1.0), nxt - 0.04)
        f.write(f'{i + 1}\n{vtt(s)} --> {vtt(e)}\n{two_lines(text)}\n\n')

with open('cue-sheet.md', 'w', encoding='utf-8') as f:
    f.write('# Cue sheet\n\nGenerated by tools/build_cues.py from the word alignment. '
            'Source = time in the original narration.mp3. Output = time in the rendered video.\n\n')
    f.write(f'Final duration: {duration:.2f} s ({int(duration // 60)}:{duration % 60:05.2f}). '
            f'Original recording: {SOURCE_DURATION:.2f} s.\n\n## Reading holds inserted\n\n'
            '| Source (s) | Output (s) | Added (s) | Purpose |\n|---:|---:|---:|---|\n')
    for h in holds_out:
        f.write(f"| {h['source']:.2f} | {h['output']:.2f} | {h['seconds']:.1f} | {h['purpose']} |\n")
    f.write('\n## Visual cues\n\n| Cue | Source (s) | Output (s) | Spoken phrase |\n|---|---:|---:|---|\n')
    for name, phrase, anchor, which in CUE_PHRASES:
        f.write(f'| {name} | {source_cues[name]:.2f} | {cues[name]:.2f} | {which} of "{phrase}" |\n')

print('duration', duration, 'cues', len(cues), 'captions', len(chunks))
