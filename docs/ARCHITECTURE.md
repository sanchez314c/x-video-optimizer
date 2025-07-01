# Architecture

## Overview

X Video Optimizer is a single-threaded GUI application with background processing for video encoding. It uses tkinter for the interface and FFmpeg for video processing.

## Component Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    X Video Optimizer                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                  XVideoOptimizer                     │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │   │
│  │  │  GUI Layer  │  │   State     │  │  Callbacks  │  │   │
│  │  │  (tkinter)  │  │  Variables  │  │   & Events  │  │   │
│  │  └──────┬──────┘  └─────────────┘  └──────┬──────┘  │   │
│  │         │                                  │         │   │
│  │         ▼                                  ▼         │   │
│  │  ┌─────────────────────────────────────────────┐    │   │
│  │  │           Event Loop (mainloop)             │    │   │
│  │  └─────────────────────────────────────────────┘    │   │
│  └─────────────────────────────────────────────────────┘   │
│                           │                                 │
│                           ▼                                 │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Processing Thread                       │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │   │
│  │  │   FFmpeg    │  │  Progress   │  │   Output    │  │   │
│  │  │  Subprocess │  │   Parser    │  │  Generator  │  │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Class Structure

### XVideoOptimizer (Main Class)

```python
class XVideoOptimizer:
    # State Variables
    input_file: str
    output_file: str
    input_file_size: int
    output_file_size: int
    is_processing: bool
    codec_var: tk.StringVar  # "h264" or "h265"

    # GUI Components
    root: TkinterDnD.Tk
    input_entry: tk.Entry
    output_label: tk.Label
    progress_var: tk.DoubleVar
    progress_bar: ttk.Progressbar
    status_label: tk.Label
    optimize_button: tk.Button

    # Methods
    setup_gui()
    browse_input_file()
    load_file(filepath)
    on_drop(event)
    optimize_video()
    run_optimization()  # Runs in thread
    parse_ffmpeg_output(line)
    update_progress(value)
    optimization_complete(success, error)
```

## Data Flow

### Input Processing
```
File Drop/Browse → load_file() → Validate extension
                                      │
                                      ▼
                               Set input_file
                               Set output_file (with _x suffix)
                               Update UI labels
```

### Encoding Flow
```
optimize_video() → Create Thread → run_optimization()
                                        │
                                        ▼
                                  Build FFmpeg cmd
                                        │
                        ┌───────────────┴───────────────┐
                        │                               │
                   H.264 Path                      H.265 Path
              (VideoToolbox GPU)               (libx265 CPU)
                        │                               │
                        └───────────────┬───────────────┘
                                        │
                                        ▼
                                 Popen(ffmpeg)
                                        │
                                        ▼
                              parse_ffmpeg_output()
                                        │
                                        ▼
                              update_progress()
                                        │
                                        ▼
                            optimization_complete()
```

## FFmpeg Command Construction

### H.264 (Hardware Accelerated)
```bash
ffmpeg -hwaccel videotoolbox -i input.mp4 \
  -c:v h264_videotoolbox \
  -b:v 4M -maxrate 5M -bufsize 8M \
  -profile:v high -level 4.0 -q:v 75 \
  -vf scale=1280:-2 \
  -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 \
  -y output.mp4
```

### H.265 (Software Encoded)
```bash
ffmpeg -i input.mp4 \
  -c:v libx265 \
  -preset medium -crf 28 \
  -profile:v main -level 4.0 \
  -bf 3 -g 60 -pix_fmt yuv420p \
  -vf scale=1280:-2 \
  -movflags +faststart \
  -c:a aac -b:a 128k -ar 48000 -ac 2 \
  -y output.mp4
```

## Thread Safety

- GUI updates from background thread use `root.after(0, callback)`
- Progress bar updates are queued to main thread
- No shared mutable state between threads (message passing only)

## Error Handling

```
FFmpeg Error → Capture stderr → Log to file → Show dialog
              │
              ▼
       Parse error type
              │
       ┌──────┴──────┐
       │             │
   Recoverable   Fatal
       │             │
       ▼             ▼
   Retry/Fix     Alert user
```

## File Naming Convention

| Codec | Input | Output |
|-------|-------|--------|
| H.264 | `video.mp4` | `video_x.mp4` |
| H.265 | `video.mp4` | `video_x_h265.mp4` |
