class UIController {
    constructor(engine, stateManager) {
        this.engine = engine;
        this.state = stateManager;
        this.gridElement = document.getElementById('grid');
        this.turnTimerEl = document.getElementById('turn-timer');
        this.gameTimerEl = document.getElementById('game-timer');
        this.scoreP1El = document.getElementById('score-p1');
        this.scoreP2El = document.getElementById('score-p2');
        this.turnIndicatorEl = document.getElementById('turn-indicator');
        this.historyList = document.getElementById('history-list');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resumeBtn = document.getElementById('resume-btn');
        this.restartBtn = document.getElementById('restart-btn');
        this.messageBox = null;
        this.setupSound();
    }

    setupSound() {
        this.audioCtx = null;
        try {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('No audio context');
        }
    }

    playBeep(freq = 440, duration = 0.1) {
        if (!this.audioCtx) return;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.value = 0.3;
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        osc.start();
        osc.stop(this.audioCtx.currentTime + duration);
    }

    renderGrid() {
        this.gridElement.innerHTML = '';
        this.gridElement.style.gridTemplateColumns = `repeat(${this.engine.cols}, 1fr)`;
        for (let r = 0; r < this.engine.rows; r++) {
            for (let c = 0; c < this.engine.cols; c++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = r;
                cell.dataset.col = c;
                const cellState = this.engine.getCellState(r, c);
                if (cellState.owner === 1) {
                    cell.classList.add('player1');
                    cell.textContent = cellState.count;
                } else if (cellState.owner === 2) {
                    cell.classList.add('player2');
                    cell.textContent = cellState.count;
                }
                const cap = this.engine.getCapacity(r, c);
                cell.title = `Cap: ${cap}`;
                this.gridElement.appendChild(cell);
            }
        }
    }

    updateTurnTimer(seconds) {
        this.turnTimerEl.textContent = seconds;
    }

    updateGameTimer(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        this.gameTimerEl.textContent = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }

    updateScore(scores) {
        this.scoreP1El.textContent = scores[1] || 0;
        this.scoreP2El.textContent = scores[2] || 0;
    }

    setTurnIndicator(player) {
        this.turnIndicatorEl.textContent = `Player ${player}'s turn`;
        this.turnIndicatorEl.className = `turn-indicator player${player}-turn`;
    }

    addHistoryItem(text) {
        const li = document.createElement('li');
        li.textContent = text;
        this.historyList.appendChild(li);
        this.historyList.scrollTop = this.historyList.scrollHeight;
    }

    clearHistory() {
        this.historyList.innerHTML = '';
    }

    setPauseResumeButtons(isPaused) {
        this.pauseBtn.disabled = isPaused;
        this.resumeBtn.disabled = !isPaused;
    }

    showMessage(msg) {
        if (this.messageBox) this.messageBox.remove();
        const div = document.createElement('div');
        div.className = 'message-popup';
        div.textContent = msg;
        document.body.appendChild(div);
        this.messageBox = div;
        setTimeout(() => {
            if (this.messageBox === div) {
                div.remove();
                this.messageBox = null;
            }
        }, 2000);
    }

    showGameOver(winner) {
        const overlay = document.createElement('div');
        overlay.id = 'game-over-overlay';
        overlay.innerHTML = `
            <div class="game-over-content">
                <h2>Game Over</h2>
                <p>${winner ? `Player ${winner} wins!` : "It's a draw!"}</p>
                <button id="new-game-btn">New Game</button>
            </div>
        `;
        document.body.appendChild(overlay);
        document.getElementById('new-game-btn').addEventListener('click', () => {
            overlay.remove();
            this.state.startNewGame();
        });
    }

    hideGameOver() {
        const overlay = document.getElementById('game-over-overlay');
        if (overlay) overlay.remove();
    }

    animateExplosions(explodedCells) {
        explodedCells.forEach(({ row, col }, index) => {
            setTimeout(() => {
                const cellEl = document.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
                if (cellEl) {
                    cellEl.classList.add('exploding');
                    this.playBeep(600 + Math.random() * 200, 0.15);
                    setTimeout(() => cellEl.classList.remove('exploding'), 300);
                }
            }, index * 100);
        });
    }
}
