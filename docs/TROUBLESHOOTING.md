# Troubleshooting Guide

## Common Issues

### FFmpeg Not Found

**Symptom:** Application shows "FFmpeg is not installed" error

**Solution:**
```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt install ffmpeg

# Verify installation
ffmpeg -version
```

### H.265 Files Won't Play

**Symptom:** H.265 encoded videos show black screen or won't open

**Cause:** This was a known issue with VideoToolbox producing invalid HEVC levels (93, 120)

**Solution:** Version 2.0 fixed this by using software encoding (libx265) with explicit level 4.0

**If still occurring:**
1. Use the `scripts/fix_h265.py` script to re-encode
2. Or use H.264 encoding instead

### GUI Doesn't Appear

**Symptom:** Running the script produces no window

**Solutions:**

1. **Check display (Linux/SSH):**
   ```bash
   echo $DISPLAY
   # Should show :0 or similar
   export DISPLAY=:0
   ```

2. **Use system Python (macOS):**
   ```bash
   /usr/bin/python3 src/x_video_optimizer_v2.py
   ```

3. **Install tkinter (Linux):**
   ```bash
   sudo apt install python3-tk
   ```

### Drag and Drop Not Working

**Symptom:** Files can't be dragged into the application

**Solutions:**

1. **Reinstall tkinterdnd2:**
   ```bash
   pip uninstall tkinterdnd2
   pip install tkinterdnd2
   ```

2. **Use Browse button instead** as a workaround

3. **Check Wayland (Linux):**
   ```bash
   echo $XDG_SESSION_TYPE
   # If "wayland", try switching to X11 session
   ```

### Encoding Fails Immediately

**Symptom:** Progress shows 0% and fails

**Check log file:**
```bash
cat /tmp/x_optimizer_v2.log
```

**Common causes:**
- Invalid input file format
- Insufficient disk space
- FFmpeg missing codecs

### VideoToolbox Errors (macOS)

**Symptom:** Error messages about VideoToolbox or hardware acceleration

**Solutions:**

1. **Update macOS** to latest version

2. **Use H.265 instead** (uses software encoding)

3. **Check system resources:**
   ```bash
   # Close GPU-intensive apps
   # Restart the application
   ```

### Very Slow H.265 Encoding

**Expected behavior:** H.265 encoding is CPU-intensive and ~10-20x slower than H.264

**Optimization tips:**
1. Use H.264 for faster encoding (still good compression)
2. Close other applications during encoding
3. Consider shorter videos or lower resolution source

### Output File Size Larger Than Input

**Possible causes:**
1. Source already highly compressed
2. Source resolution smaller than 1280x720 (upscaling)

**Solution:** Check source file properties:
```bash
ffprobe -v quiet -print_format json -show_format -show_streams input.mp4
```

## Debug Mode

### Enable Verbose Logging

Check the log file for detailed information:
```bash
# During/after encoding
cat /tmp/x_optimizer_v2.log

# Or tail in real-time
tail -f /tmp/x_optimizer_v2.log
```

### Manual FFmpeg Test

Test FFmpeg independently:
```bash
# Test H.264
ffmpeg -i input.mp4 -c:v h264_videotoolbox -b:v 4M -t 10 test_h264.mp4

# Test H.265
ffmpeg -i input.mp4 -c:v libx265 -preset ultrafast -crf 28 -t 10 test_h265.mp4
```

### Check File Permissions

```bash
ls -la input_video.mp4
# Should show read permission

ls -la /path/to/output/directory
# Should show write permission
```

## Error Messages Reference

| Error | Cause | Solution |
|-------|-------|----------|
| "FFmpeg is not installed" | FFmpeg not in PATH | Install FFmpeg |
| "Unknown encoder" | Missing codec support | Reinstall FFmpeg with full codecs |
| "Permission denied" | Can't write output | Check directory permissions |
| "Invalid data found" | Corrupt input file | Try different source file |
| "No such file or directory" | Input file moved/deleted | Re-select file |

## Getting Help

If issues persist:

1. Check the log file: `/tmp/x_optimizer_v2.log`
2. Collect system info:
   ```bash
   python3 --version
   ffmpeg -version
   uname -a
   ```
3. Open an issue with:
   - Steps to reproduce
   - Log file contents
   - System information
