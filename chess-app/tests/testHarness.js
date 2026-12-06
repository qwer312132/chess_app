import { runChessHelperTests } from './chessHelper.test.js';
import { runGameLogicTests } from './gameLogic.test.js';

console.log('========================================');
console.log(' Running Modular Test Suite Runner...');
console.log('========================================');

try {
  runChessHelperTests();
  runGameLogicTests();
  console.log('========================================');
  console.log(' 🎉 All test modules passed successfully!');
  console.log('========================================');
} catch (error) {
  console.error('========================================');
  console.error(' ❌ TEST SUITE FAILED:', error.message);
  console.error('========================================');
  process.exit(1);
}
