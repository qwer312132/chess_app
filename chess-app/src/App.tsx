import { useState, useEffect } from 'react';
import { Chess, Square } from 'chess.js';
import { Chessboard } from 'react-chessboard';
import type { Arrow, EngineLine, MoveStat, Orientation } from './types/chess';
import { fetchEngineAnalysis, fetchMoveStats } from './services/chessApi';
import EvalBar from './components/EvalBar';
import EnginePanel from './components/EnginePanel';
import StatsPanel from './components/StatsPanel';
import MoveHistory from './components/MoveHistory';




function App() {
  const [game, setGame] = useState(new Chess());
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [orientation, setOrientation] = useState<Orientation>('white');
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1);
  const [currentStats, setCurrentStats] = useState<Record<string, MoveStat>>({});
  const [engineLines, setEngineLines] = useState<EngineLine[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showEngine, setShowEngine] = useState(true); // 可隨時開關引擎

  // 監聽 currentFen 呼叫本地 Stockfish 引擎
  useEffect(() => {
    const currentFen = game.fen();
    if (!showEngine) {
      setEngineLines([]);
      setIsAnalyzing(false);
      return;
    }

    let cancelled = false;

    setIsAnalyzing(true);

    // 延遲 300ms 再發請求，避免快速連按上/下一步時重複啟動多個引擎
    const timer = setTimeout(async () => {
      try {
        const lines = await fetchEngineAnalysis(currentFen, 15, 3);
        if (!cancelled) {
          setEngineLines(lines);
          setIsAnalyzing(false);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('獲取 Stockfish 分析失敗:', err);
          setIsAnalyzing(false);
        }
      }
    }, 300);

    // 切換到下一個盤面時，取消還沒跑完的舊請求
    return () => {
      clearTimeout(timer);
      cancelled = true;
    };
  }, [game.fen(), showEngine]);
  useEffect(() => {
    const currentFen = game.fen();
    
    let cancelled = false;

    // 呼叫 API 時帶上 player_color 參數
    fetchMoveStats(currentFen, orientation)
      .then(stats => {
        if (cancelled) return;

        if (Object.keys(stats).length === 0) {
            setArrows([]);
            setCurrentStats({});
            return;
        }

        const newArrows: Arrow[] = [];
        let maxCount = 0;
        Object.keys(stats).forEach(move => {
           if (stats[move].total > maxCount) {
               maxCount = stats[move].total;
           }
        });

        Object.keys(stats).forEach(move => {
          const stat = stats[move];
          if (stat.total === 0) return;

          const winRate = stat.winRate;

          let r = 255;
          let g = 255;
          const b = 0; // 藍色通道保持 0，產生紅黃綠漸層

          if (winRate < 0.5) {
              g = Math.round(winRate * 2 * 255);
          } else {
              r = Math.round((1 - winRate) * 2 * 255);
          }

          let alpha = 0.2;
          if (maxCount > 0) {
              alpha = 0.2 + (stat.total / maxCount) * 0.8;
          }

          const color = `rgb(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;

          try {
             const tempGame = new Chess(currentFen);
             const moveDetails = tempGame.move(move);
             if (moveDetails) {
                 newArrows.push([moveDetails.from as Square, moveDetails.to as Square, color]);
             }
          } catch(e) {}
        });

        setArrows(newArrows);
        setCurrentStats(stats);
      })
      .catch(err => console.error('獲取勝率失敗:', err));

    return () => {
      cancelled = true;
    };
  }, [game.fen(), orientation]); // 將 orientation 加入依賴陣列，切換視角時自動重新拉資料

  function onDrop(sourceSquare: string, targetSquare: string): boolean {
    // 防呆：如果現在是在「復盤模式」看以前的步數，不允許下新棋
    console.log("當前步數索引:", currentMoveIndex, "歷史步數長度:", game.history().length);
    if (currentMoveIndex !== game.history().length-1) {
      alert("請先跳到最新步數才能繼續下棋！");
      return false;
    }
    const gameCopy = new Chess();
    game.history().forEach(move => gameCopy.move(move));
    try {
      const move = gameCopy.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q',
      });
      if (move === null) return false;
      setGame(gameCopy);
      setCurrentMoveIndex(gameCopy.history().length - 1);
      return true;
    } catch (error) {
      return false; 
    }
  }
  
  // 切換視角的函數
  const toggleOrientation = () => {
    setOrientation(prev => prev === 'white' ? 'black' : 'white');
  };
  // ----------------------------------------------------
  // 新增：導航控制功能
  // ----------------------------------------------------
  
  // 計算要顯示在棋盤上的 FEN。
  // 如果在復盤模式，就用 chess.js 去重演到那一步的 FEN；否則就顯示最新盤面。
  const displayFen = () => {
      if (currentMoveIndex === game.history().length - 1) {
          return game.fen();
      }
      // 建立一個暫時的棋盤，重演到指定的歷史步數來獲取 FEN
      const tempGame = new Chess();
      const history = game.history();
      for (let i = 0; i <= currentMoveIndex; i++) {
          tempGame.move(history[i]);
      }
      return tempGame.fen();
  };

  // 取出引擎第一推薦走法，畫成藍色箭頭與原本的歷史勝率箭頭合併
  const topLine = engineLines[0];
  const engineArrow: Arrow[] =
    showEngine && topLine?.from && topLine?.to
      ? [[topLine.from as Square, topLine.to as Square, 'rgba(30, 144, 255, 0.85)']]
      : [];

  const combinedArrows: Arrow[] = [...arrows, ...engineArrow];
  return (
    <div style={{ width: '500px', margin: '50px auto', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h2>我的西洋棋資料庫</h2>
      
      {/* 增加一個按鈕來切換視角 */}
      <button 
        onClick={toggleOrientation} 
        style={{ marginBottom: '15px', padding: '8px 16px', cursor: 'pointer' }}
      >
        切換為 {orientation === 'white' ? '黑方' : '白方'} 視角
      </button>
      <button
          onClick={() => setShowEngine(prev => !prev)}
          style={{
            padding: '8px 16px',
            cursor: 'pointer',
            backgroundColor: showEngine ? '#1e90ff' : '#ddd',
            color: showEngine ? '#fff' : '#333',
            border: 'none',
            borderRadius: '4px',
          }}
        >
          Stockfish：{showEngine ? '開啟' : '關閉'}
        </button>
      <EvalBar score={topLine?.score} orientation={orientation} />
      <Chessboard 
        position={displayFen()} 
        onPieceDrop={onDrop}
        customArrows={arrows} // 顯示歷史勝率箭頭 + 引擎推薦箭頭
        boardOrientation={orientation} // 透過這個屬性翻轉棋盤
      />
      
      <div style={{ width: '300px', display: 'flex', flexDirection: 'column' }}>
        <MoveHistory history={game.history()} currentMoveIndex={currentMoveIndex} onSelectMove={setCurrentMoveIndex} />
        
        {/* 新增：當前局面勝率統計面板 */}
        <StatsPanel moveStats={currentStats} />
        
        {/* 新增：Stockfish 引擎分析面板 */}
        <EnginePanel isAnalyzing={isAnalyzing} showEngine={showEngine} engineLines={engineLines} />
      </div>
    </div>
  );
}

export default App;