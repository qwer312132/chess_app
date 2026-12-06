interface MoveHistoryProps {
  history: string[];                    // All moves, e.g. ['e4', 'e5', 'Nf3']
  currentMoveIndex: number;             // -1 = initial board, 0 = after first move, ..., history.length-1 = latest
  onSelectMove: (index: number) => void; // Notify parent "jump to step index"
}

function MoveHistory({ history, currentMoveIndex, onSelectMove }: MoveHistoryProps) {
  const isAtInitial = currentMoveIndex === -1;
  const isAtLatest = currentMoveIndex === history.length - 1;

  return (
    <>
      {/* 1. Navigation buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        {/* Jump to initial board */}
        <button onClick={() => onSelectMove(-1)} disabled={isAtInitial}>
          |{'<'}
        </button>
        {/* Previous step */}
        <button
          onClick={() => onSelectMove(currentMoveIndex - 1)}
          disabled={isAtInitial}
        >
          {'<'}
        </button>
        {/* Next step */}
        <button
          onClick={() => onSelectMove(currentMoveIndex + 1)}
          disabled={isAtLatest}
        >
          {'>'}
        </button>
        {/* Jump to latest */}
        <button onClick={() => onSelectMove(history.length - 1)} disabled={isAtLatest}>
          {'>'}|{' '}
        </button>
      </div>

      {/* 2. Move history list */}
      <div style={{
        flexGrow: 1,
        border: '1px solid #ccc',
        padding: '10px',
        overflowY: 'auto',
        maxHeight: '500px',
        backgroundColor: '#f9f9f9',
        display: 'flex',
        flexWrap: 'wrap',
        alignContent: 'flex-start'
      }}>
        {history.map((move, index) => {
          const isWhiteMove = index % 2 === 0;
          const turnNumber = Math.floor(index / 2) + 1;

          // Highlight the currently viewed step
          const isCurrent = index === currentMoveIndex;

          return (
            <span key={index} style={{
              width: isWhiteMove ? '60px' : '40px',
              padding: '2px 5px',
              cursor: 'pointer',
              backgroundColor: isCurrent ? '#a3d1ff' : 'transparent',
              fontWeight: isCurrent ? 'bold' : 'normal'
            }}
            onClick={() => onSelectMove(index)}
            >
              {isWhiteMove && <span style={{ color: '#888', marginRight: '5px' }}>{turnNumber}.</span>}
              {move}
            </span>
          );
        })}
      </div>
    </>
  );
}

export default MoveHistory;