const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const { URL: NodeURL } = require('url');
const path = require('path');
const { spawn, execSync } = require('child_process');
const fs = require('fs');

// ── Input Validation Helpers ─────────────────────────────────────────────────

/**
 * Validate a file path from the renderer. Must be an absolute path string
 * with no null bytes. Does NOT restrict to specific directories because the
 * user selects files via the native dialog — we trust the dialog result
 * but still sanitize raw renderer-supplied strings.
 */
function validateFilePath(filePath) {
  if (typeof filePath !== 'string') return false;
  if (filePath.length === 0) return false;
  if (filePath.includes('\0')) return false; // null byte injection
  if (!path.isAbsolute(filePath)) return false; // must be absolute
  // Block path traversal — resolve and confirm it stays within expected form
  const resolved = path.resolve(filePath);
  if (resolved.includes('..')) return false;
  return true;
}

/**
 * Validate codec selection — only 'h264' or 'h265' are accepted.
 */
function validateCodec(codec) {
  return codec === 'h264' || codec === 'h265';
}

let mainWindow;
let activeProcess = null;

const LOG_FILE = '/tmp/x_optimizer_v2.log';
let logStream = null;

// ── GPU / Hardware Acceleration Detection ────────────────────────────────────
//
// Priority order per platform:
//   NVIDIA NVENC  → macOS VideoToolbox → AMD/Intel VAAPI → Intel QSV → Software
//
// Detection runs once at startup. Results cached in `hwAccel`.

const hwAccel = {
  h264: { encoder: null, name: null, gpu: null, method: 'software' },
  h265: { encoder: null, name: null, gpu: null, method: 'software' },
  gpuName: null,
  detected: false,
};

// Encoder candidates in priority order
const ENCODER_CANDIDATES = {
  h264: [
    { encoder: 'h264_nvenc', name: 'NVIDIA NVENC', method: 'nvenc', platform: ['linux', 'win32'] },
    {
      encoder: 'h264_videotoolbox',
      name: 'VideoToolbox',
      method: 'videotoolbox',
      platform: ['darwin'],
    },
    { encoder: 'h264_vaapi', name: 'VAAPI', method: 'vaapi', platform: ['linux'] },
    { encoder: 'h264_qsv', name: 'Intel QSV', method: 'qsv', platform: ['linux', 'win32'] },
    {
      encoder: 'libx264',
      name: 'libx264 (CPU)',
      method: 'software',
      platform: ['linux', 'darwin', 'win32'],
    },
  ],
  h265: [
    { encoder: 'hevc_nvenc', name: 'NVIDIA NVENC', method: 'nvenc', platform: ['linux', 'win32'] },
    {
      encoder: 'hevc_videotoolbox',
      name: 'VideoToolbox',
      method: 'videotoolbox',
      platform: ['darwin'],
    },
    { encoder: 'hevc_vaapi', name: 'VAAPI', method: 'vaapi', platform: ['linux'] },
    { encoder: 'hevc_qsv', name: 'Intel QSV', method: 'qsv', platform: ['linux', 'win32'] },
    {
      encoder: 'libx265',
      name: 'libx265 (CPU)',
      method: 'software',
      platform: ['linux', 'darwin', 'win32'],
    },
  ],
};

/**
 * Get list of available FFmpeg encoders on this system.
 */
function getAvailableEncoders() {
  try {
    const output = execSync('ffmpeg -encoders -hide_banner 2>/dev/null', {
      encoding: 'utf8',
      timeout: 5000,
    });
    return output;
  } catch {
    return '';
  }
}

/**
 * Detect GPU name via platform-specific tools.
 */
function detectGpuName() {
  const plat = process.platform;

  // NVIDIA — prefer the most capable GPU (skip Tesla K80 etc. that lack NVENC)
  if (plat === 'linux' || plat === 'win32') {
    try {
      const nvsmi = execSync(
        'nvidia-smi --query-gpu=index,name --format=csv,noheader 2>/dev/null',
        { encoding: 'utf8', timeout: 5000 }
      ).trim();
      if (nvsmi) {
        // Pick best GPU — prefer GeForce/RTX/Quadro over Tesla (Tesla Kepler lacks NVENC)
        const gpus = nvsmi.split('\n').map((line) => {
          const [idx, name] = line.split(',').map((s) => s.trim());
          return { idx: parseInt(idx), name };
        });
        // Prefer non-Tesla GPUs (they typically have NVENC)
        const nvencCapable = gpus.find((g) => !/tesla/i.test(g.name)) || gpus[0];
        return nvencCapable.name;
      }
    } catch {}
  }

  // macOS — system_profiler
  if (plat === 'darwin') {
    try {
      const out = execSync(
        'system_profiler SPDisplaysDataType 2>/dev/null | grep "Chipset Model"',
        { encoding: 'utf8', timeout: 5000 }
      ).trim();
      const match = out.match(/Chipset Model:\s*(.+)/);
      if (match) return match[1].trim();
    } catch {}
  }

  // Linux fallback — lspci
  if (plat === 'linux') {
    try {
      const out = execSync("lspci | grep -iE 'VGA|3D|Display' | head -3", {
        encoding: 'utf8',
        timeout: 5000,
      }).trim();
      if (out) {
        // Extract the device name from lspci output
        const lines = out.split('\n');
        const names = lines
          .map((l) => {
            const match = l.match(/:\s*(.+)/);
            return match ? match[1].trim() : null;
          })
          .filter(Boolean);
        return names.join(' | ');
      }
    } catch {}
  }

  return null;
}

/**
 * Probe which hardware encoders are actually available and working.
 * Checks ffmpeg -encoders output against our candidate list.
 */
function detectHardwareEncoders() {
  const encoderList = getAvailableEncoders();
  const plat = process.platform;

  hwAccel.gpuName = detectGpuName();

  for (const codec of ['h264', 'h265']) {
    const candidates = ENCODER_CANDIDATES[codec].filter((c) => c.platform.includes(plat));

    for (const candidate of candidates) {
      // Software is always available as fallback
      if (candidate.method === 'software') {
        hwAccel[codec] = {
          encoder: candidate.encoder,
          name: candidate.name,
          gpu: null,
          method: candidate.method,
        };
        break;
      }

      // Check if this encoder exists in FFmpeg's encoder list
      if (encoderList.includes(candidate.encoder)) {
        hwAccel[codec] = {
          encoder: candidate.encoder,
          name: candidate.name,
          gpu: hwAccel.gpuName,
          method: candidate.method,
        };
        break;
      }
    }
  }

  hwAccel.detected = true;

  console.log('[GPU Detection]', JSON.stringify(hwAccel, null, 2));
}

/**
 * Build FFmpeg video encoder arguments based on detected hardware.
 */
function buildEncoderArgs(codec) {
  const info = hwAccel[codec];
  const args = [];

  switch (info.method) {
    case 'nvenc':
      if (codec === 'h264') {
        args.push(
          '-c:v',
          'h264_nvenc',
          '-preset',
          'p4',
          '-rc',
          'vbr',
          '-cq',
          '23',
          '-profile:v',
          'high',
          '-level',
          '4.0',
          '-gpu',
          'any',
          '-pix_fmt',
          'yuv420p'
        );
      } else {
        args.push(
          '-c:v',
          'hevc_nvenc',
          '-preset',
          'p4',
          '-rc',
          'vbr',
          '-cq',
          '28',
          '-profile:v',
          'main',
          '-level',
          '4.0',
          '-gpu',
          'any',
          '-pix_fmt',
          'yuv420p'
        );
      }
      break;

    case 'videotoolbox':
      if (codec === 'h264') {
        args.push(
          '-c:v',
          'h264_videotoolbox',
          '-b:v',
          '4M',
          '-maxrate',
          '5M',
          '-bufsize',
          '8M',
          '-profile:v',
          'high',
          '-level',
          '4.0',
          '-q:v',
          '75'
        );
      } else {
        args.push(
          '-c:v',
          'hevc_videotoolbox',
          '-b:v',
          '2.5M',
          '-maxrate',
          '3.5M',
          '-bufsize',
          '6M',
          '-profile:v',
          'main',
          '-q:v',
          '65'
        );
      }
      break;

    case 'vaapi':
      // VAAPI needs hwaccel init and special scale filter — handled in buildFullArgs
      if (codec === 'h264') {
        args.push(
          '-c:v',
          'h264_vaapi',
          '-profile:v',
          'high',
          '-level',
          '4.0',
          '-rc_mode',
          'CQP',
          '-qp',
          '23'
        );
      } else {
        args.push(
          '-c:v',
          'hevc_vaapi',
          '-profile:v',
          'main',
          '-level',
          '4.0',
          '-rc_mode',
          'CQP',
          '-qp',
          '28'
        );
      }
      break;

    case 'qsv':
      if (codec === 'h264') {
        args.push(
          '-c:v',
          'h264_qsv',
          '-preset',
          'medium',
          '-global_quality',
          '23',
          '-profile:v',
          'high',
          '-level',
          '4.0'
        );
      } else {
        args.push(
          '-c:v',
          'hevc_qsv',
          '-preset',
          'medium',
          '-global_quality',
          '28',
          '-profile:v',
          'main',
          '-level',
          '4.0'
        );
      }
      break;

    default: // software
      if (codec === 'h264') {
        args.push(
          '-c:v',
          'libx264',
          '-preset',
          'medium',
          '-crf',
          '23',
          '-profile:v',
          'high',
          '-level',
          '4.0',
          '-pix_fmt',
          'yuv420p'
        );
      } else {
        args.push(
          '-c:v',
          'libx265',
          '-preset',
          'medium',
          '-crf',
          '28',
          '-profile:v',
          'main',
          '-level',
          '4.0',
          '-bf',
          '3',
          '-g',
          '60',
          '-pix_fmt',
          'yuv420p'
        );
      }
      break;
  }

  return args;
}

/**
 * Find the VAAPI render device (for AMD/Intel VAAPI encoding).
 */
function findVaapiDevice() {
  try {
    const devices = fs.readdirSync('/dev/dri/').filter((f) => f.startsWith('renderD'));
    if (devices.length > 0) return `/dev/dri/${devices[0]}`;
  } catch {}
  return '/dev/dri/renderD128';
}

// ── Linux-specific Chromium flags ────────────────────────────────────────────

if (process.platform === 'linux') {
  app.commandLine.appendSwitch('no-sandbox');
  app.commandLine.appendSwitch('enable-transparent-visuals');
  app.commandLine.appendSwitch('disable-gpu-compositing');
}

const isMac = process.platform === 'darwin';

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 860,
    height: 1240,
    minWidth: 680,
    minHeight: 560,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: true,
    roundedCorners: true,
    ...(isMac ? { titleBarStyle: 'hiddenInset' } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      // NEVER set experimentalFeatures: true — breaks contextBridge IPC on Linux
    },
    autoHideMenuBar: true,
    show: false,
    icon: path.join(__dirname, 'resources', 'icons', 'icon.png'),
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.setMenu(null);

  mainWindow.loadFile('index.html');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  // Detect GPU hardware encoders at startup
  detectHardwareEncoders();

  // 300ms delay on Linux for transparent visual initialization
  if (process.platform === 'linux') {
    setTimeout(createWindow, 300);
  } else {
    createWindow();
  }
});

// Kill any active FFmpeg process before quitting to prevent orphans
app.on('before-quit', () => {
  if (activeProcess) {
    activeProcess.kill('SIGTERM');
    activeProcess = null;
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// ── Window Control IPC Handlers ──────────────────────────────────────────────

ipcMain.handle('minimize-window', async () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('maximize-window', async () => {
  if (mainWindow) {
    mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
  }
});

ipcMain.handle('close-window', async () => {
  if (mainWindow) mainWindow.close();
});

// ── Application IPC Handlers ─────────────────────────────────────────────────

// Check if FFmpeg is installed
ipcMain.handle('check:ffmpeg', async () => {
  return new Promise((resolve) => {
    const proc = spawn('ffmpeg', ['-version']);
    proc.on('close', (code) => resolve(code === 0));
    proc.on('error', () => resolve(false));
  });
});

// Return detected GPU/encoder info to renderer
ipcMain.handle('check:gpu', async () => {
  return {
    gpuName: hwAccel.gpuName,
    h264: {
      encoder: hwAccel.h264.encoder,
      name: hwAccel.h264.name,
      method: hwAccel.h264.method,
    },
    h265: {
      encoder: hwAccel.h265.encoder,
      name: hwAccel.h265.name,
      method: hwAccel.h265.method,
    },
  };
});

// Open video file picker
ipcMain.handle('dialog:openFile', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Video File',
    filters: [
      { name: 'Video Files', extensions: ['mp4', 'mov', 'avi', 'mkv', 'wmv', 'flv', 'webm'] },
      { name: 'All Files', extensions: ['*'] },
    ],
    properties: ['openFile'],
  });
  return result.canceled ? null : result.filePaths[0];
});

// Get file size
ipcMain.handle('file:getSize', async (event, filePath) => {
  if (!validateFilePath(filePath)) return 0;
  try {
    const stats = fs.statSync(filePath);
    return stats.size;
  } catch {
    return 0;
  }
});

// Optimize video with FFmpeg
ipcMain.handle('process:optimize', async (event, inputPath, outputPath, codec) => {
  // Validate all inputs before touching the filesystem or spawning processes
  if (!validateFilePath(inputPath)) {
    return { success: false, error: 'Invalid input file path' };
  }
  if (!validateFilePath(outputPath)) {
    return { success: false, error: 'Invalid output file path' };
  }
  if (!validateCodec(codec)) {
    return { success: false, error: 'Invalid codec — must be h264 or h265' };
  }

  // Guard against concurrent encode calls
  if (activeProcess !== null) {
    return { success: false, error: 'An optimization is already in progress' };
  }

  return new Promise((resolve, _reject) => {
    const encoderInfo = hwAccel[codec];

    // Write log header — open a write stream for the duration of this encode
    const logLines = [
      'X Video Optimizer v3.0 Log',
      `Input file: ${inputPath}`,
      `Output file: ${outputPath}`,
      `Selected codec: ${codec}`,
      `Encoder: ${encoderInfo.encoder} (${encoderInfo.name})`,
      `Method: ${encoderInfo.method}`,
      `GPU: ${hwAccel.gpuName || 'None detected'}`,
      `Platform: ${process.platform}`,
      '',
    ];
    logStream = fs.createWriteStream(LOG_FILE, { flags: 'w' });
    logStream.write(logLines.join('\n'));

    // Build FFmpeg command
    const args = [];

    // VAAPI needs hwaccel init args BEFORE -i
    if (encoderInfo.method === 'vaapi') {
      const vaapiDev = findVaapiDevice();
      args.push(
        '-hwaccel',
        'vaapi',
        '-hwaccel_device',
        vaapiDev,
        '-hwaccel_output_format',
        'vaapi'
      );
    }

    args.push('-i', inputPath);

    // Add encoder-specific args
    args.push(...buildEncoderArgs(codec));

    // Video filter — VAAPI needs its own scale filter
    if (encoderInfo.method === 'vaapi') {
      args.push('-vf', 'format=nv12|vaapi,hwupload,scale_vaapi=w=1280:h=-2');
    } else {
      args.push('-vf', 'scale=1280:-2');
    }

    // Common output settings
    args.push(
      '-movflags',
      '+faststart',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-y',
      outputPath
    );

    logStream.write(`FFmpeg command: ffmpeg ${args.join(' ')}\n\n`);

    // Send encoder info to renderer for display
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('optimize:started', {
        encoder: encoderInfo.encoder,
        name: encoderInfo.name,
        method: encoderInfo.method,
        gpu: hwAccel.gpuName,
      });
    }

    const proc = spawn('ffmpeg', args);
    activeProcess = proc;

    let totalSeconds = null;
    let stderrBuffer = '';

    // FFmpeg writes progress to stderr
    proc.stderr.on('data', (data) => {
      const text = data.toString();
      stderrBuffer += text;
      if (logStream) logStream.write(text);

      // Split on carriage return — FFmpeg uses \r for progress updates
      const lines = text.split(/[\r\n]+/);
      for (const line of lines) {
        // Parse total duration
        if (line.includes('Duration:') && line.includes('start:')) {
          const match = line.match(/Duration:\s*(\d+):(\d+):([\d.]+)/);
          if (match) {
            totalSeconds =
              parseInt(match[1]) * 3600 + parseInt(match[2]) * 60 + parseFloat(match[3]);
          }
        }

        // Parse current progress time
        if (line.includes('time=')) {
          const match = line.match(/time=(\d+):(\d+):([\d.]+)/);
          if (match && totalSeconds && totalSeconds > 0) {
            const currentSeconds =
              parseInt(match[1]) * 3600 + parseInt(match[2]) * 60 + parseFloat(match[3]);
            const percent = Math.min(100, (currentSeconds / totalSeconds) * 100);
            const timeStr = `${match[1]}:${match[2]}:${match[3].split('.')[0]}`;

            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send('optimize:progress', { percent, timeStr });
            }
          }
        }
      }
    });

    proc.on('close', (code) => {
      activeProcess = null;

      if (code === 0) {
        let inputSize = 0;
        let outputSize = 0;
        try {
          inputSize = fs.statSync(inputPath).size;
        } catch {}
        try {
          outputSize = fs.statSync(outputPath).size;
        } catch {}

        const savings = inputSize > 0 ? ((inputSize - outputSize) / inputSize) * 100 : 0;

        logStream.write(`\nOptimization successful!\nOutput file size: ${outputSize} bytes\n`);

        // H.265 post-encode verification
        if (codec === 'h265') {
          const verifyProc = spawn('ffprobe', [
            '-v',
            'error',
            '-select_streams',
            'v:0',
            '-show_entries',
            'stream=level',
            '-of',
            'csv=p=0',
            outputPath,
          ]);
          let verifyOutput = '';
          verifyProc.stdout.on('data', (d) => {
            verifyOutput += d.toString();
          });
          verifyProc.on('close', () => {
            logStream.write(`H.265 level verification: ${verifyOutput}\n`);
            logStream.end();
            logStream = null;

            if (mainWindow && !mainWindow.isDestroyed()) {
              mainWindow.webContents.send('optimize:complete', {
                outputPath,
                inputSize,
                outputSize,
                codec,
                savings: savings.toFixed(1),
                encoder: encoderInfo.name,
                method: encoderInfo.method,
              });
            }
            resolve({ success: true });
          });
        } else {
          logStream.end();
          logStream = null;
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('optimize:complete', {
              outputPath,
              inputSize,
              outputSize,
              codec,
              savings: savings.toFixed(1),
              encoder: encoderInfo.name,
              method: encoderInfo.method,
            });
          }
          resolve({ success: true });
        }
      } else {
        const errorTail = stderrBuffer.slice(-1000);
        logStream.write(`\nOptimization failed with code ${code}\n`);
        logStream.end();
        logStream = null;

        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('optimize:error', {
            message: `FFmpeg exited with code ${code}`,
            logPath: LOG_FILE,
          });
        }
        resolve({ success: false, error: errorTail });
      }
    });

    proc.on('error', (err) => {
      activeProcess = null;
      if (logStream) {
        logStream.write(`\nFFmpeg spawn error: ${err.message}\n`);
        logStream.end();
        logStream = null;
      }
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('optimize:error', {
          message: err.message,
          logPath: LOG_FILE,
        });
      }
      resolve({ success: false, error: err.message });
    });
  });
});

// Cancel active FFmpeg process
ipcMain.handle('process:cancel', async () => {
  if (activeProcess) {
    activeProcess.kill('SIGTERM');
    activeProcess = null;
    if (logStream) {
      logStream.end();
      logStream = null;
    }
    return true;
  }
  return false;
});

// Reveal file in file manager
ipcMain.handle('shell:showItem', async (event, filePath) => {
  if (!validateFilePath(filePath)) return;
  shell.showItemInFolder(filePath);
});

// Open external URL with protocol validation (security: whitelist protocols)
ipcMain.handle('open-external', async (event, url) => {
  try {
    const parsed = new NodeURL(url);
    if (['http:', 'https:', 'mailto:'].includes(parsed.protocol)) {
      await shell.openExternal(url);
    }
  } catch {
    // Invalid URL — silently reject
  }
});
