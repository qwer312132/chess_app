import type { EngineLine, MoveStat } from '../types/chess';

const API_BASE_URL = 'http://127.0.0.1:8000';

/**
 * 呼叫 Stockfish 引擎 API 取得分析結果
 *
 * @param fen - 當前盤面 FEN 字串
 * @param depth - 搜尋深度，預設 15
 * @param multipv - 回傳多少條最佳走法，預設 3
 * @returns EngineLine[] 引擎推薦走法清單
 */
export async function fetchEngineAnalysis(
  fen: string,
  depth = 15,
  multipv = 3
): Promise<EngineLine[]> {
  const url = `${API_BASE_URL}/api/engine?fen=${encodeURIComponent(fen)}&depth=${depth}&multipv=${multipv}`;

  const res = await fetch(url);
  const data = await res.json();

  if (!data.analysis) {
    return [];
  }

  return data.analysis;
}

/**
 * 呼叫分析 API 取得歷史勝率統計
 *
 * @param fen - 當前盤面 FEN 字串
 * @param playerColor - 玩家視角 'white' 或 'black'
 * @returns Record<string, MoveStat> 各走法的勝率統計
 */
export async function fetchMoveStats(
  fen: string,
  playerColor: 'white' | 'black'
): Promise<Record<string, MoveStat>> {
  const url = `${API_BASE_URL}/api/analysis?fen=${encodeURIComponent(fen)}&player_color=${playerColor}`;

  const res = await fetch(url);
  const data = await res.json();

  if (!data.stats || data.stats.length === 0) {
    return {};
  }

  const moveStats: Record<string, MoveStat> = {};

  data.stats.forEach((statInfo: any) => {
    const move = statInfo[0];
    const result = statInfo[1];
    const count = statInfo[2];

    if (!moveStats[move]) {
      moveStats[move] = { wins: 0, total: 0, winRate: 0 };
    }
    moveStats[move].total += count;

    // 勝率計算：現在我們只抓自己的對局，所以只要贏了就算勝利
    // 如果視角是白方，"1-0" 算贏；如果視角是黑方，"0-1" 算贏
    if (
      (playerColor === 'white' && result === '1-0') ||
      (playerColor === 'black' && result === '0-1')
    ) {
      moveStats[move].wins += count;
    }
  });

  const processedStats: Record<string, MoveStat> = {};
  Object.keys(moveStats).forEach(move => {
    const stats = moveStats[move];
    if (stats.total === 0) return;

    const winRate = stats.wins / stats.total;
    processedStats[move] = {
      wins: stats.wins,
      total: stats.total,
      winRate,
    };
  });

  return processedStats;
}