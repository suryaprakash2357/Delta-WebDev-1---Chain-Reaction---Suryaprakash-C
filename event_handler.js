class EventHandler {
    constructor() {
        this.engine = new GameEngine(6, 12);
        this.ui = new UIController(this.engine);
        this.state = new StateManager(this.engine, this.ui);
        this.ui.state = this.state;
    }

    init() {
        this.ui.gridElement.addEventListener('click', (e) => {
            const cell = e.target.closest('.cell');
            if (!cell) return;
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            this.state.handleCellClick(row, col);
        });

        this.ui.pauseBtn.addEventListener('click', () => this.state.pauseGame());
        this.ui.resumeBtn.addEventListener('click', () => this.state.resumeGame());
        this.ui.restartBtn.addEventListener('click', () => {
            this.state.stopAllTimers();
            this.state.startNewGame();
        });

        this.state.startNewGame();
    }
}
