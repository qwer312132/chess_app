import { useState, useEffect, useMemo } from 'react';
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
  const [showEngine, setShowEngine] = useState(true);

  const viewFen = useMemo(() => {
    const history = game.history();
    const lastIndex = history.length - 1;
    const targetIndex = currentMoveIndex === -1 ? lastIndex : currentMoveIndex;
    if (targetIndex === lastIndex) {
      return game.fen();
    }
    const tempGame = new Chess();
    for (let i = 0; i <= targetIndex; i++) {
      tempGame.move(history[i]);
    }
    return tempGame.fen();
  }, [game, currentMoveIndex]);

  useEffect(() => {
    const currentFen = viewFen;
    if (!showEngine) {
      setEngineLines([]);
      setIsAnalyzing(false);
      return;
    }
    let cancelled = false;
    setIsAnalyzing(true);
    const timer = setTimeout(async () => {
      try {
        const lines = await fetchEngineAnalysis(currentFen, 15, 3);
        if (!cancelled) {
          setEngineLines(lines);
          setIsAnalyzing(false);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Stockfish analysis error:', err);
          setIsAnalyzing(false);
        }
      }
    }, 300);
    return () => { clearTimeout(timer); cancelled = true; };
  }, [viewFen, showEngine]);

  useEffect(() => {
    const currentFen = viewFen;
    let cancelled = false;
    fetchMoveStats(currentFen, orientation).then(stats => {
      if (cancelled) return;
      if (Object.keys(stats).length === 0) {
        setArrows([]);
        setCurrentStats({});
        return;
      }
      const newArrows: Arrow[] = [];
      let maxCount = 0;
      Object.keys(stats).forEach(move => { if (stats[move].total > maxCount) { maxCount = stats[move].total; } });
      Object.keys(stats).forEach(move => {
        const stat = stats[move];
        if (stat.total === 0) return;
        const winRate = stat.winRate;
        let r = 255; let g = 255; const b = 0;
        if (winRate < 0.5) { g = Math.round(winRate * 2 * 255); } else { r = Math.round((1 - winRate) * 2 * 255); }
        let alpha = 0.2; if (maxCount > 0) { alpha = 0.2 + (stat.total / maxCount) * 0.8; }
        const color = `rgb(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
        try { const tempGame = new Chess(currentFen); const moveDetails = tempGame.move(move); if (moveDetails) { newArrows.push([moveDetails.from as Square, moveDetails.to as Square, color]); } } catch (e) {}
      });
      setArrows(newArrows);
      setCurrentStats(stats);
    }).catch(err => console.error('Error fetching win-rate stats:', err));
    return () => { cancelled = true; };
  }, [viewFen, orientation]);

  function onDrop(sourceSquare: string, targetSquare: string): boolean {
    const gameCopy = new Chess();
    const history = game.history();
    const endIndex = currentMoveIndex === -1 ? history.length - 1 : currentMoveIndex;
    for (let i = 0; i <= endIndex; i++) { gameCopy.move(history[i]); }
    try {
      const move = gameCopy.move({ from: sourceSquare, to: targetSquare, promotion: 'q' });
      if (move === null) return false;
      setGame(gameCopy);
      setCurrentMoveIndex(gameCopy.history().length - 1);
      return true;
    } catch (error) { return false; }
  }

  const toggleOrientation = () => { setOrientation(prev => prev === 'white' ? 'black' : 'white'); };

  const topLine = engineLines[0];
  return (
    <div style={{ width: '900px', margin: '50px auto', fontFamily: 'sans-serif' }}>
      <h2>My Chess Database</h2>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', justifyContent: 'center' }}>
        <button
          onClick={toggleOrientation}
          style={{ padding: '8px 16px', cursor: 'pointer' }}
        >
          Switch to {orientation === 'white' ? 'Black' : 'White'} side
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
          Stockfish: {showEngine ? 'On' : 'Off'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        <div style={{ position: 'relative', display: 'flex', gap: '8px', alignItems: 'center', width: '450px' }}>
          <Chessboard
            position={viewFen}
            onPieceDrop={onDrop}
            customArrows={arrows}
            boardOrientation={orientation}
          />
          <EvalBar score={topLine?.score} orientation={orientation} />
        </div>

        <div style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <MoveHistory
            history={game.history()}
            currentMoveIndex={currentMoveIndex}
            onSelectMove={setCurrentMoveIndex}
          />
          <StatsPanel moveStats={currentStats} />
          <EnginePanel
            isAnalyzing={isAnalyzing}
            showEngine={showEngine}
            engineLines={engineLines}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
