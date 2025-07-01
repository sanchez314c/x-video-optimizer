#!/usr/bin/env python3
"""
Test FFmpeg installation and capabilities
"""

import subprocess
import sys

def test_ffmpeg():
    """Test FFmpeg installation and capabilities"""
    print("🔍 Testing FFmpeg Installation")
    print("=" * 50)

    # Test 1: Check if FFmpeg is installed
    try:
        result = subprocess.run(['ffmpeg', '-version'], capture_output=True, text=True)
        if result.returncode == 0:
            print("✅ FFmpeg is installed")
            version = result.stdout.split()[2]
            print(f"   Version: {version}")
        else:
            print("❌ FFmpeg test failed")
            return False
    except FileNotFoundError:
        print("❌ FFmpeg not found")
        return False

    # Test 2: Check available encoders
    print("\n📹 Video Encoders:")
    result = subprocess.run(['ffmpeg', '-encoders'], capture_output=True, text=True)

    if 'libx264' in result.stdout:
        print("✅ H.264 (libx264) - Software encoder")
    else:
        print("❌ H.264 (libx264) - Not found")

    if 'libx265' in result.stdout:
        print("✅ H.265 (libx265) - Software encoder")
    else:
        print("❌ H.265 (libx265) - Not found")

    # Test 3: Check hardware acceleration
    print("\n⚡ Hardware Acceleration:")
    result = subprocess.run(['ffmpeg', '-hwaccels'], capture_output=True, text=True)

    if 'videotoolbox' in result.stdout:
        print("✅ VideoToolbox - macOS hardware acceleration")
        if 'h264_videotoolbox' in result.stdout:
            print("✅ H.264 VideoToolbox - Hardware H.264 encoding")
        else:
            print("⚠️ H.264 VideoToolbox - Not available")
        if 'hevc_videotoolbox' in result.stdout:
            print("⚠️ HEVC VideoToolbox - Available but may have level issues")
        else:
            print("✅ HEVC VideoToolbox - Not detected (software will be used)")
    else:
        print("⚠️ VideoToolbox - Not available (software encoding only)")

    # Test 4: Check audio encoder
    if 'aac' in result.stdout:
        print("✅ AAC Audio Encoder - Available")
    else:
        print("❌ AAC Audio Encoder - Not found")

    # Test 5: Quick functionality test
    print("\n🧪 Quick Functionality Test:")
    try:
        # Create a test video generation command
        test_cmd = [
            'ffmpeg',
            '-hide_banner',
            '-f', 'lavfi',
            '-i', 'testsrc=duration=1:size=320x240:rate=1',
            '-c:v', 'libx264',
            '-c:a', 'aac',
            '-y',
            '/tmp/test_output.mp4'
        ]

        result = subprocess.run(test_cmd, capture_output=True, text=True, timeout=10)

        if result.returncode == 0:
            print("✅ FFmpeg test encode successful")
            # Clean up
            subprocess.run(['rm', '-f', '/tmp/test_output.mp4'], capture_output=True)
        else:
            print("⚠️ FFmpeg test encode failed")
            if result.stderr:
                print(f"   Error: {result.stderr[:100]}")

    except subprocess.TimeoutExpired:
        print("⚠️ FFmpeg test timed out")
    except Exception as e:
        print(f"⚠️ FFmpeg test exception: {e}")

    print("\n✅ FFmpeg setup complete!")
    return True

def main():
    """Main entry point"""
    if not test_ffmpeg():
        print("\n❌ FFmpeg setup incomplete")
        sys.exit(1)

if __name__ == "__main__":
    main()