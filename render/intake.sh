#!/bin/zsh
# Intake of meeting files: zsh render/intake.sh meetings/<YYYY-MM-DD>
# 1) unzips archives into source/  2) inventory (EXIF date, orientation, video length)
# 3) contact sheets of photos and video frames in _review/  4) transcripts (whisper.cpp) in transcripts/
# Needs: ffmpeg, whisper-cli (macOS: brew install ffmpeg whisper-cpp), python3 + Pillow.
# The whisper model (~470 MB) is downloaded on first run to ~/.cache/whisper-cpp/.
set -e
D=${1:?give the meeting folder, e.g. meetings/2026-12-03}
D=${D:A}
ROOT=${0:A:h:h}
CFG=${CLUB_CONFIG:-$ROOT/club.config.json}
LANG_CODE=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1])).get('language','en'))" "$CFG" 2>/dev/null || echo en)
cd "$D"
mkdir -p source _review transcripts
for z in *.zip(N); do [[ -f "_review/.unzipped_${z:r}" ]] && continue; unzip -oq "$z" -d source && touch "_review/.unzipped_${z:r}" && echo "unzipped $z"; done
# Drive and phone archives often contain a folder: flatten it (never overwrite)
for sub in source/*(N/); do mv -n "$sub"/**/*(.N) source/ 2>/dev/null; rm -rf "$sub"; done
for f in *.(jpg|jpeg|JPG|JPEG|png|heic|HEIC|mp4|MP4|mov|MOV)(N); do mv -n "$f" source/; done
MODEL=~/.cache/whisper-cpp/ggml-small.bin
if [[ ! -f $MODEL ]]; then mkdir -p ~/.cache/whisper-cpp; echo "downloading whisper model (once)"; curl -sL -o $MODEL https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin; fi
# video frame strips + transcripts
for v in source/*.(mp4|MP4|mov|MOV)(N); do
  b=${v:t:r}
  [[ -f "_review/v_$b.jpg" ]] || ffmpeg -v error -y -i "$v" -vf "fps=1/2,scale=-2:240,tile=6x2" -frames:v 1 "_review/v_$b.jpg"
  if [[ ! -f "transcripts/$b.json" ]]; then
    ffmpeg -v error -y -i "$v" -ar 16000 -ac 1 _review/.intake.wav
    whisper-cli -m $MODEL -l $LANG_CODE -f _review/.intake.wav -oj -of "transcripts/$b" -np >/dev/null 2>&1 || echo "transcript failed: $b"
  fi
done
rm -f _review/.intake.wav
python3 - "$D" <<'EOF'
import sys, os, json, subprocess
from PIL import Image, ImageOps
D = sys.argv[1]; Z = os.path.join(D, 'source'); A = os.path.join(D, '_review')
fs = sorted(os.listdir(Z)); rows = []; imgs = []
for f in fs:
    p = os.path.join(Z, f); ext = f.lower().rsplit('.', 1)[-1]
    if ext in ('jpg', 'jpeg', 'png'):
        im = Image.open(p); ex = im.getexif(); dt = ex.get(306) or (ex.get_ifd(0x8769).get(36867) if ex else None)
        im = ImageOps.exif_transpose(im); w, h = im.size
        rows.append(f"| {f} | photo | {w}x{h} {'portrait' if h > w else 'landscape'} | {dt or 'no EXIF'} | |"); imgs.append(p)
    elif ext in ('mp4', 'mov'):
        j = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:stream_side_data=rotation:format=duration:format_tags=creation_time', '-of', 'json', p]))
        s = j['streams'][0]; d = float(j['format']['duration']); ct = j['format'].get('tags', {}).get('creation_time', 'none')
        rot = next((x.get('rotation', 0) for x in s.get('side_data_list', []) if 'rotation' in x), 0)
        if abs(int(rot)) % 180 == 90: s['width'], s['height'] = s['height'], s['width']  # portrait stored as landscape + rotation
        tr = ''
        tj = os.path.join(D, 'transcripts', f.rsplit('.', 1)[0] + '.json')
        if os.path.exists(tj): tr = ' '.join(x['text'].strip() for x in json.load(open(tj))['transcription'])[:160]
        rows.append(f"| {f} | video {d:.1f} s | {s['width']}x{s['height']} {'portrait' if s['height'] > s['width'] else 'landscape'} | {ct} | {tr} |")
W = 360
for k in range(0, len(imgs), 12):
    sheet = Image.new('RGB', (W * 4, W * 3), 'white')
    for i, p in enumerate(imgs[k:k + 12]):
        im = ImageOps.exif_transpose(Image.open(p)); im.thumbnail((W, W)); sheet.paste(im, ((i % 4) * W, (i // 4) * W))
    sheet.save(os.path.join(A, f'sheet{k // 12 + 1}.jpg'), quality=80)
    open(os.path.join(A, f'sheet{k // 12 + 1}.txt'), 'w').write('\n'.join(os.path.basename(p) for p in imgs[k:k + 12]))
open(os.path.join(A, 'INVENTORY.md'), 'w').write("# File inventory\n\n| File | Type | Format | Date | Transcript (start) |\n|---|---|---|---|---|\n" + '\n'.join(rows) + '\n')
print(f"{len(imgs)} photos, {len(rows) - len(imgs)} videos -> {A}")
EOF
