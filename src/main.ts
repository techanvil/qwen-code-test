import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  BLOCK_SIZE,
  NEXT_BLOCK_SIZE,
  COLORS,
  Piece,
  Board,
  GameState,
  Shape,
} from './constants';
import {
  initGameState,
  updateGameState,
  movePiece,
  rotatePiece,
  hardDrop,
  restartGame,
} from './tetris';

const boardEl = document.getElementById('board') as HTMLElement;
const scoreEl = document.getElementById('score') as HTMLElement;
const linesEl = document.getElementById('lines') as HTMLElement;
const levelEl = document.getElementById('level') as HTMLElement;
const highScoreEl = document.getElementById('highScore') as HTMLElement;
const nextPieceEl = document.getElementById('nextPiece') as HTMLElement;

const startOverlay = document.getElementById('startOverlay') as HTMLElement;
const gameOverOverlay = document.getElementById('gameOverOverlay') as HTMLElement;
const pauseOverlay = document.getElementById('pauseOverlay') as HTMLElement;
const finalScoreEl = document.getElementById('finalScore') as HTMLElement;

const startBtn = document.getElementById('startBtn') as HTMLElement;
const restartBtn = document.getElementById('restartBtn') as HTMLElement;
const resumeBtn = document.getElementById('resumeBtn') as HTMLElement;
const quitBtn = document.getElementById('quitBtn') as HTMLElement;

// Game state
let gameState: GameState;
let gameInterval: number | null = null;
let lastTime = 0;
let dropCounter = 0;
let dropInterval = 1000;
let isPaused = false;
let isGameOver = false;
let animationFrameId: number | null = null;

function createCellElement(color: string | null, active = false): HTMLDivElement {
  const cell = document.createElement('div');
  cell.className = 'cell';
  if (color) {
    cell.style.backgroundColor = color;
    cell.style.boxShadow = `0 0 10px ${color}80`;
  }
  if (active) {
    cell.classList.add('active');
  }
  return cell;
}

function renderBoard(): void {
  boardEl.innerHTML = '';
  for (let y = 0; y < BOARD_HEIGHT; y++) {
    for (let x = 0; x < BOARD_WIDTH; x++) {
      const type = gameState.board[y][x];
      const color = type ? COLORS[type] : null;
      const cell = createCellElement(color);
      boardEl.appendChild(cell);
    }
  }
}

function renderPiece(piece: Piece | null, isNext = false): void {
  if (!piece) return;

  const container = isNext ? nextPieceEl : boardEl;

  // For next piece, create a fresh grid
  if (isNext) {
    container.innerHTML = '';
    const shape = piece.shape;
    // Center the piece in a 4x4 grid
    const startX = Math.floor((4 - shape[0].length) / 2);
    const startY = Math.floor((4 - shape.length) / 2);

    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const cell = document.createElement('div');
        cell.className = 'next-cell';
        const inPiece = y >= startY && y < startY + shape.length &&
                        x >= startX && x < startX + shape[0].length &&
                        shape[y - startY][x - startX] !== 0;

        if (inPiece) {
          cell.style.backgroundColor = piece.color;
          cell.style.boxShadow = `0 0 8px ${piece.color}80`;
        } else {
          cell.style.background = 'transparent';
        }
        container.appendChild(cell);
      }
    }
  } else {
    // Render active piece on board
    if (!piece.shape) return;

    const shape = piece.shape;
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x] !== 0) {
          const boardY = piece.y + y;
          const boardX = piece.x + x;
          if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
            const index = boardY * BOARD_WIDTH + boardX;
            const child = boardEl.children[index] as HTMLElement;
            if (child) {
              child.style.backgroundColor = piece.color;
              child.style.boxShadow = `0 0 10px ${piece.color}80`;
              child.classList.add('active');
            }
          }
        }
      }
    }
  }
}

function clearActivePiece(): void {
  if (!gameState.piece) return;

  const shape = gameState.piece.shape;
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x] !== 0) {
        const boardY = gameState.piece.y + y;
        const boardX = gameState.piece.x + x;
        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          const index = boardY * BOARD_WIDTH + boardX;
          const child = boardEl.children[index] as HTMLElement;
          if (child) {
            const type = gameState.board[boardY][boardX];
            const color = type ? COLORS[type] : null;
            child.style.backgroundColor = color || '';
            child.style.boxShadow = '';
            child.classList.remove('active');
          }
        }
      }
    }
  }
}

function updateUI(): void {
  scoreEl.textContent = gameState.score.toString();
  linesEl.textContent = gameState.lines.toString();
  levelEl.textContent = gameState.level.toString();
  highScoreEl.textContent = gameState.highScore.toString();

  // Render board
  renderBoard();
  renderPiece(gameState.piece);
  renderPiece(gameState.nextPiece, true);
}

function gameLoop(timestamp: number): void {
  if (isPaused || isGameOver) return;

  if (!lastTime) lastTime = timestamp;
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;

  dropCounter += deltaTime;

  if (dropCounter > dropInterval) {
    gameState = updateGameState(gameState);
    dropCounter = 0;

    if (gameState.gameOver) {
      handleGameOver();
      return;
    }

    updateUI();
  }

  animationFrameId = requestAnimationFrame(gameLoop);
}

function startGame(): void {
  gameState = restartGame();
  isPaused = false;
  isGameOver = false;
  dropCounter = 0;
  lastTime = 0;
  dropInterval = 1000;

  updateUI();

  startOverlay.classList.add('hidden');
  gameOverOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');

  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(gameLoop);
}

function handleGameOver(): void {
  isGameOver = true;
  cancelAnimationFrame(animationFrameId!);
  finalScoreEl.textContent = gameState.score.toString();
  gameOverOverlay.classList.remove('hidden');
}

function togglePause(): void {
  if (isGameOver) return;

  isPaused = !isPaused;

  if (isPaused) {
    pauseOverlay.classList.remove('hidden');
    cancelAnimationFrame(animationFrameId!);
  } else {
    pauseOverlay.classList.add('hidden');
    lastTime = 0;
    animationFrameId = requestAnimationFrame(gameLoop);
  }
}

function handleInput(e: KeyboardEvent): void {
  if (isGameOver) return;

  // Prevent default scrolling for game keys
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
    e.preventDefault();
  }

  if (e.key.toLowerCase() === 'p') {
    togglePause();
    return;
  }

  if (isPaused) return;

  switch (e.key) {
    case 'ArrowLeft':
      gameState = movePiece(gameState, -1, 0);
      updateUI();
      break;
    case 'ArrowRight':
      gameState = movePiece(gameState, 1, 0);
      updateUI();
      break;
    case 'ArrowUp':
      gameState = rotatePiece(gameState);
      updateUI();
      break;
    case 'ArrowDown':
      gameState = movePiece(gameState, 0, 1);
      dropCounter = 0;
      updateUI();
      break;
    case ' ':
      gameState = hardDrop(gameState);
      dropCounter = 0;
      updateUI();
      break;
  }
}

// Initialize board display on load
function init(): void {
  // Create empty board grid for initial display
  boardEl.innerHTML = '';
  for (let y = 0; y < BOARD_HEIGHT; y++) {
    for (let x = 0; x < BOARD_WIDTH; x++) {
      const cell = createCellElement(null);
      boardEl.appendChild(cell);
    }
  }

  // Setup event listeners
  document.addEventListener('keydown', handleInput);

  startBtn.addEventListener('click', startGame);
  restartBtn.addEventListener('click', startGame);
  resumeBtn.addEventListener('click', togglePause);
  quitBtn.addEventListener('click', () => {
    cancelAnimationFrame(animationFrameId!);
    pauseOverlay.classList.add('hidden');
    startOverlay.classList.remove('hidden');
    isGameOver = false;
    isPaused = false;
  });

  // Start button focus for keyboard accessibility
  startBtn.focus();
}

init();
