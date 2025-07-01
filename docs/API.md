# API Documentation

## XVideoOptimizer Class

The main application class that handles the GUI and video optimization logic.

### Constructor

```python
XVideoOptimizer()
```

Creates a new instance of the X Video Optimizer application.

### Methods

#### `setup_gui()`
Initializes the graphical user interface with:
- Title and subtitle
- Drag and drop zone
- File selection controls
- Codec selection radio buttons
- Progress bar
- Optimize button

#### `check_dependencies()`
Verifies that FFmpeg is properly installed and accessible.

#### `browse_input_file()`
Opens a file dialog for selecting input video files.

#### `load_file(filepath: str)`
Loads the selected video file and updates the UI.

**Parameters:**
- `filepath`: Path to the input video file

#### `optimize_video()`
Starts the video optimization process in a separate thread.

#### `run_optimization()`
Executes the FFmpeg optimization command with appropriate parameters based on the selected codec.

#### `parse_ffmpeg_output(line: str)`
Parses FFmpeg output to extract progress information.

**Parameters:**
- `line`: A line of FFmpeg output text

#### `optimization_complete(success: bool, error: str)`
Handles the completion of the optimization process.

**Parameters:**
- `success`: Whether optimization succeeded
- `error`: Error message if optimization failed

#### `on_drop(event)`
Handles drag and drop events for file loading.

#### `format_file_size(size_bytes: int) -> str`
Formats file size in human-readable format.

**Parameters:**
- `size_bytes`: Size in bytes

**Returns:** Formatted size string

#### `update_output_file()`
Updates the output file path based on the selected codec.

#### `run()`
Starts the application main loop.

## Encoding Parameters

### H.264 (Hardware Accelerated)

When `codec_var` is set to "h264":

```python
cmd = [
    'ffmpeg',
    '-hwaccel', 'videotoolbox',      # Hardware acceleration
    '-i', input_file,
    '-c:v', 'h264_videotoolbox',        # Video codec
    '-b:v', '4M',                     # Target bitrate
    '-maxrate', '5M',                 # Maximum bitrate
    '-bufsize', '8M',                 # Buffer size
    '-profile:v', 'high',             # Profile
    '-level', '4.0',                  # Level
    '-q:v', '75',                     # Quality
    '-vf', 'scale=1280:-2',           # Video filter
    '-pix_fmt', 'yuv420p',            # Pixel format
    '-c:a', 'aac',                    # Audio codec
    '-b:a', '128k',                   # Audio bitrate
    '-ar', '48000',                   # Sample rate
    '-ac', '2',                       # Channels
    '-movflags', '+faststart',         # Streaming optimization
    '-y',                             # Overwrite
    output_file
]
```

### H.265 (Software Encoded)

When `codec_var` is set to "h265":

```python
cmd = [
    'ffmpeg',
    '-i', input_file,
    '-c:v', 'libx265',                # Video codec
    '-preset', 'medium',              # Encoding preset
    '-crf', '28',                     # Quality
    '-profile:v', 'main',             # Profile
    '-level', '4.0',                  # Valid HEVC level
    '-bf', '3',                       # B-frames
    '-g', '60',                       # GOP size
    '-pix_fmt', 'yuv420p',            # Pixel format
    '-vf', 'scale=1280:-2',           # Video filter
    '-c:a', 'aac',                    # Audio codec
    '-b:a', '128k',                   # Audio bitrate
    '-ar', '48000',                   # Sample rate
    '-ac', '2',                       # Channels
    '-movflags', '+faststart',         # Streaming optimization
    '-y',                             # Overwrite
    output_file
]
```

## Logging

The application logs detailed information to `/tmp/x_optimizer_v2.log` including:
- Input/output file paths
- FFmpeg commands executed
- Codec selection
- Encoding parameters
- Success/error status

## Error Handling

The application handles various error conditions:

1. **Missing Dependencies**
   - FFmpeg not installed
   - Python packages missing

2. **Invalid Files**
   - Non-existent input files
   - Unsupported formats

3. **Encoding Errors**
   - FFmpeg command failures
   - Invalid codec parameters
   - Disk space issues

## File Naming Convention

- **H.264**: `{original_name}_x.mp4`
- **H.265**: `{original_name}_x_h265.mp4`

## Color Scheme

The application uses a dark theme with the following colors:

```python
colors = {
    'bg': '#0a0a0a',      # Background
    'fg': '#ffffff',      # Text
    'accent': '#1d9bf0',   # Primary buttons
    'success': '#22c55e',  # Success messages
    'error': '#ef4444',    # Error messages
    'warning': '#f59e0b',  # Warnings
    'secondary': '#181818', # Secondary panels
    'tertiary': '#2f2f2f'  # Input fields
}
```