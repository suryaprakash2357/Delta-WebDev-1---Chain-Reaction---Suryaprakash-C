class GameEngine {
    constructor(rows = 6, cols = 12) {
        this.rows = rows;
        this.cols = cols;
        this.grid = [];
        this.moveHistory = [];
        this.scores = { 1: 0, 2: 0 };
        this.gameOver = false;
        this.winner = null;

        this.initGrid();
    }

    initGrid() {
        this.grid = Array.from({ length: this.rows }, () =>
            Array.from({ length: this.cols }, () => ({ owner: null, count: 0 }))
        );
        this.moveHistory = [];
        this.scores = { 1: 0, 2: 0 };
        this.gameOver = false;
        this.winner = null;
    }

    getCapacity(row, col) {
        let neighbours = 0;
        if (row > 0) neighbours++;
        if (row < this.rows - 1) neighbours++;
        if (col > 0) neighbours++;
        if (col < this.cols - 1) neighbours++;
        return neighbours;
    }

    isCellEmpty(row, col) {
        return this.grid[row][col].owner === null;
    }

    place(player, row, col) {
        if (this.gameOver) return { success: false, reason: 'Game over' };

        const cell = this.grid[row][col];
    }

    placePiece(player, row, col, isFirstMove = false) {
        if (this.gameOver) return { success: false, reason: 'Game over' };
        const cell = this.grid[row][col];

        if (isFirstMove) {
            if (cell.owner !== null) return { success: false, reason: 'Cell not empty' };
            const cap = this.getCapacity(row, col);
            cell.owner = player;
            cell.count = cap - 1;
        }
        else {
            if (cell.owner !== player) return { success: false, reason: 'Not your cell' };
            cell.count += 1;
        }

        const result = this.processExplosions(player);
        result.success = true;
        return result;
    }

    processExplosions(initialPlayer) {
        let explosionQueue = [];
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.grid[r][c].count >= this.getCapacity(r, c) && this.grid[r][c].count > 0) {
                    explosionQueue.push({ row: r, col: c });
                }
            }
        }

        const explodedCells = [];
        let captures = 0;
        let chainLength = 0;

        while (explosionQueue.length > 0) {
            const { row, col } = explosionQueue.shift();
            const cell = this.grid[row][col];
            if (cell.count < this.getCapacity(row, col) || cell.count === 0) continue;

            const capacity = this.getCapacity(row, col);
            const owner = cell.owner;
            cell.count = 0;
            cell.owner = null;
            explodedCells.push({ row, col });
            chainLength++;

            const neighbours = this.getNeighbours(row, col);
            for (let [nr, nc] of neighbours) {
                const neighbourCell = this.grid[nr][nc];
                if (neighbourCell.owner !== owner) {
                    if (neighbourCell.owner !== null) {
                        captures++;
                    }
                    neighbourCell.owner = owner;
                }
                neighbourCell.count += 1;

                if (neighbourCell.count >= this.getCapacity(nr, nc) && neighbourCell.count > 0) {
                    if (!explosionQueue.some(e => e.row === nr && e.col === nc)) {
                        explosionQueue.push({ row: nr, col: nc });
                    }
                }
            }
        }

        this.scores[initialPlayer] += captures * 10 + chainLength * 5;

        this.checkWinCondition();

        return {
            explodedCells,
            captures,
            chainLength,
            gameOver: this.gameOver,
            winner: this.winner
        };
    }

    getNeighbours(row, col) {
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        const neighbours = [];
        for (let [dr, dc] of dirs) {
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                neighbours.push([nr, nc]);
            }
        }
        return neighbours;
    }

    checkWinCondition() {
        const owners = new Set();
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.grid[r][c].owner !== null) {
                    owners.add(this.grid[r][c].owner);
                }
            }
        }
        if (owners.size === 1) {
            this.gameOver = true;
            this.winner = owners.values().next().value;
        }
    }

    hasPlayerPieces(player) {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.grid[r][c].owner === player) return true;
            }
        }
        return false;
    }

    getCellState(row, col) {
        return { ...this.grid[row][col] };
    }
}
