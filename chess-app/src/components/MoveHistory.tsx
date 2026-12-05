interface MoveHistoryProps {
  history: string[];                    // 所有的歷史走法，例如 ['e4', 'e5', 'Nf3']
  currentMoveIndex: number;             // 目前停在第幾步 (0 是初始盤面)
  onSelectMove: (index: number) => void; // 通知父層「我要跳到第 index 步」的函式
}

function MoveHistory({ history, currentMoveIndex, onSelectMove }: MoveHistoryProps) {
  return (
    <>
      {/* 1. 導航按鈕區 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
        <button onClick={() => onSelectMove(-1)} disabled={currentMoveIndex === -1}>
          |&lt;
        </button>
        <button onClick={() => onSelectMove(currentMoveIndex - 1)} disabled={currentMoveIndex === -1}>
          &lt;
        </button>
        <button onClick={() => onSelectMove(currentMoveIndex + 1)} disabled={currentMoveIndex === history.length - 1}>
          &gt;
        </button>
        <button onClick={() => onSelectMove(history.length - 1)} disabled={currentMoveIndex === history.length - 1}>
          &gt;|
        </button>
      </div>

      {/* 2. 記譜歷史清單 */}
      {/* 把原本 App.tsx 裡那段 <div>{game.history().map(...)}</div> 剪下來貼到這裡 */}
      {/* 貼過來後，只需要改兩個地方：
          (1) 把 game.history() 改成 history
          (2) 把 setCurrentMoveIndex(index + 1) 改成 onSelectMove(index + 1)
      */}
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
                // 將一維陣列轉換為回合制的顯示 (例如 "1. e4 e5")
                const isWhiteMove = index % 2 === 0;
                const turnNumber = Math.floor(index / 2) + 1;
                
                // 判斷這一步是否為現在正在看的那一步 (標示背景色)
                const isCurrent = index === (currentMoveIndex === -1 ? history.length - 1 : currentMoveIndex);
                
                return (
                    <span key={index} style={{ 
                        width: isWhiteMove ? '60px' : '40px',
                        padding: '2px 5px',
                        cursor: 'pointer',
                        backgroundColor: isCurrent ? '#a3d1ff' : 'transparent',
                        fontWeight: isCurrent ? 'bold' : 'normal'
                    }}
                    onClick={() => onSelectMove(index)} // 點擊記譜可以直接跳到該步！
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