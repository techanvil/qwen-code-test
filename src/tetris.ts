import {
  BOARD_WIDTH,
  BOARD_HEIGHT,
  SHAPES,
  COLORS,
  Piece,
  Board,
  GameState,
  Shape,
} from './constants';

function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    Array.from({ length: BOARD_WIDTH }, () => 0)
  );
}

function createPiece(type: number): Piece {
  const shape = SHAPES[type - 1];
  const color = COLORS[type]!;
  return {
    shape,
    color,
    x: Math.floor((BOARD_WIDTH - shape[0].length) / 2),
    y: 0,
    type,
  };
}

function rotateMatrix(matrix: Shape): Shape {
  const rows = matrix.length;
  const cols = matrix[0].length;
  return Array.from({ length: cols }, (_, col) =>
    Array.from({ length: rows }, (_, row) => matrix[rows - 1 - row][col])
  );
}

function canMove(board: Board, piece: Piece, dx: number, dy: number): boolean {
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x] !== 0) {
        const newX = piece.x + x + dx;
        const newY = piece.y + y + dy;

        if (
          newX < 0 ||
          newX >= BOARD_WIDTH ||
          newY >= BOARD_HEIGHT ||
          (newY >= 0 && board[newY][newX] !== 0)
        ) {
          return false;
        }
      }
    }
  }
  return true;
}

function canRotate(board: Board, piece: Piece): boolean {
  const rotatedShape = rotateMatrix(piece.shape);
  for (let y = 0; y < rotatedShape.length; y++) {
    for (let x = 0; x < rotatedShape[y].length; x++) {
      if (rotatedShape[y][x] !== 0) {
        const newX = piece.x + x;
        const newY = piece.y + y;

        if (
          newX < 0 ||
          newX >= BOARD_WIDTH ||
          newY >= BOARD_HEIGHT ||
          (newY >= 0 && board[newY][newX] !== 0)
        ) {
          return false;
        }
      }
    }
  }
  return true;
}

function mergePiece(board: Board, piece: Piece): Board {
  const newBoard = board.map((row) => [...row]);
  for (let y = 0; y < piece.shape.length; y++) {
    for (let x = 0; x < piece.shape[y].length; x++) {
      if (piece.shape[y][x] !== 0) {
        const boardY = piece.y + y;
        const boardX = piece.x + x;
        if (boardY >= 0 && boardY < BOARD_HEIGHT && boardX >= 0 && boardX < BOARD_WIDTH) {
          newBoard[boardY][boardX] = piece.type;
        }
      }
    }
  }
  return newBoard;
}

function clearLines(board: Board): { board: Board; linesCleared: number; score: number } {
  let linesCleared = 0;
  let newBoard = [...board];

  for (let y = BOARD_HEIGHT - 1; y >= 0; y--) {
    if (newBoard[y].every((cell) => cell !== 0)) {
      newBoard.splice(y, 1);
      newBoard.unshift(Array.from({ length: BOARD_WIDTH }, () => 0));
      linesCleared++;
      y++;
    }
  }

  // Scoring: 100, 300, 500, 800 based on lines cleared
  const scores = [0, 100, 300, 500, 800];
  const score = linesCleared > 0 ? scores[linesCleared] : 0;

  return { board: newBoard, linesCleared, score };
}

function checkGameOver(board: Board): boolean {
  for (let x = 0; x < BOARD_WIDTH; x++) {
    if (board[0][x] !== null) {
      return true;
    }
  }
  return false;
}

function getPieceTypeFromShape(shape: Shape): number {
  return SHAPES.indexOf(shape) + 1;
}

export {
  createEmptyBoard,
  createPiece,
  rotateMatrix,
  canMove,
  canRotate,
  mergePiece,
  clearLines,
  checkGameOver,
  getPieceTypeFromShape,
};

export function initGameState(): GameState {
  return {
    board: createEmptyBoard(),
    score: 0,
    lines: 0,
    level: 1,
    gameOver: false,
    paused: false,
    piece: createPiece(Math.floor(Math.random() * 7) + 1),
    nextPiece: createPiece(Math.floor(Math.random() * 7) + 1),
    highScore: 0,
  };
}

export function updateGameState(state: GameState): GameState {
  if (state.gameOver || state.paused || !state.piece) {
    return state;
  }

  if (canMove(state.board, state.piece, 0, 1)) {
    return {
      ...state,
      piece: {
        ...state.piece,
        y: state.piece.y + 1,
      },
    };
  }

  // Piece landed
  const newBoard = mergePiece(state.board, state.piece);
  const { board: clearedBoard, linesCleared, score: lineScore } = clearLines(newBoard);

  const newLines = state.lines + linesCleared;
  const newLevel = Math.floor(newLines / 10) + 1;

  const newScore = state.score + lineScore + (linesCleared > 0 ? linesCleared * 10 * newLevel : 0);

  const nextPiece = createPiece(Math.floor(Math.random() * 7) + 1);
  const newPiece = nextPiece;

  // Check if game over after spawning new piece
  const gameOver = checkGameOver(clearedBoard);

  return {
    board: clearedBoard,
    score: newScore,
    lines: newLines,
    level: newLevel,
    gameOver,
    paused: false,
    piece: gameOver ? null : newPiece,
    nextPiece: createPiece(Math.floor(Math.random() * 7) + 1),
    highScore: Math.max(state.highScore, newScore),
  };
}

export function hardDrop(state: GameState): GameState {
  if (state.gameOver || !state.piece) {
    return state;
  }

  let currentY = state.piece.y;
  while (canMove(state.board, state.piece, 0, currentY - state.piece.y + 1)) {
    currentY++;
  }

  const droppedPiece = { ...state.piece, y: currentY };
  const newBoard = mergePiece(state.board, droppedPiece);
  const { board: clearedBoard, linesCleared, score: lineScore } = clearLines(newBoard);

  const newLines = state.lines + linesCleared;
  const newLevel = Math.floor(newLines / 10) + 1;

  const newScore = state.score + lineScore + (linesCleared > 0 ? linesCleared * 10 * newLevel : 0) + (currentY - state.piece.y);

  const nextPiece = createPiece(Math.floor(Math.random() * 7) + 1);

  const gameOver = checkGameOver(clearedBoard);

  return {
    board: clearedBoard,
    score: newScore,
    lines: newLines,
    level: newLevel,
    gameOver,
    paused: false,
    piece: gameOver ? null : nextPiece,
    nextPiece: createPiece(Math.floor(Math.random() * 7) + 1),
    highScore: Math.max(state.highScore, newScore),
  };
}

export function movePiece(state: GameState, dx: number, dy: number): GameState {
  if (state.gameOver || state.paused || !state.piece) {
    return state;
  }

  if (canMove(state.board, state.piece, dx, dy)) {
    return {
      ...state,
      piece: {
        ...state.piece,
        x: state.piece.x + dx,
        y: state.piece.y + dy,
      },
    };
  }

  // If moving down and can't, piece lands
  if (dy > 0) {
    return updateGameState(state);
  }

  return state;
}

export function rotatePiece(state: GameState): GameState {
  if (state.gameOver || state.paused || !state.piece) {
    return state;
  }

  if (canRotate(state.board, state.piece)) {
    return {
      ...state,
      piece: {
        ...state.piece,
        shape: rotateMatrix(state.piece.shape),
      },
    };
  }

  return state;
}

export function restartGame(): GameState {
  return initGameState();
}
