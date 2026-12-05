interface MoveHistoryProps {
  history: string[];                    // All moves, e.g. ['e4', 'e5', 'Nf3']
  currentMoveIndex: number;             // Currently viewed step (-1 = latest position)
  onSelectMove: (index: number) => void; // Notify parent "jump to step index"
}

function MoveHistory({ history, currentMoveIndex, onSelectMove }: MoveHistoryProps) {
  const isAtLatest = currentMoveIndex === -1;
  const isAtFirst = currentMoveIndex === 0;
  const isAtLast = currentMoveIndex === history.length - 1;

  return (
    <>
      {/* 1. Navigation buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        {/* Jump to first step */}
        <button onClick={() => onSelectMove(0)} disabled={isAtFirst}>
          |{'<'}
        </button>
        {/* Previous step: if at latest, go to last historical step; otherwise step back */}
        <button
          onClick={() => onSelectMove(isAtLatest ? history.length - 1 : currentMoveIndex - 1)}
          disabled={isAtFirst}
        >
          {'<'}
        </button>
        {/* Next step: if at last historical step, go back to latest; otherwise step forward */}
        <button
          onClick={() => onSelectMove(isAtLast ? -1 : currentMoveIndex + 1)}
          disabled={isAtLatest}
        >
          {'>'}
        </button>
        {/* Jump to latest position */}
        <button onClick={() => onSelectMove(-1)} disabled={isAtLatest}>
          {'>'}|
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

          const isCurrent = index === (isAtLatest ? history.length - 1 : currentMoveIndex);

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