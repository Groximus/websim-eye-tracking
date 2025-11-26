let isReady = false;
const gazeDot = document.getElementById('gaze-dot');
const status = document.getElementById('status');

// Initialize WebGazer
webgazer.setGazeListener((data, elapsedTime) => {
    if (data == null) return;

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

// Wait for WebGazer to be ready
setTimeout(() => {
    isReady = true;
    status.textContent = 'Calibrating - look around the screen';
    status.classList.add('ready');

    setTimeout(() => {
        status.textContent = 'Tracking your gaze';
        setTimeout(() => {
            status.classList.add('hidden');
        }, 2000);
    }, 3000);
}, 2000);

// Prevent page from pausing when not in focus
window.addEventListener('beforeunload', () => {
    webgazer.end();
});