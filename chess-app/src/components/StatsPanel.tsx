import type { MoveStat } from '../types/chess';

interface StatsPanelProps {
  moveStats: Record<string, MoveStat>; // 代表「以走法字串為 key，對應到 MoveStat 物件的紀錄」
}

function StatsPanel({ moveStats }: StatsPanelProps) {
    return(
        <div style={{ marginBottom: '20px', padding: '10px', border: '1px solid #ccc', backgroundColor: '#f0f8ff' }}>
            <h4 style={{ margin: '0 0 10px 0' }}>資料庫
            </h4>
            {Object.keys(moveStats).length === 0 ? (
                <div style={{ fontSize: '14px', color: '#666' }}>無此局面歷史資料</div>
            ) : (
                <table style={{ width: '100%', fontSize: '14px', textAlign: 'left' }}>
                    <thead>
                        <tr>
                            <th>走法</th>
                            <th>對局數</th>
                            <th>勝率</th>
                        </tr>
                    </thead>
                    <tbody>
                        {/* 將走法依照對局數由多到少排序顯示 */}
                        {Object.entries(moveStats)
                            .sort((a, b) => b[1].total - a[1].total)
                            .map(([move, stats]) => (
                            <tr key={move}>
                                <td><strong>{move}</strong></td>
                                <td>{stats.total}</td>
                                <td>{(stats.winRate * 100).toFixed(1)}%</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default StatsPanel;
