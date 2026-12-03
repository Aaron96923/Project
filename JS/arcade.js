const ticketCount = document.querySelector("#ticket-count");
let tickets = Number(localStorage.getItem("arcadeTickets") || 0);

function saveTickets(amount) {
    tickets += amount;
    localStorage.setItem("arcadeTickets", String(tickets));
    ticketCount.textContent = String(tickets);
}

ticketCount.textContent = String(tickets);

const pongCanvas = document.querySelector("#pong-canvas");
const pongContext = pongCanvas.getContext("2d");
const pongStatus = document.querySelector("#pong-status");
const pongStart = document.querySelector("#pong-start");
const keys = new Set();
let pongFrame = 0;
let pongRunning = false;
let pongAwarded = false;

const pong = {
    left: { x: 20, y: 145, width: 12, height: 70, score: 0 },
    right: { x: 608, y: 145, width: 12, height: 70, score: 0 },
    ball: { x: 320, y: 180, radius: 8, vx: 5, vy: 3.2 },
    obstacles: [
        { x: 260, y: 92, width: 120, height: 10 },
        { x: 260, y: 258, width: 120, height: 10 }
    ]
};

function resetBall(direction = 1) {
    pong.ball.x = 320;
    pong.ball.y = 180;
    pong.ball.vx = 5 * direction;
    pong.ball.vy = (Math.random() > 0.5 ? 1 : -1) * (2.5 + Math.random() * 2);
}

function drawPong() {
    pongContext.clearRect(0, 0, pongCanvas.width, pongCanvas.height);
    pongContext.fillStyle = "#09051d";
    pongContext.fillRect(0, 0, pongCanvas.width, pongCanvas.height);

    pongContext.fillStyle = "rgba(41, 247, 255, 0.35)";
    pongContext.fillRect(pongCanvas.width / 2 - 1, 0, 2, pongCanvas.height);

    pongContext.fillStyle = "#29f7ff";
    pongContext.fillRect(pong.left.x, pong.left.y, pong.left.width, pong.left.height);
    pongContext.fillStyle = "#ff3cac";
    pongContext.fillRect(pong.right.x, pong.right.y, pong.right.width, pong.right.height);

    pongContext.fillStyle = "#ffe66d";
    pongContext.beginPath();
    pongContext.arc(pong.ball.x, pong.ball.y, pong.ball.radius, 0, Math.PI * 2);
    pongContext.fill();

    pong.obstacles.forEach((obstacle) => {
        pongContext.fillStyle = "#5135a3";
        pongContext.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    });

    pongContext.fillStyle = "#f8f7ff";
    pongContext.font = "800 32px Nunito Sans, sans-serif";
    pongContext.textAlign = "center";
    pongContext.fillText(`${pong.left.score} : ${pong.right.score}`, 320, 36);
}

function hitsRect(ball, rect) {
    return ball.x + ball.radius >= rect.x &&
        ball.x - ball.radius <= rect.x + rect.width &&
        ball.y + ball.radius >= rect.y &&
        ball.y - ball.radius <= rect.y + rect.height;
}

function updatePong() {
    if (!pongRunning) return;

    if (keys.has("w")) pong.left.y -= 7;
    if (keys.has("s")) pong.left.y += 7;
    if (keys.has("ArrowUp")) pong.left.y -= 7;
    if (keys.has("ArrowDown")) pong.left.y += 7;
    pong.left.y = Math.max(0, Math.min(pongCanvas.height - pong.left.height, pong.left.y));

    if (pong.right.y + pong.right.height / 2 < pong.ball.y - 12) pong.right.y += 5.2;
    if (pong.right.y + pong.right.height / 2 > pong.ball.y + 12) pong.right.y -= 5.2;
    pong.right.y = Math.max(0, Math.min(pongCanvas.height - pong.right.height, pong.right.y));

    pong.ball.x += pong.ball.vx;
    pong.ball.y += pong.ball.vy;

    if (pong.ball.y - pong.ball.radius <= 0 || pong.ball.y + pong.ball.radius >= pongCanvas.height) {
        pong.ball.vy *= -1;
    }

    if (hitsRect(pong.ball, pong.left)) {
        pong.ball.x = pong.left.x + pong.left.width + pong.ball.radius;
        pong.ball.vx = Math.abs(pong.ball.vx) + 0.15;
    }
    if (hitsRect(pong.ball, pong.right)) {
        pong.ball.x = pong.right.x - pong.ball.radius;
        pong.ball.vx = -Math.abs(pong.ball.vx) - 0.15;
    }

    pong.obstacles.forEach((obstacle) => {
        if (hitsRect(pong.ball, obstacle)) pong.ball.vy *= -1;
    });

    if (pong.ball.x < 0) {
        pong.right.score += 1;
        resetBall(-1);
    } else if (pong.ball.x > pongCanvas.width) {
        pong.left.score += 1;
        resetBall(1);
    }

    if (pong.left.score >= 10 || pong.right.score >= 10) {
        pongRunning = false;
        const playerWon = pong.left.score >= 10;
        pongStatus.textContent = playerWon ? "You win! +25 tickets" : "CPU wins";
        pongStart.textContent = "Play Again";
        if (playerWon && !pongAwarded) {
            saveTickets(25);
            pongAwarded = true;
        }
    }

    drawPong();
    if (pongRunning) pongFrame = requestAnimationFrame(updatePong);
}

function startPong() {
    cancelAnimationFrame(pongFrame);
    pong.left.score = 0;
    pong.right.score = 0;
    pong.left.y = 145;
    pong.right.y = 145;
    pongAwarded = false;
    pongRunning = true;
    pongStatus.textContent = "Playing";
    pongStart.textContent = "Restart";
    resetBall(Math.random() > 0.5 ? 1 : -1);
    drawPong();
    pongFrame = requestAnimationFrame(updatePong);
}

pongStart.addEventListener("click", startPong);
pongCanvas.addEventListener("pointermove", (event) => {
    if (!pongRunning) return;
    const bounds = pongCanvas.getBoundingClientRect();
    const pointerY = (event.clientY - bounds.top) * (pongCanvas.height / bounds.height);
    pong.left.y = Math.max(0, Math.min(pongCanvas.height - pong.left.height, pointerY - pong.left.height / 2));
});
window.addEventListener("keydown", (event) => {
    if (["w", "s", "ArrowUp", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        keys.add(event.key.length === 1 ? event.key : event.key);
    }
});
window.addEventListener("keyup", (event) => keys.delete(event.key));
drawPong();

const moleGrid = document.querySelector("#mole-grid");
const moleStart = document.querySelector("#mole-start");
const moleStatus = document.querySelector("#mole-status");
const frenzyMode = document.querySelector("#frenzy-mode");
let moleScore = 0;
let moleTime = 30;
let moleRunning = false;
let moleTimer = 0;
let moleSpawner = 0;
let moleAwarded = false;

for (let index = 0; index < 9; index += 1) {
    const hole = document.createElement("button");
    hole.type = "button";
    hole.className = "mole-hole";
    hole.setAttribute("aria-label", `Mole hole ${index + 1}`);
    hole.addEventListener("click", () => {
        if (!moleRunning || !hole.classList.contains("active")) return;
        hole.classList.remove("active");
        hole.textContent = "";
        moleScore += 1;
        moleStatus.textContent = `Score: ${moleScore} | Time: ${moleTime}`;
    });
    moleGrid.appendChild(hole);
}

function clearMoles() {
    document.querySelectorAll(".mole-hole").forEach((hole) => {
        hole.classList.remove("active");
        hole.textContent = "";
    });
}

function spawnMole() {
    clearMoles();
    const holes = [...document.querySelectorAll(".mole-hole")];
    const count = frenzyMode.checked ? 3 : 1;
    for (let index = 0; index < count; index += 1) {
        const hole = holes[Math.floor(Math.random() * holes.length)];
        hole.classList.add("active");
        hole.textContent = "🐹";
    }
}

function endMoleGame() {
    moleRunning = false;
    clearInterval(moleTimer);
    clearInterval(moleSpawner);
    clearMoles();
    const won = moleScore >= 30;
    moleStatus.textContent = `Final score: ${moleScore}${won ? " | You win! +15 tickets" : " | Try again!"}`;
    moleStart.textContent = "Play Again";
    if (won && !moleAwarded) {
        saveTickets(15);
        moleAwarded = true;
    }
}

function startMoleGame() {
    clearInterval(moleTimer);
    clearInterval(moleSpawner);
    moleScore = 0;
    moleTime = 30;
    moleRunning = true;
    moleAwarded = false;
    moleStatus.textContent = `Score: 0 | Time: ${moleTime}`;
    moleStart.textContent = "Restart";
    spawnMole();
    const speed = frenzyMode.checked ? 420 : 780;
    moleSpawner = setInterval(spawnMole, speed);
    moleTimer = setInterval(() => {
        moleTime -= 1;
        moleStatus.textContent = `Score: ${moleScore} | Time: ${moleTime}`;
        if (moleTime <= 0) endMoleGame();
    }, 1000);
}

moleStart.addEventListener("click", startMoleGame);
