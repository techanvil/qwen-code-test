export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export const BLOCK_SIZE = 30;
export const NEXT_BLOCK_SIZE = 20;

export const COLORS = [
  '#000000', // Empty/0
  '#FF0D72', // T - Purple/Magenta
  '#0DC2FF', // I - Cyan
  '#0DFF72', // S - Green
  '#F538FF', // Z - Pinkish
  '#FF8E0D', // L - Orange
  '#FFE138', // O - Yellow
  '#3877FF', // J - Blue
] as const;

export type Color = typeof COLORS[number];

export const SHAPE_T = [
  [0, 1, 0],
  [1, 1, 1],
  [0, 0, 0],
];

export const SHAPE_I = [
  [0, 1, 0, 0],
  [0, 1, 0, 0],
  [0, 1, 0, 0],
  [0, 1, 0, 0],
];

export const SHAPE_S = [
  [0, 1, 1],
  [1, 1, 0],
  [0, 0, 0],
];

export const SHAPE_Z = [
  [1, 1, 0],
  [0, 1, 1],
  [0, 0, 0],
];

export const SHAPE_L = [
  [0, 0, 1],
  [1, 1, 1],
  [0, 0, 0],
];

export const SHAPE_O = [
  [1, 1],
  [1, 1],
];

export const SHAPE_J = [
  [1, 0, 0],
  [1, 1, 1],
  [0, 0, 0],
];

export const SHAPES = [SHAPE_T, SHAPE_I, SHAPE_S, SHAPE_Z, SHAPE_L, SHAPE_O, SHAPE_J] as const;

export type Shape = typeof SHAPES[number];

export type PieceType = number; // Index into SHAPES (1-7)

export interface Piece {
  shape: Shape;
  color: Color;
  x: number;
  y: number;
  type: PieceType;
}

export type Board = (number | 0)[][];

export interface GameState {
  board: Board;
  score: number;
  lines: number;
  level: number;
  gameOver: boolean;
  paused: boolean;
  piece: Piece | null;
  nextPiece: Piece | null;
  highScore: number;
}
