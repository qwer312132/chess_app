import { Chess } from 'chess.js';
import { getFenAtMoveIndex } from '../src/utils/chessHelper.ts';

export function runChessHelperTests() {
  console.log('Running [chessHelper.test.js]...');
  const game = new Chess();
  game.move('e4');
  game.move('e5');
  game.move('Nf3');
  const history = game.history();
  const fenAtMinusOne = getFenAtMoveIndex(history, -1);
  const initialFen = new Chess().fen();
  if (fenAtMinusOne !== initialFen) {
    throw new Error('currentMoveIndex === -1 did NOT return the initial board position!');
  }
  console.log('✅ [chessHelper.test.js] All tests passed.');
}
