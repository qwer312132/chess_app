import type { Orientation } from '../types/chess';

// 1. 定義規格書：規定父層使用 <EvalBar /> 時要傳入這兩個資料
interface EvalBarProps {
  score?: number | string;  // 加上「?」代表選填（還沒算出分數時可能是 undefined）
  orientation: Orientation; // 直接複用剛剛在 chess.ts 寫好的型別
}

// 2. 原本在 App.tsx 的計算函式，因為只有評分條會用到，直接搬進來
const getWhiteBarPercent = (score: number | string | undefined): number => {
  if (score === undefined) return 50;
  if (typeof score === 'string') {
    return score.startsWith('M-') ? 0 : 100;
  }
  const clamped = Math.max(-10, Math.min(10, score));
  return 50 + (clamped / 10) * 45;
};

const formatScore = (score: number | string | undefined): string => {
  if (score === undefined) return '0.00';
  if (typeof score === 'string') return score;
  return score > 0 ? `+${score.toFixed(2)}` : score.toFixed(2);
};

// 3. 在小括號裡用解構語法 { score, orientation } 接收 Props
function EvalBar({ score, orientation }: EvalBarProps) {
  const whitePercent = getWhiteBarPercent(score);

  return (
    <div
      style={{
        width: '28px',
        height: '500px',
        backgroundColor: '#333',
        border: '1px solid #999',
        display: 'flex',
        flexDirection: orientation === 'white' ? 'column-reverse' : 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: `${whitePercent}%`,
          backgroundColor: '#f0f0f0',
          transition: 'height 0.3s ease',
        }}
      />
      <span
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: '10px',
          fontWeight: 'bold',
          color: '#ff6b00',
          backgroundColor: 'rgba(255,255,255,0.85)',
          padding: '1px 2px',
          borderRadius: '2px',
        }}
      >
        {formatScore(score)}
      </span>
    </div>
  );
}

export default EvalBar;