import { finishGameAndAwardTickets } from './firebase.js';

const moleBoard = document.getElementById("mole-game-board");
const moleStartButton = document.getElementById("mole-start");

let moleScore = 0;
let moleTimeLeft = 45;
let moleGameActive = false;
let molePosition = -1;
let moleFrenzyMode = false;
let frenzyPitch = 1.15;

let moleSpawnInterval;
let moleTimerInterval;
let moleRespawnTimeout;
let soundStopTimeout;
let fadeInterval;

const explosionSound = new Audio("sounds/explosion.mp3");
explosionSound.volume = 0.8;
explosionSound.preservesPitch = false;

const dashSound = new Audio("sounds/dash.wav");
dashSound.volume = 0.2;
dashSound.preservesPitch = false;

const normalSpeed = 1000;
const frenzySpeed = 600;
let currentSpawnSpeed = normalSpeed;

// Create nine holes
for (let i = 0; i < 9; i++) {
    const hole = document.createElement("div");

    hole.classList.add("mole-hole");
    hole.dataset.index = i;

    hole.addEventListener("click", function () {
        if (!moleGameActive) return;

        if (Number(this.dataset.index) === molePosition) {
            moleScore++;

            document.getElementById("mole-score").textContent = moleScore;

            const explosion = document.createElement("img");
            explosion.src = "images/boom.gif";
            explosion.classList.add("explosion-image");

            this.innerHTML = "";
            this.appendChild(explosion);

            molePosition = -1;

            clearTimeout(soundStopTimeout);
            clearInterval(fadeInterval);

            explosionSound.pause();
            explosionSound.currentTime = 0;
            explosionSound.volume = 0.8;

            if (moleFrenzyMode) {
                frenzyPitch = Math.min(1.8, frenzyPitch + 0.05);
                explosionSound.playbackRate = frenzyPitch;
            } else {
                explosionSound.playbackRate = 0.9 + Math.random() * 0.2;
            }

            explosionSound.play();

            // Fade out explosion sound
            soundStopTimeout = setTimeout(() => {
                fadeInterval = setInterval(() => {
                    explosionSound.volume = Math.max(
                        0,
                        explosionSound.volume - 0.05
                    );

                    if (explosionSound.volume <= 0) {
                        clearInterval(fadeInterval);

                        explosionSound.pause();
                        explosionSound.currentTime = 0;
                        explosionSound.volume = 0.8;
                    }
                }, 30);
            }, 200);

            clearTimeout(moleRespawnTimeout);

            // Remove explosion after 500ms
            // Remove explosion after 500ms
            moleRespawnTimeout = setTimeout(() => {
                if (moleGameActive) {
                    const hole = moleBoard.querySelector(".explosion-image");

                    if (hole) {
                        hole.parentElement.innerHTML = "";
                    }

                    showMole();
                }
            }, 500);
        }
    });

    moleBoard.appendChild(hole);
}

// Displays a random mole
function showMole() {
    if (!moleGameActive) return;

    const holes = moleBoard.querySelectorAll(".mole-hole");

    // Don't overwrite an explosion animation
    if (moleBoard.querySelector(".explosion-image")) return;

    holes.forEach(hole => {
        hole.innerHTML = "";
        hole.classList.remove("mole-active");
    });

    let newPosition;

    do {
        newPosition = Math.floor(Math.random() * 9);
    } while (newPosition === molePosition);

    molePosition = newPosition;

    const moleImage = document.createElement("img");

    moleImage.src = "images/mole.png";
    moleImage.alt = "Mole";
    moleImage.classList.add("mole-image");

    holes[molePosition].appendChild(moleImage);
    holes[molePosition].classList.add("mole-active");

    dashSound.pause();
    dashSound.currentTime = 0;
    dashSound.playbackRate = 0.8 + Math.random() * 0.4;
    dashSound.play();
}

// Mole spawning
function startMoleSpawning() {
    clearInterval(moleSpawnInterval);
    moleSpawnInterval = setInterval(showMole, currentSpawnSpeed);
}

// Spawning speed
function changeMoleSpawnSpeed(speed) {
    currentSpawnSpeed = speed;
    startMoleSpawning();
}

// Starts the game
function startMoleGame() {
    clearInterval(moleSpawnInterval);
    clearInterval(moleTimerInterval);
    clearTimeout(moleRespawnTimeout);
    clearTimeout(soundStopTimeout);
    clearInterval(fadeInterval);

    explosionSound.pause();
    explosionSound.currentTime = 0;
    explosionSound.volume = 0.8;

    dashSound.pause();
    dashSound.currentTime = 0;

    moleScore = 0;
    moleTimeLeft = 45;
    moleGameActive = true;
    molePosition = -1;
    moleFrenzyMode = false;
    frenzyPitch = 1.15;
    currentSpawnSpeed = normalSpeed;

    document.getElementById("mole-score").textContent = moleScore;
    document.getElementById("mole-timer").textContent = moleTimeLeft;
    document.getElementById("mole-mode").textContent = "Normal Mode";
    document.getElementById("mole-status").textContent = "Playing";

    moleStartButton.textContent = "Restart";

    showMole();
    startMoleSpawning();

    moleTimerInterval = setInterval(() => {
        moleTimeLeft--;

        document.getElementById("mole-timer").textContent = moleTimeLeft;

        // Frenzy Mode
        if (moleTimeLeft === 15) {
            moleFrenzyMode = true;

            document.getElementById("mole-mode").textContent =
                "FRENZY MODE!";

            changeMoleSpawnSpeed(frenzySpeed);
        }

        if (moleTimeLeft <= 0) {
            endMoleGame();
        }
    }, 1000);
}

// Ends the game
function endMoleGame() {
    moleGameActive = false;
    moleFrenzyMode = false;

    clearInterval(moleSpawnInterval);
    clearInterval(moleTimerInterval);
    clearTimeout(moleRespawnTimeout);

    molePosition = -1;

    moleBoard.querySelectorAll(".mole-hole").forEach(hole => {
        hole.innerHTML = "";
        hole.classList.remove("mole-active");
    });

    // Arcade tickets
    const ticketsEarned = Math.floor(moleScore / 10);
    finishGameAndAwardTickets(ticketsEarned);

    document.getElementById("mole-status").textContent = "Game Over";
    document.getElementById("mole-mode").textContent = "Game Over";

    moleStartButton.textContent = "Play Again";

    alert(
        "Final Score: " + moleScore +
        "\nArcade Tickets Earned: " + ticketsEarned
    );
}

// Start button
moleStartButton.addEventListener("click", startMoleGame);