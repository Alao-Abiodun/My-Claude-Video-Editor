#!/usr/bin/env bash
# Order-Placed source prep: blur the Goshippo token / Klaviyo API key, then cut the five long pauses.
# usage: scripts/prep_order.sh public/media/order_raw.mp4 public/media/order_edit.mp4
set -euo pipefail
IN=$1; OUT=$2
B1="between(t,103.8,119.3)+between(t,143.2,148.2)+between(t,150.6,166.5)"
B2="between(t,118.7,120.5)"
KEEP="between(t,0,32.5)+between(t,34.2,35.7)+between(t,39.8,43.5)+between(t,44.7,185.0)+between(t,189.3,299.6)"
ffmpeg -y -i "$IN" -filter_complex "\
[0:v]split=3[base][c1][c2];\
[c1]crop=460:70:415:602,boxblur=14:3[b1];\
[c2]crop=460:640:415:60,boxblur=16:3[b2];\
[base][b1]overlay=415:602:enable='$B1'[v1];\
[v1][b2]overlay=415:60:enable='$B2',select='$KEEP',setpts=N/FRAME_RATE/TB[v];\
[0:a]aselect='$KEEP',asetpts=N/SR/TB[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k "$OUT"
