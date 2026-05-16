class StateManager {
    constructor(engine, ui) {
        this.engine = engine;
        this.ui = ui;
        this.currentPlayer = 1;
        this.firstMoveDone = { 1: false, 2: false };
        this.turnTimerSeconds = 30;
        this.gameTimerSeconds = 600;
        this.turnTimerId = null;
        this.gameTimerId = null;
        this.paused = false;
        this.gameActive = false;

        this.turnTimeLeft = this.turnTimerSeconds;
        this.gameTimeLeft = this.gameTimerSeconds;
    }

    startNewGame() {
        this.engine.initGrid();
        this.currentPlayer = 1;
        this.firstMoveDone = { 1: false, 2: false };
        this.turnTimeLeft = this.turnTimerSeconds;
        this.gameTimeLeft = this.gameTimerSeconds;
        this.paused = false;
        this.gameActive = true;

        this.stopAllTimers();
        this.ui.renderGrid();
        this.ui.updateScore(this.engine.scores);
        this.ui.setTurnIndicator(this.currentPlayer);
        this.ui.updateTurnTimer(this.turnTimeLeft);
        this.ui.updateGameTimer(this.gameTimeLeft);
        this.ui.clearHistory();
        this.ui.setPauseResumeButtons(false);
        this.ui.hideGameOver();

        this.startTurnTimer();
        this.startGameTimer();
    }

    startTurnTimer() {
        this.stopTurnTimer();
        if (this.paused) return;
        this.turnTimerId = setInterval(() => {
            if (this.paused) return;
            this.turnTimeLeft--;
            this.ui.updateTurnTimer(this.turnTimeLeft);
            if (this.turnTimeLeft <= 0) {
                this.handleTurnTimeout();
            }
        }, 1000);
    }

    stopTurnTimer() {
        if (this.turnTimerId) {
            clearInterval(this.turnTimerId);
            this.turnTimerId = null;
        }
    }

    startGameTimer() {
        this.stopGameTimer();
        if (this.paused) return;
        this.gameTimerId = setInterval(() => {
            if (this.paused) return;
            this.gameTimeLeft--;
            this.ui.updateGameTimer(this.gameTimeLeft);
            if (this.gameTimeLeft <= 0) {
                this.handleGameTimeout();
            }
        }, 1000);
    }

    stopGameTimer() {
        if (this.gameTimerId) {
            clearInterval(this.gameTimerId);
            this.gameTimerId = null;
        }
    }

    stopAllTimers() {
        this.stopTurnTimer();
        this.stopGameTimer();
    }

    pauseGame() {
        if (!this.gameActive || this.engine.gameOver) return;
        this.paused = true;
        this.stopTurnTimer();
        this.stopGameTimer();
        this.ui.setPauseResumeButtons(true);
    }

    resumeGame() {
        if (!this.paused || this.engine.gameOver) return;
        this.paused = false;
        this.startTurnTimer();
        this.startGameTimer();
        this.ui.setPauseResumeButtons(false);
    }

handleCellClick(row, col) {
    if (!this.gameActive || this.paused || this.engine.gameOver) return false;

    const isFirst = !this.firstMoveDone[this.currentPlayer];
    let result;

    try {
        if (isFirst) {
            result = this.engine.placePiece(this.currentPlayer, row, col, true);
        } else {
            result = this.engine.placePiece(this.currentPlayer, row, col, false);
        }
    } catch (e) {
        console.warn(e.message);
        return false;
    }

    if (!result.success) {
        this.ui.showMessage(result.reason || 'Invalid move');
        return false;
    }

    if (isFirst) {
        this.firstMoveDone[this.currentPlayer] = true;
    }

    if (this.engine.gameOver && (!this.firstMoveDone[1] || !this.firstMoveDone[2])) {
        this.engine.gameOver = false;
        this.engine.winner = null;
    }

    const moveDesc = `P${this.currentPlayer} ${isFirst ? 'first' : 'add'} at (${row},${col})`;
    this.engine.moveHistory.push(moveDesc);
    this.ui.addHistoryItem(moveDesc);

    this.ui.renderGrid();
    this.ui.animateExplosions(result.explodedCells);
    this.ui.updateScore(this.engine.scores);

    if (this.engine.gameOver) {
        this.gameActive = false;
        this.stopAllTimers();
        this.ui.showGameOver(this.engine.winner);
        return true;
    }

    this.switchTurn();
    return true;
    }
    
    switchTurn() {
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
        this.turnTimeLeft = this.turnTimerSeconds;
        this.ui.updateTurnTimer(this.turnTimeLeft);
        this.ui.setTurnIndicator(this.currentPlayer);
        this.stopTurnTimer();
        this.startTurnTimer();
    }

    handleTurnTimeout() {
        this.stopTurnTimer();
        this.ui.showMessage(`Player ${this.currentPlayer} ran out of time! Turn skipped.`);
        if (!this.firstMoveDone[this.currentPlayer]) {
            this.firstMoveDone[this.currentPlayer] = true;
        }
        this.switchTurn();
    }

    handleGameTimeout() {
        this.stopAllTimers();
        this.gameActive = false;
        let count1 = 0, count2 = 0;
        for (let r = 0; r < this.engine.rows; r++) {
            for (let c = 0; c < this.engine.cols; c++) {
                const cell = this.engine.grid[r][c];
                if (cell.owner === 1) count1++;
                else if (cell.owner === 2) count2++;
            }
        }
        const winner = count1 > count2 ? 1 : (count2 > count1 ? 2 : null);
        this.engine.gameOver = true;
        this.engine.winner = winner;
        this.ui.showGameOver(winner);
    }
}
