import { Chess } from 'chess.js';

export function runGameLogicTests() {
  console.log('Running [gameLogic.test.js]...');
  const game = new Chess();
  if (game.turn() !== 'w') {
    throw new Error('New game should start with white turn');
  }
  console.log('✅ [gameLogic.test.js] All tests passed.');
}
