import type { EngineLine } from '../types/chess';

interface EnginePanelProps {
  isAnalyzing: boolean;
  showEngine: boolean;
  engineLines: EngineLine[]; // 代表「裝著多個 EngineLine 物件的陣列」
}
const formatScore = (score: number | string | undefined): string => {
    if (score === undefined) return '0.00';
    if (typeof score === 'string') return score;
    return score > 0 ? `+${score.toFixed(2)}` : score.toFixed(2);
  };

function EnginePanel({ isAnalyzing, showEngine, engineLines }: EnginePanelProps) {

    return(
        <div style={{ marginBottom: '15px', padding: '10px', border: '1px solid #1e90ff', backgroundColor: '#f5faff' }}>
          <h4 style={{ margin: '0 0 8px 0', display: 'flex', justifyContent: 'space-between' }}>
            <span>Stockfish 分析 (深度 15)</span>
            {isAnalyzing && <span style={{ fontSize: '12px', color: '#888' }}>計算中...</span>}
          </h4>
          {!showEngine ? (
            <div style={{ fontSize: '13px', color: '#666' }}>引擎已關閉</div>
          ) : engineLines.length === 0 ? (
            <div style={{ fontSize: '13px', color: '#666' }}>等待分析結果...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px' }}>
              {engineLines.map((line, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '4px 6px',
                    backgroundColor: idx === 0 ? '#e0f0ff' : 'transparent',
                    borderRadius: '4px',
                  }}
                >
                  <span>
                    <strong>#{idx + 1}</strong> {line.move_san ?? '-'}
                  </span>
                  <span style={{ fontFamily: 'monospace', fontWeight: 'bold' }}>
                    {formatScore(line.score)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
    );
}

export default EnginePanel;