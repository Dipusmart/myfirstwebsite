// Timer Variables
let timer;
let remainingSeconds = 0;
let endTime = 0;
let isRunning = false;
let isPaused = false;

// HTML Elements
const display = document.getElementById("display");
const timeInput = document.getElementById("timeInput");
const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const pauseBtn = document.getElementById("pause");
const resumeBtn = document.getElementById("resume");

// Audio System

let audioContext;

// Different Sounds
function playSound(type) {
    const AudioClass =
        window.AudioContext || window.webkitAudioContext;
    if (!AudioClass) return;
    if (!audioContext) {
        audioContext = new AudioClass();
    }
    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const sounds = {
        start: [660, 880],
        stop: [440, 330, 220],
        pause: [700, 500],
        resume: [500, 700, 950],
        finish: [880, 1046, 1318]

    };

    let currentTime = audioContext.currentTime;

    sounds[type].forEach(frequency => {
        let oscillator = audioContext.createOscillator();
        let gain = audioContext.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.15, currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            currentTime + 0.18
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        oscillator.start(currentTime);
        oscillator.stop(currentTime + 0.2);
        currentTime += 0.22;

    });

}
// Format Time
function formatTime(seconds) {
    let hours = Math.floor(seconds / 3600);
    let minutes = Math.floor((seconds % 3600) / 60);
    let secs = seconds % 60;
    return (
        String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":" +
        String(secs).padStart(2, "0")
    );

}
// Update Display
function updateDisplay() {

    display.innerHTML = formatTime(remainingSeconds);

}
// Update Buttons
function updateButtons() {
    startBtn.disabled = isRunning;
    stopBtn.disabled = !(isRunning || isPaused);
    pauseBtn.disabled = !isRunning;
    resumeBtn.disabled = !isPaused;
    timeInput.disabled = isRunning || isPaused;
}
// START TIMER
function startTimer() {
    if (isRunning) return;
    let value = timeInput.value.trim();
    let match = value.match(
        /^(\d{1,3}):([0-5]\d):([0-5]\d)$/
    );

    if (!match) {
        alert("Enter time in HH:MM:SS format!");
        return;
    }
    let hours = Number(match[1]);
    let minutes = Number(match[2]);
    let seconds = Number(match[3]);

    remainingSeconds =
        hours * 3600 + minutes * 60 + seconds;

    if (remainingSeconds <= 0) {
        alert("Please enter valid time!");
        return;

    }

    isRunning = true;
    isPaused = false;
    endTime = Date.now() + remainingSeconds * 1000;

    updateDisplay();
    playSound("start");
    updateButtons();
    runTimer();

}
// TIMER USING setTimeout()
function runTimer() {
    if (!isRunning) return;
    remainingSeconds = Math.max(
        0,
        Math.ceil((endTime - Date.now()) / 1000)
    );

    updateDisplay();
    if (remainingSeconds > 0) {
        timer = setTimeout(runTimer, 1000);
    } else {
        isRunning = false;
        isPaused = false;
        playSound("finish");
        updateButtons();

    }
}
// STOP TIMER
function stopTimer() {
    if (!isRunning && !isPaused) return;
    clearTimeout(timer);
    isRunning = false;
    isPaused = false;
    remainingSeconds = 0;
    updateDisplay();
    playSound("stop");
    updateButtons();

}
// PAUSE TIMER
function pauseTimer() {
    if (!isRunning) return;
    clearTimeout(timer);
    remainingSeconds = Math.max(
        0,
        Math.ceil((endTime - Date.now()) / 1000)
    );
    isRunning = false;
    isPaused = true;
    updateDisplay();
    playSound("pause");
    updateButtons();

}
// RESUME TIMER
function resumeTimer() {
    if (!isPaused || remainingSeconds <= 0) return;
    isPaused = false;
    isRunning = true;
    endTime = Date.now() + remainingSeconds * 1000;
    playSound("resume");
    updateButtons();
    runTimer();
}