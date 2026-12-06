import { Chess } from 'chess.js';

export const formatScore = (score: number | string | undefined): string => {
    if (score === undefined) return '0.00';
    if (typeof score === 'string') return score;
    return score > 0 ? `+${score.toFixed(2)}` : score.toFixed(2);
  };

export default formatScore;

/**
 * 根據棋局歷史與當前檢視的步數索引計算對應的 FEN
 * @param history 完整棋局歷史 (例如 ['e4', 'e5', 'Nf3'])
 * @param currentMoveIndex 當前步數索引 (-1 = 初始盤面, 0 = 第一步後, ...)
 */
export function getFenAtMoveIndex(history: string[], currentMoveIndex: number): string {
  // currentMoveIndex = -1 表示初始盤面（還未走任何棋）
  if (currentMoveIndex === -1) {
    return new Chess().fen();
  }

  const tempGame = new Chess();
  for (let i = 0; i <= currentMoveIndex && i < history.length; i++) {
    tempGame.move(history[i]);
  }
  return tempGame.fen();
}

