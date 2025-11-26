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

// Create calibration points
const calibrationPoints = [];
const positions = [
    { x: '10%', y: '10%' },
    { x: '90%', y: '10%' },
    { x: '50%', y: '50%' },
    { x: '10%', y: '90%' },
    { x: '90%', y: '90%' },
];

positions.forEach((pos, index) => {
    const point = document.createElement('div');
    point.className = 'calibration-point';
    point.style.left = pos.x;
    point.style.top = pos.y;
    point.dataset.index = index;
    document.body.appendChild(point);
    calibrationPoints.push(point);
});

let clickedPoints = 0;

// Handle calibration clicks
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('calibration-point')) {
        e.target.classList.add('clicked');
        clickedPoints++;
        
        if (clickedPoints === positions.length) {
            // Remove all calibration points
            calibrationPoints.forEach(point => point.remove());
            status.textContent = 'Calibration complete - tracking your gaze';
            setTimeout(() => {
                status.classList.add('hidden');
            }, 2000);
        }
    }
});

// Wait for WebGazer to be ready
setTimeout(() => {
    isReady = true;
    status.textContent = 'Look at and click each circle to calibrate';
    status.classList.add('ready');
}, 2000);

// Prevent page from pausing when not in focus
window.addEventListener('beforeunload', () => {
    webgazer.end();
});