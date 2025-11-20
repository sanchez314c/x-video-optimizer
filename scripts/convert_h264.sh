#!/bin/bash
set -e

# Convert H.265 to H.264 for universal compatibility

if [ $# -eq 0 ]; then
    echo "Usage: $0 <h265_file.mp4>"
    echo "This converts H.265 video to H.264 for better compatibility"
    exit 1
fi

INPUT="$1"
OUTPUT="${INPUT%.mp4}_h264.mp4"

echo "Converting H.265 to H.264..."
echo "Input:  $INPUT"
echo "Output: $OUTPUT"

if ffmpeg -i "$INPUT" \
    -c:v libx264 \
    -preset medium \
    -crf 24 \
    -profile:v high \
    -level 4.0 \
    -c:a copy \
    -movflags +faststart \
    -y "$OUTPUT"; then
    echo "Conversion complete!"
    echo "Output file: $OUTPUT"
else
    echo "Conversion failed" >&2
    exit 1
fi