#!/usr/bin/env bash
# Assemble the HeadsUp Pay demo video from stills + voiceover segments.
# Each still stays on screen exactly as long as its voiceover lasts,
# with a slow zoom; clips are concatenated in order.
set -euo pipefail
cd "$(dirname "$0")"

FRAMES=(f01_title f02_problem f03_what f04_hud_summary f05_hud_event f06_hud_confirm f07_telegram f08_how f09_close)
rm -f seg*.mp4 concat.txt headsup-pay-demo.mp4

for i in "${!FRAMES[@]}"; do
  n=$(printf '%02d' $((i + 1)))
  dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "audio/seg${n}.mp3")
  frames=$(python3 -c "import math; print(math.ceil(float('$dur') * 30))")
  ffmpeg -y -v error -loop 1 -framerate 30 -i "frames/${FRAMES[$i]}.png" -i "audio/seg${n}.mp3" \
    -vf "zoompan=z='min(zoom+0.0005,1.06)':d=1:s=1280x720:fps=30,format=yuv420p" \
    -frames:v "$frames" -c:v libx264 -preset veryfast -crf 20 \
    -c:a aac -b:a 128k -shortest "seg${n}.mp4"
  echo "file 'seg${n}.mp4'" >> concat.txt
  echo "seg${n}: ${dur}s -> ${frames} frames"
done

ffmpeg -y -v error -f concat -safe 0 -i concat.txt -c copy headsup-pay-demo.mp4
ffprobe -v error -show_entries format=duration,size -of default=noprint_wrappers=1 headsup-pay-demo.mp4
