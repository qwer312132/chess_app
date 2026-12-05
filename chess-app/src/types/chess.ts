import type { Square } from 'chess.js';

// 1. 棋盤箭頭：[起點, 終點, 顏色]
export type Arrow = [Square, Square, string];

// 2. 棋盤視角：只能是 'white' 或 'black'
export type Orientation = 'white' | 'black';

// 3. Stockfish 引擎回傳的單條分析結構
export interface EngineLine {
  score: number | string;
  move_san: string | null;
  from: string | null;
  to: string | null;
}

// 4. 單一步走法的歷史勝率統計
export interface MoveStat {
  wins: number;
  total: number;
  winRate: number;
}