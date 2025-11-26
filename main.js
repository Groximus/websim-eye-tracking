let isReady = false;
const gazeDot = document.getElementById('gaze-dot');
const status = document.getElementById('status');

// Initialize WebGazer
webgazer.setGazeListener((data, elapsedTime) => {
    if (data == null || !isReady) return;

    const x = data.x;
    const y = data.y;

    gazeDot.style.left = x + 'px';
    gazeDot.style.top = y + 'px';
    gazeDot.style.opacity = '1';
}).begin();

// Configure WebGazer
webgazer.showVideoPreview(true)
    .showPredictionPoints(false)
    .applyKalmanFilter(true);

let currentPhase = 0;
let calibrationData = {
    staticClicks: 0,
    movingDuration: 0,
    textClicks: 0,
    saccadeClicks: 0
};

// Phase 1: Static calibration points (9 points for better coverage)
const staticPositions = [
    { x: '10%', y: '10%' },
    { x: '50%', y: '10%' },
    { x: '90%', y: '10%' },
    { x: '10%', y: '50%' },
    { x: '50%', y: '50%' },
    { x: '90%', y: '50%' },
    { x: '10%', y: '90%' },
    { x: '50%', y: '90%' },
    { x: '90%', y: '90%' },
];

function startPhase1() {
    status.textContent = 'Phase 1/4: Look at and click each circle';
    status.classList.add('ready');
    
    staticPositions.forEach((pos, index) => {
        const point = document.createElement('div');
        point.className = 'calibration-point';
        point.style.left = pos.x;
        point.style.top = pos.y;
        point.dataset.phase = '1';
        document.body.appendChild(point);
    });
}

// Phase 2: Moving dot tracking
function startPhase2() {
    status.textContent = 'Phase 2/4: Follow the moving dot with your eyes';
    
    const movingDot = document.createElement('div');
    movingDot.className = 'moving-calibration-dot';
    movingDot.id = 'moving-dot';
    document.body.appendChild(movingDot);
    
    let startTime = Date.now();
    let duration = 8000; // 8 seconds
    
    function animate() {
        const elapsed = Date.now() - startTime;
        if (elapsed >= duration) {
            movingDot.remove();
            startPhase3();
            return;
        }
        
        const progress = elapsed / duration;
        const t = progress * Math.PI * 4; // Multiple loops
        
        const x = 50 + Math.cos(t) * 40; // Percentage
        const y = 50 + Math.sin(t * 2) * 35;
        
        movingDot.style.left = x + '%';
        movingDot.style.top = y + '%';
        
        requestAnimationFrame(animate);
    }
    
    animate();
}

// Phase 3: Text reading calibration
const textPositions = [
    { text: 'Look here', x: '20%', y: '20%' },
    { text: 'Now here', x: '80%', y: '20%' },
    { text: 'Read this', x: '50%', y: '50%' },
    { text: 'And this', x: '20%', y: '80%' },
    { text: 'Final text', x: '80%', y: '80%' },
];

function startPhase3() {
    status.textContent = 'Phase 3/4: Look at and click each text';
    calibrationData.textClicks = 0;
    
    textPositions.forEach((item, index) => {
        const textEl = document.createElement('div');
        textEl.className = 'calibration-text';
        textEl.textContent = item.text;
        textEl.style.left = item.x;
        textEl.style.top = item.y;
        textEl.dataset.phase = '3';
        document.body.appendChild(textEl);
    });
}

// Phase 4: Quick saccade calibration (corner to corner)
const saccadePositions = [
    { x: '15%', y: '15%' },
    { x: '85%', y: '85%' },
    { x: '85%', y: '15%' },
    { x: '15%', y: '85%' },
    { x: '50%', y: '50%' },
];

function startPhase4() {
    status.textContent = 'Phase 4/4: Quickly look at and click each point';
    calibrationData.saccadeClicks = 0;
    
    saccadePositions.forEach((pos, index) => {
        const point = document.createElement('div');
        point.className = 'calibration-point saccade-point';
        point.style.left = pos.x;
        point.style.top = pos.y;
        point.dataset.phase = '4';
        document.body.appendChild(point);
    });
}

function completeCalibration() {
    document.querySelectorAll('.calibration-point, .calibration-text').forEach(el => el.remove());
    status.textContent = 'Calibration complete - tracking your gaze';
    setTimeout(() => {
        status.classList.add('hidden');
    }, 2000);
}

// Handle calibration clicks
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('calibration-point') && e.target.dataset.phase === '1') {
        e.target.classList.add('clicked');
        calibrationData.staticClicks++;
        
        if (calibrationData.staticClicks === staticPositions.length) {
            document.querySelectorAll('[data-phase="1"]').forEach(el => el.remove());
            setTimeout(() => startPhase2(), 500);
        }
    }
    
    if (e.target.classList.contains('calibration-text') && e.target.dataset.phase === '3') {
        e.target.classList.add('clicked');
        calibrationData.textClicks++;
        
        if (calibrationData.textClicks === textPositions.length) {
            document.querySelectorAll('[data-phase="3"]').forEach(el => el.remove());
            setTimeout(() => startPhase4(), 500);
        }
    }
    
    if (e.target.classList.contains('calibration-point') && e.target.dataset.phase === '4') {
        e.target.classList.add('clicked');
        calibrationData.saccadeClicks++;
        
        if (calibrationData.saccadeClicks === saccadePositions.length) {
            completeCalibration();
        }
    }
});

// Wait for WebGazer to be ready
setTimeout(() => {
    isReady = true;
    startPhase1();
}, 2000);

// Prevent page from pausing when not in focus
window.addEventListener('beforeunload', () => {
    webgazer.end();
});