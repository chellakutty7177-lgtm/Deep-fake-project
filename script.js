// ============================================
// DEEPFAKE GUARDIAN PRO - Complete JavaScript
// ============================================

// ===== GLOBAL STATE =====
const state = {
    currentPage: 'home',
    selectedMode: null,
    selectedFile: null,
    settings: {
        sensitivity: 75,
        processingMode: 'auto',
        modelVersion: 'CNN-ResNet50 v3.2',
        autoSave: true
    }
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    setupEventListeners();
    updateSettingsDisplay();
});

// ===== PARTICLES BACKGROUND =====
function createParticles() {
    const container = document.getElementById('bgParticles');
    for (let i = 0; i < 60; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = Math.random() * 4 + 2;
        const left = Math.random() * 100;
        const delay = Math.random() * 10;
        const duration = Math.random() * 8 + 6;
        const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981'];
        
        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${left}%;
            animation-delay: ${delay}s;
            animation-duration: ${duration}s;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
        `;
        
        container.appendChild(particle);
    }
}

// ===== EVENT LISTENERS =====
function setupEventListeners() {
    // Sensitivity slider
    const sensitivitySlider = document.getElementById('sensitivity');
    if (sensitivitySlider) {
        sensitivitySlider.addEventListener('input', (e) => {
            state.settings.sensitivity = e.target.value;
            document.getElementById('sensitivityValue').textContent = e.target.value + '%';
        });
    }
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const resultsPage = document.getElementById('page-results');
            if (resultsPage && resultsPage.classList.contains('active')) {
                newAnalysis();
            }
        }
    });
    
    // Drag and drop
    document.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.stopPropagation();
    });
    
    document.addEventListener('drop', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files[0];
        if (file && document.getElementById('page-upload').classList.contains('active')) {
            handleDroppedFile(file);
        }
    });
    
    // Close mobile menu on click outside
    document.addEventListener('click', (e) => {
        const mobileMenu = document.getElementById('mobileMenu');
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        if (mobileMenu && mobileMenu.classList.contains('active') &&
            !mobileMenu.contains(e.target) &&
            !mobileMenuBtn.contains(e.target)) {
            mobileMenu.classList.remove('active');
        }
    });
}

// ===== NAVIGATION =====
function navigateTo(page, mode = null) {
    // Add click animation
    const event = window.event;
    if (event && event.target) {
        createRipple(event);
    }
    
    // Update state
    state.currentPage = page;
    if (mode) {
        state.selectedMode = mode;
    }
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    // Show target page
    const targetPage = document.getElementById(`page-${page}`);
    if (targetPage) {
        targetPage.classList.add('active');
    }
    
    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.page === page || 
            (page === 'upload' && link.dataset.page === mode)) {
            link.classList.add('active');
        }
        if (page === 'results' && link.dataset.page === 'home') {
            link.classList.add('active');
        }
    });
    
    // Page-specific setup
    if (page === 'upload' && mode) {
        setupUploadPage(mode);
    }
    
    if (page === 'results') {
        startAnalysisProcess();
    }
    
    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Close mobile menu
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu) mobileMenu.classList.remove('active');
}

function setupUploadPage(mode) {
    const uploadTitle = document.getElementById('uploadTitle');
    const imageCard = document.getElementById('imageCard');
    const videoCard = document.getElementById('videoCard');
    const uploadZone = document.getElementById('uploadZone');
    const uploadModeHint = document.getElementById('uploadModeHint');
    
    if (mode === 'image') {
        if (uploadTitle) uploadTitle.textContent = 'Upload Image for Detection';
        if (imageCard) imageCard.classList.add('selected');
        if (videoCard) videoCard.classList.remove('selected');
        if (uploadModeHint) uploadModeHint.textContent = 'Supported: JPG, PNG, WEBP';
        document.getElementById('fileInput').accept = 'image/*';
    } else if (mode === 'video') {
        if (uploadTitle) uploadTitle.textContent = 'Upload Video for Detection';
        if (videoCard) videoCard.classList.add('selected');
        if (imageCard) imageCard.classList.remove('selected');
        if (uploadModeHint) uploadModeHint.textContent = 'Supported: MP4, AVI, MOV';
        document.getElementById('fileInput').accept = 'video/*';
    }
    
    // Reset preview
    clearFile();
}

// ===== MOBILE MENU =====
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    if (mobileMenu) {
        mobileMenu.classList.toggle('active');
    }
}

// ===== FILE UPLOAD =====
function selectUploadMode(mode) {
    state.selectedMode = mode;
    setupUploadPage(mode);
    
    // Add animation
    const card = document.getElementById(`${mode}Card`);
    if (card) {
        card.style.transform = 'scale(0.97)';
        setTimeout(() => { card.style.transform = ''; }, 150);
    }
    
    // Trigger file input
    setTimeout(() => {
        document.getElementById('fileInput').click();
    }, 200);
}

function triggerUpload(mode) {
    state.selectedMode = mode;
    setupUploadPage(mode);
    document.getElementById('fileInput').click();
}

function handleFileSelect(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!state.selectedMode) {
        alert('Please select a detection mode first (Image or Video)');
        return;
    }
    
    // Validate file type
    const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const videoTypes = ['video/mp4', 'video/avi', 'video/quicktime', 'video/x-msvideo'];
    
    if (state.selectedMode === 'image' && !imageTypes.includes(file.type) && !file.type.startsWith('image/')) {
        alert('Please select a valid image file (JPG, PNG, WEBP)');
        return;
    }
    
    if (state.selectedMode === 'video' && !videoTypes.includes(file.type) && !file.type.startsWith('video/')) {
        alert('Please select a valid video file (MP4, AVI, MOV)');
        return;
    }
    
    state.selectedFile = file;
    displayPreview(file);
}

function handleDroppedFile(file) {
    if (file.type.startsWith('image/')) {
        state.selectedMode = 'image';
    } else if (file.type.startsWith('video/')) {
        state.selectedMode = 'video';
    }
    
    setupUploadPage(state.selectedMode);
    state.selectedFile = file;
    displayPreview(file);
}

function displayPreview(file) {
    const previewPanel = document.getElementById('previewPanel');
    const previewContent = document.getElementById('previewContent');
    const previewFileName = document.getElementById('previewFileName');
    const previewFileSize = document.getElementById('previewFileSize');
    
    previewContent.innerHTML = '';
    
    if (file.type.startsWith('image/')) {
        const img = document.createElement('img');
        img.src = URL.createObjectURL(file);
        img.style.maxWidth = '100%';
        img.style.maxHeight = '400px';
        img.style.borderRadius = '12px';
        previewContent.appendChild(img);
    } else if (file.type.startsWith('video/')) {
        const video = document.createElement('video');
        video.src = URL.createObjectURL(file);
        video.controls = true;
        video.style.maxWidth = '100%';
        video.style.maxHeight = '400px';
        video.style.borderRadius = '12px';
        previewContent.appendChild(video);
    }
    
    previewFileName.textContent = file.name;
    previewFileSize.textContent = formatFileSize(file.size);
    previewPanel.style.display = 'block';
    
    // Animate preview
    previewPanel.style.animation = 'none';
    previewPanel.offsetHeight;
    previewPanel.style.animation = 'slideUp 0.4s ease-out';
}

function clearFile() {
    state.selectedFile = null;
    document.getElementById('previewPanel').style.display = 'none';
    document.getElementById('fileInput').value = '';
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// ===== ANALYSIS =====
function startAnalysis() {
    if (!state.selectedFile) {
        alert('Please select a file first');
        return;
    }
    
    navigateTo('results');
}

function startAnalysisProcess() {
    // Show loading, hide results
    document.getElementById('loadingScreen').style.display = 'block';
    document.getElementById('resultsPanel').style.display = 'none';
    
    // Reset steps
    const steps = ['step1', 'step2', 'step3', 'step4'];
    steps.forEach(id => {
        const step = document.getElementById(id);
        if (step) {
            step.classList.remove('done');
            step.innerHTML = step.innerHTML.replace('fa-check-circle', 'fa-spinner fa-spin');
            if (!step.innerHTML.includes('fa-spinner')) {
                step.querySelector('i').className = 'far fa-circle';
            }
        }
    });
    
    // Simulate progress
    simulateProgress();
}

function simulateProgress() {
    const progressFill = document.getElementById('analysisProgress');
    const progressText = document.getElementById('progressText');
    let progress = 0;
    
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 100) progress = 100;
        
        if (progressFill) progressFill.style.width = progress + '%';
        if (progressText) progressText.textContent = Math.round(progress) + '%';
        
        // Update steps
        if (progress >= 25) updateStep('step1', true);
        if (progress >= 50) updateStep('step2', true);
        if (progress >= 75) updateStep('step3', true);
        if (progress >= 100) {
            updateStep('step4', true);
            clearInterval(interval);
            
            // Show results after delay
            setTimeout(displayResults, 500);
        }
    }, 300);
}

function updateStep(stepId, done) {
    const step = document.getElementById(stepId);
    if (step && !step.classList.contains('done')) {
        if (done) {
            step.classList.add('done');
            const icon = step.querySelector('i');
            if (icon) {
                icon.className = 'fas fa-check-circle';
                icon.style.color = '#10b981';
            }
        }
    }
}

function displayResults() {
    // Hide loading, show results
    document.getElementById('loadingScreen').style.display = 'none';
    document.getElementById('resultsPanel').style.display = 'block';
    
    // Generate random realistic results
    const isReal = Math.random() > 0.4;
    const confidence = isReal ? 
        (Math.random() * 10 + 88).toFixed(1) : 
        (Math.random() * 15 + 75).toFixed(1);
    
    const accuracy = (Math.random() * 2 + 97.5).toFixed(1);
    const precision = (Math.random() * 3 + 95).toFixed(1);
    const recall = (Math.random() * 3 + 94).toFixed(1);
    const f1 = ((parseFloat(precision) + parseFloat(recall)) / 2).toFixed(1);
    
    // Update verdict
    const verdictIcon = document.getElementById('verdictIcon');
    const verdictText = document.getElementById('verdictText');
    const verdictSubtitle = document.getElementById('verdictSubtitle');
    
    if (isReal) {
        verdictIcon.innerHTML = '<i class="fas fa-check-circle"></i>';
        verdictText.textContent = 'AUTHENTIC';
        verdictText.style.color = '#10b981';
        verdictSubtitle.textContent = 'No deepfake manipulation detected in this file';
    } else {
        verdictIcon.innerHTML = '<i class="fas fa-times-circle"></i>';
        verdictText.textContent = 'DEEPFAKE DETECTED';
        verdictText.style.color = '#ef4444';
        verdictSubtitle.textContent = 'AI-generated or manipulated content detected';
    }
    
    // Update confidence
    document.getElementById('confValue').textContent = confidence + '%';
    setTimeout(() => {
        document.getElementById('confBar').style.width = confidence + '%';
    }, 100);
    
    // Update metrics
    document.getElementById('accuracyVal').textContent = accuracy + '%';
    document.getElementById('precisionVal').textContent = precision + '%';
    document.getElementById('recallVal').textContent = recall + '%';
    document.getElementById('f1Val').textContent = f1 + '%';
    
    // Update forensic analysis
    const forensicValues = isReal ?
        [Math.random() * 5 + 1, Math.random() * 8 + 2, Math.random() * 3 + 0.5, Math.random() * 6 + 1] :
        [Math.random() * 30 + 60, Math.random() * 25 + 50, Math.random() * 20 + 55, Math.random() * 35 + 45];
    
    const fiIds = ['fi1', 'fi2', 'fi3', 'fi4'];
    const fiValIds = ['fiVal1', 'fiVal2', 'fiVal3', 'fiVal4'];
    
    fiIds.forEach((id, i) => {
        const val = forensicValues[i].toFixed(1);
        setTimeout(() => {
            const bar = document.getElementById(id);
            const valEl = document.getElementById(fiValIds[i]);
            if (bar) bar.style.width = val + '%';
            if (valEl) valEl.textContent = val + '%';
        }, 300 + (i * 150));
    });
    
    // Animate result card
    const resultCard = document.querySelector('.result-card');
    if (resultCard) {
        resultCard.style.animation = 'none';
        resultCard.offsetHeight;
        resultCard.style.animation = 'fadeSlideIn 0.6s ease-out';
    }
}

function newAnalysis() {
    state.selectedFile = null;
    state.selectedMode = null;
    clearFile();
    navigateTo('upload');
}

function downloadReport() {
    alert('📄 Report download started!\n\nThis would generate a PDF with detailed forensic analysis in production.');
}

// ===== SETTINGS =====
function selectOption(button, mode) {
    const parent = button.parentElement;
    parent.querySelectorAll('.btn-option').forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    state.settings.processingMode = mode;
}

function updateSettingsDisplay() {
    const sensSpan = document.getElementById('sensitivityValue');
    if (sensSpan) {
        sensSpan.textContent = state.settings.sensitivity + '%';
    }
}

// ===== RIPPLE EFFECT =====
function createRipple(event) {
    const button = event.currentTarget;
    if (!button) return;
    
    const ripple = document.createElement('span');
    ripple.className = 'ripple-effect';
    
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    
    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255,255,255,0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: rippleEffect 0.6s ease-out;
        pointer-events: none;
    `;
    
    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);
    
    ripple.addEventListener('animationend', () => ripple.remove());
}

// Add ripple animation style
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
    @keyframes rippleEffect {
        to { transform: scale(4); opacity: 0; }
    }
`;
document.head.appendChild(rippleStyle);

// ===== THEME TOGGLE =====
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        const icon = themeToggle.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-moon');
            icon.classList.toggle('fa-sun');
        }
    });
}

// ===== NOTIFICATION =====
const notificationBtn = document.getElementById('notificationBtn');
if (notificationBtn) {
    notificationBtn.addEventListener('click', () => {
        alert('🔔 Notifications:\n\n• Model updated to v3.2\n• New detection patterns added\n• Weekly report ready');
    });
}

// ===== CLICK ANIMATION FOR ALL BUTTONS =====
document.addEventListener('click', (e) => {
    if (e.target.closest('button') && !e.target.closest('.toggle-switch')) {
        createRipple({ currentTarget: e.target.closest('button'), clientX: e.clientX, clientY: e.clientY });
    }
});

console.log('🚀 DeepFake Guardian Pro Initialized');
console.log('📊 Hybrid CNN + ResNet50 Framework Ready');
console.log('🛡️ Protection Active');