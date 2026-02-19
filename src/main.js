import './style.css';

// ===== DOM Elements — Single Mode =====
const uploadZone = document.getElementById('upload-zone');
const fileInput = document.getElementById('file-input');
const uploadContent = document.getElementById('upload-content');
const uploadPreview = document.getElementById('upload-preview');
const previewImage = document.getElementById('preview-image');
const fileInfo = document.getElementById('file-info');
const btnChange = document.getElementById('btn-change');

const stepFormat = document.getElementById('step-format');
const formatGrid = document.getElementById('format-grid');
const qualityControl = document.getElementById('quality-control');
const qualitySlider = document.getElementById('quality-slider');
const qualityValue = document.getElementById('quality-value');

const stepConvert = document.getElementById('step-convert');
const btnConvert = document.getElementById('btn-convert');
const progressBar = document.getElementById('progress-bar');
const progressFill = document.getElementById('progress-fill');

const result = document.getElementById('result');
const resultDetails = document.getElementById('result-details');
const resultImage = document.getElementById('result-image');
const btnDownload = document.getElementById('btn-download');

// ===== DOM Elements — Batch Mode =====
const batchUploadZone = document.getElementById('batch-upload-zone');
const batchFileInput = document.getElementById('batch-file-input');
const batchUploadContent = document.getElementById('batch-upload-content');
const batchFileList = document.getElementById('batch-file-list');
const batchCount = document.getElementById('batch-count');
const batchFilesContainer = document.getElementById('batch-files');
const btnAddMore = document.getElementById('btn-add-more');
const btnClearAll = document.getElementById('btn-clear-all');

const batchStepFormat = document.getElementById('batch-step-format');
const batchFormatGrid = document.getElementById('batch-format-grid');
const batchQualityControl = document.getElementById('batch-quality-control');
const batchQualitySlider = document.getElementById('batch-quality-slider');
const batchQualityValue = document.getElementById('batch-quality-value');

const batchStepConvert = document.getElementById('batch-step-convert');
const batchBtnConvert = document.getElementById('batch-btn-convert');
const batchProgress = document.getElementById('batch-progress');
const batchProgressText = document.getElementById('batch-progress-text');
const batchProgressFill = document.getElementById('batch-progress-fill');

const batchResult = document.getElementById('batch-result');
const batchResultDetails = document.getElementById('batch-result-details');
const batchBtnDownload = document.getElementById('batch-btn-download');

// ===== DOM Elements — Mode Toggle =====
const modeSingle = document.getElementById('mode-single');
const modeBatch = document.getElementById('mode-batch');
const singleMode = document.getElementById('single-mode');
const batchMode = document.getElementById('batch-mode');

// ===== Shared =====
const canvas = document.getElementById('conversion-canvas');
const ctx = canvas.getContext('2d');
const VALID_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/bmp', 'image/gif'];

// ===== DOM Elements — Resolution (Single) =====
const resolutionControl = document.getElementById('resolution-control');
const resolutionOriginal = document.getElementById('resolution-original');
const resolutionPresets = document.getElementById('resolution-presets');
const resWidth = document.getElementById('res-width');
const resHeight = document.getElementById('res-height');
const btnLockRatio = document.getElementById('btn-lock-ratio');

// ===== DOM Elements — Resolution (Batch) =====
const batchResolutionControl = document.getElementById('batch-resolution-control');
const batchResolutionPresets = document.getElementById('batch-resolution-presets');

// ===== State =====
let currentFile = null;
let selectedFormat = null;
let selectedExt = null;
let convertedBlob = null;
let convertedUrl = null;

let batchFiles = [];
let batchSelectedFormat = null;
let batchSelectedExt = null;
let batchZipUrl = null;
let batchScale = 1;

// Resolution state (single mode)
let originalWidth = 0;
let originalHeight = 0;
let lockRatio = true;
let aspectRatio = 1;

// ===== Helpers =====
function formatBytes(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function getFileExtension(name) {
    return name.split('.').pop().toLowerCase();
}

function getFileBaseName(name) {
    const parts = name.split('.');
    parts.pop();
    return parts.join('.');
}

function animateSection(el) {
    el.classList.remove('hidden');
    el.style.animation = 'none';
    el.offsetHeight; // trigger reflow
    el.style.animation = 'fadeInUp 0.5s ease both';
}

function convertImageToBlob(file, format, quality, targetWidth, targetHeight) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const outW = targetWidth || img.naturalWidth;
            const outH = targetHeight || img.naturalHeight;

            canvas.width = outW;
            canvas.height = outH;

            // Clear canvas
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Fill white background for formats that don't support transparency
            if (format === 'image/bmp' || format === 'image/jpeg') {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            ctx.drawImage(img, 0, 0, outW, outH);
            URL.revokeObjectURL(img.src);

            canvas.toBlob(
                (blob) => {
                    if (!blob) {
                        reject(new Error('Falha na conversão'));
                        return;
                    }
                    resolve(blob);
                },
                format,
                quality
            );
        };
        img.onerror = () => reject(new Error('Falha ao carregar imagem'));
        img.src = URL.createObjectURL(file);
    });
}

// ================================================================
//  MODE TOGGLE
// ================================================================
modeSingle.addEventListener('click', () => {
    modeSingle.classList.add('active');
    modeBatch.classList.remove('active');
    singleMode.classList.remove('hidden');
    batchMode.classList.add('hidden');
});

modeBatch.addEventListener('click', () => {
    modeBatch.classList.add('active');
    modeSingle.classList.remove('active');
    batchMode.classList.remove('hidden');
    singleMode.classList.add('hidden');
});

// ================================================================
//  SINGLE MODE — Upload
// ================================================================
uploadZone.addEventListener('click', (e) => {
    if (e.target === btnChange || e.target.closest('.btn-change')) return;
    fileInput.click();
});

uploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
});

uploadZone.addEventListener('dragleave', () => {
    uploadZone.classList.remove('drag-over');
});

uploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFile(files[0]);
});

fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) handleFile(fileInput.files[0]);
});

btnChange.addEventListener('click', (e) => {
    e.stopPropagation();
    resetSingle();
    fileInput.click();
});

function handleFile(file) {
    if (!VALID_TYPES.includes(file.type)) {
        alert('Formato não suportado. Use PNG, JPG, WebP, BMP ou GIF.');
        return;
    }

    currentFile = file;

    const reader = new FileReader();
    reader.onload = (e) => {
        previewImage.src = e.target.result;
        const img = new Image();
        img.onload = () => {
            fileInfo.innerHTML = `
        <strong>${file.name}</strong><br>
        ${img.naturalWidth} × ${img.naturalHeight}px · ${formatBytes(file.size)} · ${getFileExtension(file.name).toUpperCase()}
      `;
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);

    uploadContent.classList.add('hidden');
    uploadPreview.classList.remove('hidden');
    uploadZone.style.cursor = 'default';

    animateSection(stepFormat);
    resolutionControl.classList.remove('hidden');

    // Load original dimensions
    const dimImg = new Image();
    dimImg.onload = () => {
        originalWidth = dimImg.naturalWidth;
        originalHeight = dimImg.naturalHeight;
        aspectRatio = originalWidth / originalHeight;
        resWidth.value = originalWidth;
        resHeight.value = originalHeight;
        resolutionOriginal.textContent = `Original: ${originalWidth} × ${originalHeight}px`;
        // Reset preset to 100%
        resolutionPresets.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        resolutionPresets.querySelector('[data-scale="1"]').classList.add('active');
    };
    dimImg.src = URL.createObjectURL(file);

    resetFormatSelection();
    stepConvert.classList.add('hidden');
    result.classList.add('hidden');
}

function resetSingle() {
    currentFile = null;
    selectedFormat = null;
    selectedExt = null;

    if (convertedUrl) {
        URL.revokeObjectURL(convertedUrl);
        convertedUrl = null;
    }
    convertedBlob = null;

    uploadContent.classList.remove('hidden');
    uploadPreview.classList.add('hidden');
    uploadZone.style.cursor = 'pointer';
    stepFormat.classList.add('hidden');
    stepConvert.classList.add('hidden');
    result.classList.add('hidden');
    progressBar.classList.add('hidden');
    progressFill.style.width = '0%';
    fileInput.value = '';
    resolutionControl.classList.add('hidden');
    originalWidth = 0;
    originalHeight = 0;
}

// ================================================================
//  SINGLE MODE — Format Selection
// ================================================================
const formatButtons = formatGrid.querySelectorAll('.format-option');

formatButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        formatButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        selectedFormat = btn.dataset.format;
        selectedExt = btn.dataset.ext;

        if (selectedFormat === 'image/jpeg' || selectedFormat === 'image/webp') {
            qualityControl.classList.remove('hidden');
        } else {
            qualityControl.classList.add('hidden');
        }

        animateSection(stepConvert);
        result.classList.add('hidden');
        progressBar.classList.add('hidden');
        progressFill.style.width = '0%';
    });
});

function resetFormatSelection() {
    formatButtons.forEach((b) => b.classList.remove('active'));
    selectedFormat = null;
    selectedExt = null;
    qualityControl.classList.add('hidden');
}

qualitySlider.addEventListener('input', () => {
    qualityValue.textContent = qualitySlider.value;
});

// ================================================================
//  SINGLE MODE — Resolution controls
// ================================================================
resolutionPresets.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        resolutionPresets.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const scale = parseFloat(btn.dataset.scale);
        resWidth.value = Math.round(originalWidth * scale);
        resHeight.value = Math.round(originalHeight * scale);
    });
});

resWidth.addEventListener('input', () => {
    resolutionPresets.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    if (lockRatio && originalWidth > 0) {
        const w = parseInt(resWidth.value) || 1;
        resHeight.value = Math.round(w / aspectRatio);
    }
});

resHeight.addEventListener('input', () => {
    resolutionPresets.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    if (lockRatio && originalHeight > 0) {
        const h = parseInt(resHeight.value) || 1;
        resWidth.value = Math.round(h * aspectRatio);
    }
});

btnLockRatio.addEventListener('click', () => {
    lockRatio = !lockRatio;
    btnLockRatio.classList.toggle('active', lockRatio);
    if (lockRatio) {
        btnLockRatio.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
        const w = parseInt(resWidth.value) || 1;
        resHeight.value = Math.round(w / aspectRatio);
    } else {
        btnLockRatio.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 5-5 3 3 0 0 1 3 3"/></svg>`;
    }
});

// ================================================================
//  SINGLE MODE — Conversion
// ================================================================
btnConvert.addEventListener('click', async () => {
    if (!currentFile || !selectedFormat) return;

    btnConvert.disabled = true;
    progressBar.classList.remove('hidden');
    result.classList.add('hidden');
    progressFill.style.width = '30%';

    try {
        progressFill.style.width = '60%';

        const quality = (selectedFormat === 'image/jpeg' || selectedFormat === 'image/webp')
            ? parseInt(qualitySlider.value) / 100
            : undefined;

        const targetW = parseInt(resWidth.value) || originalWidth;
        const targetH = parseInt(resHeight.value) || originalHeight;

        const blob = await convertImageToBlob(currentFile, selectedFormat, quality, targetW, targetH);

        progressFill.style.width = '100%';

        if (convertedUrl) URL.revokeObjectURL(convertedUrl);
        convertedBlob = blob;
        convertedUrl = URL.createObjectURL(blob);

        await new Promise((r) => setTimeout(r, 300));

        const baseName = getFileBaseName(currentFile.name);
        const newFileName = `${baseName}.${selectedExt}`;

        resultDetails.textContent = `${newFileName} · ${targetW}×${targetH}px · ${formatBytes(blob.size)} · ${blob.size < currentFile.size
            ? `${Math.round((1 - blob.size / currentFile.size) * 100)}% menor`
            : `${Math.round((blob.size / currentFile.size - 1) * 100)}% maior`
            }`;

        resultImage.src = convertedUrl;
        result.classList.remove('hidden');

        btnDownload.onclick = () => {
            const a = document.createElement('a');
            a.href = convertedUrl;
            a.download = newFileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };
    } catch (err) {
        console.error('Conversion error:', err);
        alert('Erro na conversão: ' + err.message);
        progressBar.classList.add('hidden');
        progressFill.style.width = '0%';
    } finally {
        btnConvert.disabled = false;
    }
});

// ================================================================
//  BATCH MODE — Upload
// ================================================================
batchUploadZone.addEventListener('click', () => {
    batchFileInput.click();
});

batchUploadZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    batchUploadZone.classList.add('drag-over');
});

batchUploadZone.addEventListener('dragleave', () => {
    batchUploadZone.classList.remove('drag-over');
});

batchUploadZone.addEventListener('drop', (e) => {
    e.preventDefault();
    batchUploadZone.classList.remove('drag-over');
    addBatchFiles(e.dataTransfer.files);
});

batchFileInput.addEventListener('change', () => {
    if (batchFileInput.files.length > 0) {
        addBatchFiles(batchFileInput.files);
    }
    batchFileInput.value = '';
});

btnAddMore.addEventListener('click', () => {
    batchFileInput.click();
});

btnClearAll.addEventListener('click', () => {
    resetBatch();
});

function addBatchFiles(fileList) {
    const newFiles = Array.from(fileList).filter((f) => VALID_TYPES.includes(f.type));

    if (newFiles.length === 0) {
        alert('Nenhum arquivo de imagem válido encontrado.');
        return;
    }

    batchFiles.push(...newFiles);
    renderBatchFileList();

    // Show file list and format step
    batchFileList.classList.remove('hidden');
    animateSection(batchStepFormat);
    batchResolutionControl.classList.remove('hidden');
    batchStepConvert.classList.add('hidden');
    batchResult.classList.add('hidden');
}

function renderBatchFileList() {
    batchCount.textContent = `${batchFiles.length} arquivo${batchFiles.length !== 1 ? 's' : ''} selecionado${batchFiles.length !== 1 ? 's' : ''}`;

    batchFilesContainer.innerHTML = '';

    batchFiles.forEach((file, index) => {
        const item = document.createElement('div');
        item.className = 'batch-file-item';
        item.dataset.index = index;

        // Create thumbnail
        const thumb = document.createElement('img');
        thumb.className = 'batch-file-thumb';
        thumb.alt = file.name;
        const thumbUrl = URL.createObjectURL(file);
        thumb.src = thumbUrl;
        // We don't revoke here since the list is re-rendered each time

        const name = document.createElement('span');
        name.className = 'batch-file-name';
        name.textContent = file.name;

        const size = document.createElement('span');
        size.className = 'batch-file-size';
        size.textContent = formatBytes(file.size);

        const status = document.createElement('span');
        status.className = 'batch-file-status pending';
        status.id = `batch-status-${index}`;
        status.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>`;

        const removeBtn = document.createElement('button');
        removeBtn.className = 'btn-remove-file';
        removeBtn.type = 'button';
        removeBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
        removeBtn.addEventListener('click', () => {
            batchFiles.splice(index, 1);
            if (batchFiles.length === 0) {
                resetBatch();
            } else {
                renderBatchFileList();
            }
        });

        item.appendChild(thumb);
        item.appendChild(name);
        item.appendChild(size);
        item.appendChild(status);
        item.appendChild(removeBtn);
        batchFilesContainer.appendChild(item);
    });
}

function resetBatch() {
    batchFiles = [];
    batchSelectedFormat = null;
    batchSelectedExt = null;

    if (batchZipUrl) {
        URL.revokeObjectURL(batchZipUrl);
        batchZipUrl = null;
    }

    batchFileList.classList.add('hidden');
    batchFilesContainer.innerHTML = '';
    batchStepFormat.classList.add('hidden');
    batchStepConvert.classList.add('hidden');
    batchResult.classList.add('hidden');
    batchProgress.classList.add('hidden');
    batchProgressFill.style.width = '0%';
    batchScale = 1;
    batchResolutionControl.classList.add('hidden');
    batchResolutionPresets.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
    const defaultPreset = batchResolutionPresets.querySelector('[data-scale="1"]');
    if (defaultPreset) defaultPreset.classList.add('active');

    // Reset format selection
    const bFormatButtons = batchFormatGrid.querySelectorAll('.format-option');
    bFormatButtons.forEach((b) => b.classList.remove('active'));
    batchQualityControl.classList.add('hidden');
}

// ================================================================
//  BATCH MODE — Format Selection
// ================================================================
const batchFormatButtons = batchFormatGrid.querySelectorAll('.format-option');

batchFormatButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        batchFormatButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        batchSelectedFormat = btn.dataset.format;
        batchSelectedExt = btn.dataset.ext;

        if (batchSelectedFormat === 'image/jpeg' || batchSelectedFormat === 'image/webp') {
            batchQualityControl.classList.remove('hidden');
        } else {
            batchQualityControl.classList.add('hidden');
        }

        animateSection(batchStepConvert);
        batchResult.classList.add('hidden');
        batchProgress.classList.add('hidden');
        batchProgressFill.style.width = '0%';
    });
});

batchQualitySlider.addEventListener('input', () => {
    batchQualityValue.textContent = batchQualitySlider.value;
});

// ===== BATCH MODE — Resolution presets =====
batchResolutionPresets.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        batchResolutionPresets.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        batchScale = parseFloat(btn.dataset.scale);
    });
});

// ================================================================
//  BATCH MODE — Conversion with ZIP
// ================================================================
batchBtnConvert.addEventListener('click', async () => {
    if (batchFiles.length === 0 || !batchSelectedFormat) return;

    batchBtnConvert.disabled = true;
    batchProgress.classList.remove('hidden');
    batchResult.classList.add('hidden');
    batchProgressFill.style.width = '0%';

    const quality = (batchSelectedFormat === 'image/jpeg' || batchSelectedFormat === 'image/webp')
        ? parseInt(batchQualitySlider.value) / 100
        : undefined;

    const zip = new JSZip();
    const total = batchFiles.length;
    let completed = 0;
    let errors = 0;

    // Reset all status icons to pending
    for (let i = 0; i < total; i++) {
        setFileStatus(i, 'pending');
    }

    for (let i = 0; i < total; i++) {
        const file = batchFiles[i];
        setFileStatus(i, 'converting');
        batchProgressText.textContent = `Convertendo ${i + 1} de ${total}...`;

        try {
            // Load image to get dimensions for scaling
            const dimImg = new Image();
            const loadP = new Promise((res, rej) => { dimImg.onload = res; dimImg.onerror = rej; });
            dimImg.src = URL.createObjectURL(file);
            await loadP;
            const tw = Math.round(dimImg.naturalWidth * batchScale);
            const th = Math.round(dimImg.naturalHeight * batchScale);
            URL.revokeObjectURL(dimImg.src);

            const blob = await convertImageToBlob(file, batchSelectedFormat, quality, tw, th);
            const baseName = getFileBaseName(file.name);
            const newFileName = `${baseName}.${batchSelectedExt}`;

            // Add to ZIP
            zip.file(newFileName, blob);

            completed++;
            setFileStatus(i, 'done');
        } catch (err) {
            console.error(`Error converting ${file.name}:`, err);
            errors++;
            setFileStatus(i, 'error');
        }

        // Update progress
        batchProgressFill.style.width = `${Math.round(((i + 1) / total) * 100)}%`;
    }

    // Generate ZIP
    batchProgressText.textContent = 'Gerando arquivo ZIP...';

    try {
        const zipBlob = await zip.generateAsync({
            type: 'blob',
            compression: 'DEFLATE',
            compressionOptions: { level: 6 },
        });

        if (batchZipUrl) URL.revokeObjectURL(batchZipUrl);
        batchZipUrl = URL.createObjectURL(zipBlob);

        batchProgressFill.style.width = '100%';
        await new Promise((r) => setTimeout(r, 300));

        batchResultDetails.textContent = `${completed} arquivo${completed !== 1 ? 's' : ''} convertido${completed !== 1 ? 's' : ''} · ${formatBytes(zipBlob.size)}${errors > 0 ? ` · ${errors} erro${errors !== 1 ? 's' : ''}` : ''}`;

        batchResult.classList.remove('hidden');

        batchBtnDownload.onclick = () => {
            const a = document.createElement('a');
            a.href = batchZipUrl;
            a.download = `imagens-convertidas.zip`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        };
    } catch (err) {
        console.error('ZIP generation error:', err);
        alert('Erro ao gerar ZIP: ' + err.message);
    } finally {
        batchBtnConvert.disabled = false;
    }
});

function setFileStatus(index, status) {
    const el = document.getElementById(`batch-status-${index}`);
    if (!el) return;

    el.className = `batch-file-status ${status}`;

    const icons = {
        pending: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>`,
        converting: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>`,
        done: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>`,
        error: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    };

    el.innerHTML = icons[status] || icons.pending;
}
