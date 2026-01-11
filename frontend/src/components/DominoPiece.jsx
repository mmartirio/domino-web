import './DominoPiece.css';

function DominoPiece({ piece, orientation = 'normal', className = '' }) {
  const [top, bottom] = orientation === 'reversed' ? [piece[1], piece[0]] : piece;
  const isDouble = piece[0] === piece[1];
  
  const renderDots = (value) => {
    const positions = {
      0: [],
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8]
    };
    
    return (
      <div className="dots">
        {[...Array(9)].map((_, i) => (
          <div
            key={i}
            className={`dot ${positions[value].includes(i) ? 'visible' : ''}`}
          />
        ))}
      </div>
    );
  };
  
  return (
    <div className={`domino-piece ${isDouble ? 'double' : ''} ${className}`}>
      <div className="half top">
        {renderDots(top)}
      </div>
      <div className="divider"></div>
      <div className="half bottom">
        {renderDots(bottom)}
      </div>
    </div>
  );
}

export default DominoPiece;
