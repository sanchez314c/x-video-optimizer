// ══════════════════════════════════════════════════════════════════════
// X Video Optimizer — Renderer Process
// Neo-Noir Glass Monitor Design System
// ══════════════════════════════════════════════════════════════════════

// Application State
let state = {
  inputPath: '',
  inputSize: 0,
  outputPath: '',
  selectedCodec: 'h264',
  isProcessing: false,
};

// GPU detection results (populated on startup)
let gpuInfo = null;

// ── DOM References ──────────────────────────────────────────────────────

const $ = (id) => document.getElementById(id);

const els = {
  dropZone: null,
  dropZoneText: null,
  filePathInput: null,
  browseBtn: null,
  codecH264: null,
  codecH265: null,
  codecH264Desc: null,
  codecH265Desc: null,
  codecNotice: null,
  infoPanel: null,
  outputPath: null,
  progressFill: null,
  progressText: null,
  optimizeBtn: null,
  cancelBtn: null,
  sectionResults: null,
  resultsGrid: null,
  showInFolderBtn: null,
  optimizeAnotherBtn: null,
  errorBox: null,
  errorMessage: null,
  errorLog: null,
  // Status bar
  statusBarIndicator: null,
  statusBarText: null,
  statusBarItems: null,
};

// ── Initialize ──────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Cache DOM references
  for (const key of Object.keys(els)) {
    els[key] = $(key);
  }

  // Window controls — use electronAPI
  $('window-minimize-btn')?.addEventListener('click', () => {
    window.electronAPI?.minimizeWindow();
  });
  $('window-maximize-btn')?.addEventListener('click', () => {
    window.electronAPI?.maximizeWindow();
  });
  $('window-close-btn')?.addEventListener('click', () => {
    window.electronAPI?.closeWindow();
  });

  // About modal
  $('about-btn')?.addEventListener('click', openAboutModal);
  $('aboutCloseBtn')?.addEventListener('click', closeAboutModal);
  $('aboutOverlay')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeAboutModal();
  });
  $('aboutGithubLink')?.addEventListener('click', (e) => {
    e.preventDefault();
    const url = 'https://github.com/sanchez314c/x-video-optimizer';
    if (window.electronAPI?.openExternal) {
      window.electronAPI.openExternal(url);
    } else {
      window.open(url, '_blank');
    }
  });

  // Escape key closes About
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAboutModal();
  });

  // Check FFmpeg + GPU on startup
  checkFfmpeg();
  detectGpu();

  // Setup event listeners
  setupDropZone();
  els.browseBtn.addEventListener('click', browseFile);
  els.codecH264.addEventListener('click', () => selectCodec('h264'));
  els.codecH265.addEventListener('click', () => selectCodec('h265'));
  els.optimizeBtn.addEventListener('click', startOptimization);
  els.cancelBtn.addEventListener('click', cancelOptimization);
  els.showInFolderBtn.addEventListener('click', showInFolder);
  els.optimizeAnotherBtn.addEventListener('click', resetUI);

  // IPC listeners for FFmpeg progress
  window.api.onProgress(onProgress);
  window.api.onStarted(onStarted);
  window.api.onComplete(onComplete);
  window.api.onError(onError);

  // Initial status bar
  updateStatusBar('ready', 'No file selected');
});

// ── About Modal ─────────────────────────────────────────────────────────

function openAboutModal() {
  const overlay = $('aboutOverlay');
  if (overlay) overlay.classList.add('active');
}

function closeAboutModal() {
  const overlay = $('aboutOverlay');
  if (overlay) overlay.classList.remove('active');
}

// ── Status Bar ──────────────────────────────────────────────────────────

/**
 * Update status bar state.
 * @param {'ready'|'processing'|'complete'|'error'|'offline'} status
 * @param {string} itemsText - Right-side item text
 */
function updateStatusBar(status, itemsText) {
  const indicator = els.statusBarIndicator;
  const text = els.statusBarText;
  const items = els.statusBarItems;

  if (!indicator || !text || !items) return;

  // Reset indicator classes
  indicator.classList.remove('processing', 'error', 'offline');

  switch (status) {
    case 'processing':
      indicator.classList.add('processing');
      text.textContent = 'Status: Encoding';
      break;
    case 'complete':
      text.textContent = 'Status: Complete';
      break;
    case 'error':
      indicator.classList.add('error');
      text.textContent = 'Status: Error';
      break;
    case 'offline':
      indicator.classList.add('offline');
      text.textContent = 'Status: FFmpeg Missing';
      break;
    default:
      text.textContent = 'Status: Ready';
  }

  if (itemsText !== undefined) {
    items.textContent = itemsText;
  }
}

// ── FFmpeg Check ────────────────────────────────────────────────────────

async function checkFfmpeg() {
  const installed = await window.api.checkFfmpeg();
  if (!installed) {
    els.progressText.textContent = 'FFmpeg not found — install with: sudo apt install ffmpeg';
    els.progressText.style.color = 'var(--error)';
    els.optimizeBtn.disabled = true;
    updateStatusBar('offline', 'FFmpeg required');
  }
}

// ── GPU Detection ───────────────────────────────────────────────────────

async function detectGpu() {
  gpuInfo = await window.api.checkGpu();

  // Update codec descriptions with detected encoders
  const h264Accel = gpuInfo.h264.method !== 'software';
  const h265Accel = gpuInfo.h265.method !== 'software';

  els.codecH264Desc.textContent = h264Accel
    ? `Universal compatibility / ${gpuInfo.h264.name} (GPU accelerated)`
    : `Universal compatibility / ${gpuInfo.h264.name}`;

  els.codecH265Desc.textContent = h265Accel
    ? `50% smaller files / ${gpuInfo.h265.name} (GPU accelerated)`
    : `50% smaller files / ${gpuInfo.h265.name}`;

  // Update notice
  if (h264Accel || h265Accel) {
    els.codecNotice.textContent = `GPU detected: ${gpuInfo.gpuName || 'Hardware encoder available'}`;
    els.codecNotice.style.color = 'var(--success)';
  } else {
    els.codecNotice.textContent = 'No GPU acceleration detected — using CPU software encoding';
    els.codecNotice.style.color = 'var(--warning)';
  }

  // Build info panel
  const lines = [];
  lines.push(`GPU: ${gpuInfo.gpuName || 'None detected'}`);
  lines.push(`H.264 encoder: ${gpuInfo.h264.encoder} (${gpuInfo.h264.name})`);
  lines.push(`H.265 encoder: ${gpuInfo.h265.encoder} (${gpuInfo.h265.name})`);
  lines.push('');
  lines.push('Optimization Settings:');
  lines.push('  Resolution: Max 1280x720 (16:9) optimized for X');
  lines.push('  Audio: AAC, 128kbps, 48kHz stereo');
  lines.push('  Format: MP4 with fast-start optimization');

  els.infoPanel.textContent = lines.join('\n');
}

// ── Drop Zone Setup ─────────────────────────────────────────────────────

function setupDropZone() {
  const dz = els.dropZone;

  dz.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dz.classList.add('drag-over');
  });

  dz.addEventListener('dragleave', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dz.classList.remove('drag-over');
  });

  dz.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dz.classList.remove('drag-over');

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      const ext = file.name.split('.').pop().toLowerCase();
      const validExts = ['mp4', 'mov', 'avi', 'mkv', 'wmv', 'flv', 'webm'];

      if (validExts.includes(ext)) {
        loadFile(file.path, file.size);
      }
    }
  });

  // Click on drop zone triggers browse
  dz.addEventListener('click', browseFile);
}

// ── File Handling ───────────────────────────────────────────────────────

async function browseFile() {
  const filePath = await window.api.openFileDialog();
  if (filePath) {
    const size = await window.api.getFileSize(filePath);
    loadFile(filePath, size);
  }
}

function loadFile(filePath, fileSize) {
  state.inputPath = filePath;
  state.inputSize = fileSize;

  // Update drop zone visual — escapeHtml prevents XSS from crafted filenames
  const filename = filePath.split('/').pop();
  els.dropZone.classList.add('has-file');
  els.dropZoneText.innerHTML = `
    <div class="drop-zone-filename">${escapeHtml(filename)}</div>
    <div class="drop-zone-filesize">${escapeHtml(formatFileSize(fileSize))}</div>
  `;

  // Update file input
  els.filePathInput.value = filePath;

  // Generate output path
  updateOutputPath();

  // Enable optimize button
  els.optimizeBtn.disabled = false;

  // Reset results/error if visible
  els.sectionResults.classList.add('hidden');
  els.errorBox.classList.add('hidden');

  // Reset progress
  els.progressFill.style.width = '0%';
  els.progressText.textContent = 'Ready to optimize your video';
  els.progressText.classList.remove('active');
  els.progressText.style.color = '';

  // Update status bar
  updateStatusBar('ready', filename);
}

function updateOutputPath() {
  if (!state.inputPath) return;

  const dir = state.inputPath.substring(0, state.inputPath.lastIndexOf('/'));
  const basename = state.inputPath.split('/').pop();
  const stem = basename.substring(0, basename.lastIndexOf('.'));
  const suffix = state.selectedCodec === 'h264' ? '_x' : '_x_h265';
  const outputName = `${stem}${suffix}.mp4`;

  state.outputPath = `${dir}/${outputName}`;

  els.outputPath.textContent = `Output: ${outputName}`;
  els.outputPath.classList.remove('hidden');
}

// ── Codec Selection ─────────────────────────────────────────────────────

function selectCodec(codec) {
  state.selectedCodec = codec;

  // Update visual state
  els.codecH264.classList.toggle('selected', codec === 'h264');
  els.codecH265.classList.toggle('selected', codec === 'h265');

  // Update output filename
  updateOutputPath();
}

// ── Optimization ────────────────────────────────────────────────────────

async function startOptimization() {
  if (!state.inputPath || state.isProcessing) return;

  state.isProcessing = true;

  // UI: enter processing state
  els.optimizeBtn.disabled = true;
  els.optimizeBtn.textContent = 'Optimizing...';
  els.cancelBtn.classList.remove('hidden');
  els.sectionResults.classList.add('hidden');
  els.errorBox.classList.add('hidden');

  els.progressFill.style.width = '0%';
  els.progressText.textContent = 'Starting encoder...';
  els.progressText.classList.add('active');

  updateStatusBar('processing', state.inputPath.split('/').pop());

  // Start FFmpeg
  await window.api.optimizeVideo(state.inputPath, state.outputPath, state.selectedCodec);
}

function onStarted(data) {
  const { name, method, gpu } = data;
  const accelLabel = method !== 'software' ? `GPU: ${gpu || name}` : 'CPU';
  els.progressText.textContent = `Encoding with ${name} (${accelLabel})...`;
  els.progressText.classList.add('active');
}

function onProgress(data) {
  const { percent, timeStr } = data;
  els.progressFill.style.width = `${percent.toFixed(1)}%`;
  els.progressText.textContent = `Optimizing... ${percent.toFixed(1)}% (${timeStr})`;
  els.progressText.classList.add('active');
}

function onComplete(data) {
  state.isProcessing = false;

  const { outputPath, inputSize, outputSize, codec, savings, encoder, method } = data;

  // UI: show completion
  els.optimizeBtn.textContent = 'Optimize for X \u2192';
  els.optimizeBtn.disabled = false;
  els.cancelBtn.classList.add('hidden');

  els.progressFill.style.width = '100%';
  els.progressText.textContent = 'Optimization complete';
  els.progressText.style.color = 'var(--success)';

  // Build results — all dynamic values escaped to prevent XSS
  const codecName = codec === 'h264' ? 'H.264 (AVC)' : 'H.265 (HEVC)';
  const accelMethod = method !== 'software' ? encoder : 'CPU (software)';
  const outputFilename = outputPath.split('/').pop();

  els.resultsGrid.innerHTML = `
    <div class="result-row">
      <span class="result-label">Output File</span>
      <span class="result-value">${escapeHtml(outputFilename)}</span>
    </div>
    <div class="result-row">
      <span class="result-label">Codec</span>
      <span class="result-value codec">${escapeHtml(codecName)}</span>
    </div>
    <div class="result-row">
      <span class="result-label">Encoder</span>
      <span class="result-value codec">${escapeHtml(accelMethod)}</span>
    </div>
    <div class="result-row">
      <span class="result-label">Original Size</span>
      <span class="result-value">${escapeHtml(formatFileSize(inputSize))}</span>
    </div>
    <div class="result-row">
      <span class="result-label">New Size</span>
      <span class="result-value">${escapeHtml(formatFileSize(outputSize))}</span>
    </div>
    <div class="result-row">
      <span class="result-label">Space Saved</span>
      <span class="result-value savings">${escapeHtml(formatFileSize(inputSize - outputSize))} (${escapeHtml(savings)}%)</span>
    </div>
  `;

  els.sectionResults.classList.remove('hidden');

  // Update status bar
  updateStatusBar('complete', `Saved ${savings}%`);

  // Scroll to results
  els.sectionResults.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function onError(data) {
  state.isProcessing = false;

  els.optimizeBtn.textContent = 'Optimize for X \u2192';
  els.optimizeBtn.disabled = false;
  els.cancelBtn.classList.add('hidden');

  els.progressFill.style.width = '0%';
  els.progressText.textContent = 'Optimization failed';
  els.progressText.style.color = 'var(--error)';

  els.errorMessage.textContent = data.message;
  els.errorLog.textContent = data.logPath ? `Log file: ${data.logPath}` : '';
  els.errorBox.classList.remove('hidden');

  updateStatusBar('error', 'Encoding failed');
}

async function cancelOptimization() {
  const cancelled = await window.api.cancelOptimization();
  if (cancelled) {
    state.isProcessing = false;
    els.optimizeBtn.textContent = 'Optimize for X \u2192';
    els.optimizeBtn.disabled = false;
    els.cancelBtn.classList.add('hidden');
    els.progressFill.style.width = '0%';
    els.progressText.textContent = 'Optimization cancelled';
    els.progressText.style.color = 'var(--warning)';
    els.progressText.classList.remove('active');
    updateStatusBar('ready', 'Cancelled');
  }
}

// ── Post-Completion Actions ─────────────────────────────────────────────

function showInFolder() {
  if (state.outputPath) {
    window.api.showItemInFolder(state.outputPath);
  }
}

function resetUI() {
  // Clean up listeners for old session, re-register
  window.api.removeAllListeners();
  window.api.onProgress(onProgress);
  window.api.onStarted(onStarted);
  window.api.onComplete(onComplete);
  window.api.onError(onError);

  // Reset state
  state = {
    inputPath: '',
    inputSize: 0,
    outputPath: '',
    selectedCodec: 'h264',
    isProcessing: false,
  };

  // Reset drop zone
  els.dropZone.classList.remove('has-file');
  els.dropZoneText.innerHTML = `
    Drag &amp; Drop Video File Here<br>
    or click <strong>Browse</strong> below
  `;

  // Reset inputs
  els.filePathInput.value = '';
  els.outputPath.classList.add('hidden');

  // Reset codec selection
  selectCodec('h264');

  // Reset progress
  els.progressFill.style.width = '0%';
  els.progressText.textContent = 'Ready to optimize your video';
  els.progressText.style.color = '';
  els.progressText.classList.remove('active');

  // Hide results/errors
  els.sectionResults.classList.add('hidden');
  els.errorBox.classList.add('hidden');
  els.cancelBtn.classList.add('hidden');

  // Disable optimize until file selected
  els.optimizeBtn.disabled = true;
  els.optimizeBtn.textContent = 'Optimize for X \u2192';

  // Reset status bar
  updateStatusBar('ready', 'No file selected');

  // Scroll to top
  $('mainContent').scrollTop = 0;
}

// ── Utility ─────────────────────────────────────────────────────────────

/**
 * Escape a string for safe insertion into innerHTML context.
 * Prevents XSS from crafted filenames or data returned from main process.
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

function formatFileSize(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  let size = bytes;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(1)} ${units[i]}`;
}
