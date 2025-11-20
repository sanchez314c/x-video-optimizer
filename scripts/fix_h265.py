#!/usr/bin/env python3
"""
Fix H.265 video compatibility issues
"""

import subprocess
import sys
import os

def fix_h265(input_file):
    """Fix H.265 file for better compatibility"""

    # Create output filename
    input_path = os.path.splitext(input_file)
    output_file = f"{input_path[0]}_fixed{input_path[1]}"

    print(f"🔧 Fixing H.265 file: {input_file}")
    print(f"📤 Output: {output_file}")

    cmd = [
        'ffmpeg',
        '-i', input_file,
        '-c:v', 'copy',      # Copy video stream without re-encoding
        '-c:a', 'copy',      # Copy audio stream
        '-movflags', '+faststart',  # Add faststart for streaming
        '-brand', 'mp42',    # Ensure mp42 brand for better compatibility
        '-y',               # Overwrite output
        output_file
    ]

    try:
        print("\n🚀 Running fix...")
        process = subprocess.run(cmd, capture_output=True, text=True)

        if process.returncode == 0:
            print(f"\n✅ Successfully fixed H.265 file!")
            print(f"📁 Output saved as: {output_file}")

            # Get file sizes
            original_size = os.path.getsize(input_file)
            fixed_size = os.path.getsize(output_file)

            print(f"\n📏 File sizes:")
            print(f"   Original: {original_size / (1024*1024):.1f} MB")
            print(f"   Fixed:    {fixed_size / (1024*1024):.1f} MB")

            return True
        else:
            print(f"\n❌ Error fixing file:")
            print(process.stderr)
            return False

    except Exception as e:
        print(f"\n❌ Exception: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python3 fix_h265.py <input_h265_file.mp4>")
        sys.exit(1)

    input_file = sys.argv[1]
    if not os.path.exists(input_file):
        print(f"❌ File not found: {input_file}")
        sys.exit(1)

    if not input_file.lower().endswith('.mp4'):
        print("❌ Input file must be an MP4 file")
        sys.exit(1)

    fix_h265(input_file)