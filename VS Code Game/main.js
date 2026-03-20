// Simple Minesweeper game logic
// By default, creates a 9x9 board with 10 mines

const ROWS = 9;
const COLS = 9;
const MINES = 10;

let board = [];
let revealed = [];
let flagged = [];
let gameOver = false;
let win = false;
let startTime = null;
let endTime = null;

function initGame() {
    board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    revealed = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    flagged = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    gameOver = false;
    win = false;
    startTime = Date.now();
    endTime = null;
    placeMines();
    calculateNumbers();
    renderBoard();
    renderLeaderboard();
}

function placeMines() {
    let minesPlaced = 0;
    while (minesPlaced < MINES) {
        let r = Math.floor(Math.random() * ROWS);
        let c = Math.floor(Math.random() * COLS);
        if (board[r][c] !== 'M') {
            board[r][c] = 'M';
            minesPlaced++;
        }
    }
}

function calculateNumbers() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c] === 'M') continue;
            let count = 0;
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    let nr = r + dr, nc = c + dc;
                    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc] === 'M') {
                        count++;
                    }
                }
            }
            board[r][c] = count;
        }
    }
}

function renderBoard() {
    const gameDiv = document.getElementById('game');
    gameDiv.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        const rowDiv = document.createElement('div');
        rowDiv.className = 'row';
        for (let c = 0; c < COLS; c++) {
            const cellDiv = document.createElement('div');
            cellDiv.className = 'cell';
            if (revealed[r][c]) {
                cellDiv.classList.add('revealed');
                if (board[r][c] === 'M') {
                    cellDiv.classList.add('mine');
                    cellDiv.innerHTML = bombSVG();
                } else if (board[r][c] > 0) {
                    cellDiv.textContent = board[r][c];
                }
            } else if (flagged[r][c]) {
                cellDiv.classList.add('flagged');
                cellDiv.textContent = '🚩';
            }
            cellDiv.addEventListener('click', () => handleCellClick(r, c));
            cellDiv.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                handleCellFlag(r, c);
            });
            rowDiv.appendChild(cellDiv);
        }
        gameDiv.appendChild(rowDiv);
    }
}

// SVG for bomb icon
function bombSVG() {
    return `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="11" cy="13" r="7" fill="#222" stroke="#fff" stroke-width="2"/>
      <circle cx="11" cy="13" r="4" fill="#444"/>
      <rect x="10" y="2" width="2" height="6" rx="1" fill="#fff"/>
      <rect x="14.5" y="4.5" width="2" height="6" rx="1" transform="rotate(45 14.5 4.5)" fill="#fff"/>
      <rect x="5.5" y="4.5" width="2" height="6" rx="1" transform="rotate(-45 5.5 4.5)" fill="#fff"/>
      <circle cx="11" cy="13" r="2" fill="#f44336"/>
    </svg>`;
}

function handleCellClick(r, c) {
    if (gameOver || revealed[r][c] || flagged[r][c]) return;
    revealed[r][c] = true;
    if (board[r][c] === 'M') {
        gameOver = true;
        win = false;
        revealAllMines();
        playExplosion();
        showModal('💥 Game Over!');
    } else if (board[r][c] === 0) {
        revealEmpty(r, c);
    }
    checkWin();
    renderBoard();
}

function playExplosion() {
    const audio = document.getElementById('explosion-audio');
    if (audio) {
        audio.currentTime = 0;
        audio.play();
    }
}

function handleCellFlag(r, c) {
    if (gameOver || revealed[r][c]) return;
    flagged[r][c] = !flagged[r][c];
    renderBoard();
}

function revealEmpty(r, c) {
    for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
            let nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !revealed[nr][nc] && board[nr][nc] !== 'M') {
                revealed[nr][nc] = true;
                if (board[nr][nc] === 0) {
                    revealEmpty(nr, nc);
                }
            }
        }
    }
}

function revealAllMines() {
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (board[r][c] === 'M') {
                revealed[r][c] = true;
            }
        }
    }
}

function checkWin() {
    let cellsLeft = 0;
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (!revealed[r][c] && board[r][c] !== 'M') {
                cellsLeft++;
            }
        }
    }
    if (cellsLeft === 0 && !gameOver) {
        gameOver = true;
        win = true;
        endTime = Date.now();
        setTimeout(() => showWinPrompt(), 100);
    }
}

function showWinPrompt() {
    // Ask if user wants to be on leaderboard
    const modal = document.getElementById('modal');
    const msg = document.getElementById('modal-message');
    msg.innerHTML = `🎉 You Win!<br><br>Would you like to add your name to the leaderboard?`;
    // Add input and buttons
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Enter your name';
    input.maxLength = 16;
    input.style.margin = '16px 0 8px 0';
    input.style.fontSize = '1.2rem';
    input.style.padding = '6px 12px';
    input.style.borderRadius = '6px';
    input.style.border = '1px solid #888';
    input.style.width = '80%';
    input.style.display = 'block';
    msg.appendChild(input);

    const addBtn = document.createElement('button');
    addBtn.textContent = 'Add to Leaderboard';
    addBtn.style.margin = '8px 8px 0 0';
    addBtn.style.fontSize = '1.1rem';
    addBtn.style.padding = '8px 18px';
    addBtn.style.borderRadius = '6px';
    addBtn.style.background = '#ffd700';
    addBtn.style.color = '#222';
    addBtn.style.border = 'none';
    addBtn.style.cursor = 'pointer';
    addBtn.onclick = () => {
        const name = input.value.trim() || 'Anonymous';
        saveLeaderboardEntry(name, (endTime - startTime) / 1000);
        hideModal();
        renderLeaderboard();
    };

    const skipBtn = document.createElement('button');
    skipBtn.textContent = 'Skip';
    skipBtn.style.margin = '8px 0 0 0';
    skipBtn.style.fontSize = '1.1rem';
    skipBtn.style.padding = '8px 18px';
    skipBtn.style.borderRadius = '6px';
    skipBtn.style.background = '#b0b6c1';
    skipBtn.style.color = '#222';
    skipBtn.style.border = 'none';
    skipBtn.style.cursor = 'pointer';
    skipBtn.onclick = () => {
        hideModal();
    };

    msg.appendChild(addBtn);
    msg.appendChild(skipBtn);
    modal.classList.remove('hidden');
}

function saveLeaderboardEntry(name, time) {
    let leaderboard = JSON.parse(localStorage.getItem('minesweeper_leaderboard') || '[]');
    leaderboard.push({ name, time });
    leaderboard.sort((a, b) => a.time - b.time);
    leaderboard = leaderboard.slice(0, 10); // Keep top 10
    localStorage.setItem('minesweeper_leaderboard', JSON.stringify(leaderboard));
}

function renderLeaderboard() {
    const leaderboard = JSON.parse(localStorage.getItem('minesweeper_leaderboard') || '[]');
    const list = document.getElementById('leaderboard');
    if (!list) return;
    list.innerHTML = '';
    leaderboard.forEach((entry, i) => {
        const li = document.createElement('li');
        li.innerHTML = `<span>${i + 1}. ${entry.name}</span><span>${entry.time.toFixed(2)}s</span>`;
        list.appendChild(li);
    });
}

function showModal(message) {
    const modal = document.getElementById('modal');
    const msg = document.getElementById('modal-message');
    msg.textContent = message;
    modal.classList.remove('hidden');
}

function hideModal() {
    document.getElementById('modal').classList.add('hidden');
}

function bombSVGButton() {
    return `<svg width="32" height="32" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="11" cy="13" r="7" fill="#222" stroke="#fff" stroke-width="2"/>
      <circle cx="11" cy="13" r="4" fill="#444"/>
      <rect x="10" y="2" width="2" height="6" rx="1" fill="#fff"/>
      <rect x="14.5" y="4.5" width="2" height="6" rx="1" transform="rotate(45 14.5 4.5)" fill="#fff"/>
      <rect x="5.5" y="4.5" width="2" height="6" rx="1" transform="rotate(-45 5.5 4.5)" fill="#fff"/>
      <circle cx="11" cy="13" r="2" fill="#f44336"/>
    </svg>`;
}

function updateRestartButton() {
    const restartBtn = document.getElementById('restart');
    if (restartBtn) {
        const bomb = bombSVGButton();
        restartBtn.innerHTML = `<span class="bomb-icon">${bomb}</span> <span class="try-text">Try</span> <span class="again-text">Again</span> <span class="bomb-icon">${bomb}</span>`;
    }
}

document.getElementById('restart').addEventListener('click', () => {
    hideModal();
    initGame();
    updateRestartButton();
});
document.getElementById('modal-close').addEventListener('click', hideModal);
window.onload = () => {
    // Add SVG bomb to title
    document.getElementById('title-bomb').innerHTML = bombSVG();
    hideModal();
    initGame();
    updateRestartButton();
};
