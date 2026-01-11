import { useState, useEffect } from 'react';
import DominoPiece from './DominoPiece';
import './GameBoard.css';

function GameBoard({ game, clientId, startGame, playPiece, passTurn, newRound, leaveGame }) {
  const [selectedPiece, setSelectedPiece] = useState(null);
  const [isShuffling, setIsShuffling] = useState(false);
  const [draggedPiece, setDraggedPiece] = useState(null);
  const [isInitialShuffle, setIsInitialShuffle] = useState(false);
  
  const currentPlayer = game.players.find(p => p.id === clientId);
  const isMyTurn = game.started && game.players[game.currentPlayerIndex]?.id === clientId;
  const turnPlayer = game.players[game.currentPlayerIndex];
  
  useEffect(() => {
    // Animação inicial ao começar o jogo pela primeira vez
    if (game.started && game.round === 1 && !isInitialShuffle) {
      setIsInitialShuffle(true);
      setIsShuffling(true);
      setTimeout(() => {
        setIsShuffling(false);
      }, 5000);
    }
    // Animação rápida para novas rodadas
    else if (game.started && game.board.length === 0 && game.round > 1) {
      setIsShuffling(true);
      setTimeout(() => setIsShuffling(false), 2000);
    }
  }, [game.round, game.started]);
  
  const handlePlayPiece = (side, piece = null) => {
    const pieceToPlay = piece || selectedPiece;
    if (pieceToPlay && isMyTurn) {
      playPiece(pieceToPlay, side);
      setSelectedPiece(null);
      setDraggedPiece(null);
    }
  };

  const handleDoubleClick = (piece) => {
    if (!isMyTurn) return;
    
    if (game.board.length === 0) {
      // Primeira jogada - jogar direto
      handlePlayPiece('left', piece);
    } else {
      // Verificar em qual lado a peça pode ser jogada
      const leftEnd = game.board[0].piece[game.board[0].orientation === 'normal' ? 0 : 1];
      const rightEnd = game.board[game.board.length - 1].piece[
        game.board[game.board.length - 1].orientation === 'normal' ? 1 : 0
      ];
      
      const canPlayLeft = piece[0] === leftEnd || piece[1] === leftEnd;
      const canPlayRight = piece[0] === rightEnd || piece[1] === rightEnd;
      
      if (canPlayLeft && !canPlayRight) {
        handlePlayPiece('left', piece);
      } else if (canPlayRight && !canPlayLeft) {
        handlePlayPiece('right', piece);
      } else if (canPlayLeft && canPlayRight) {
        // Pode jogar nos dois lados - escolher direita por padrão
        handlePlayPiece('right', piece);
      }
    }
  };

  const handleDragStart = (e, piece) => {
    if (!isMyTurn) return;
    setDraggedPiece(piece);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, side) => {
    e.preventDefault();
    if (draggedPiece) {
      handlePlayPiece(side, draggedPiece);
    }
  };
  
  const canPass = () => {
    if (!isMyTurn || !currentPlayer) return false;
    return !currentPlayer.hand.some(piece => canPlayPiece(piece));
  };
  
  const canPlayPiece = (piece) => {
    if (game.board.length === 0) return true;
    
    const leftEnd = game.board[0].piece[
      game.board[0].orientation === 'normal' ? 0 : 1
    ];
    const rightEnd = game.board[game.board.length - 1].piece[
      game.board[game.board.length - 1].orientation === 'normal' ? 1 : 0
    ];
    
    return piece[0] === leftEnd || piece[1] === leftEnd ||
           piece[0] === rightEnd || piece[1] === rightEnd;
  };
  
  const getScoreDisplay = () => {
    if (game.teamMode) {
      const teams = {};
      game.players.forEach(p => {
        if (p.team) {
          teams[p.team] = game.scores[p.team] || 0;
        }
      });
      return Object.entries(teams).map(([team, score]) => (
        <div key={team} className="score-item">
          <span>Time {team}:</span>
          <span className="score-value">{score}</span>
        </div>
      ));
    } else {
      return game.players.map(p => (
        <div key={p.id} className="score-item">
          <span>{p.name}:</span>
          <span className="score-value">{game.matchScores[p.id] || 0}</span>
        </div>
      ));
    }
  };
  
  if (!game.started) {
    return (
      <div className="game-board waiting-room animate-slideIn">
        <div className="waiting-card">
          <h2>Sala de Espera</h2>
          <p className="game-mode">
            {game.mode === 'pvc' ? '🤖 Jogador vs IA' : '👥 Multiplayer'}
          </p>
          
          <div className="players-list">
            <h3>Jogadores ({game.players.length}/{game.playerCount}):</h3>
            {game.players.map(player => (
              <div key={player.id} className="player-item">
                {player.isAI ? '🤖' : '👤'} {player.name}
                {player.team && ` (Time ${player.team})`}
              </div>
            ))}
          </div>
          
          {game.players.some(p => p.id === clientId) && 
           game.players.length === game.playerCount && (
            <button className="start-btn" onClick={startGame}>
              Iniciar Jogo
            </button>
          )}
          
          <button className="leave-btn" onClick={leaveGame}>
            Sair
          </button>
        </div>
      </div>
    );
  }
  
  if (game.finished) {
    const winner = game.players.find(p => p.id === game.winner);
    const winnerTeam = game.teamMode ? game.winner : null;
    
    return (
      <div className="game-board game-over animate-fadeIn">
        <div className="game-over-card">
          <h1 className="winner-title">🎉 Vitória!</h1>
          {winnerTeam ? (
            <p className="winner-name">Time {winnerTeam} Venceu!</p>
          ) : (
            <p className="winner-name">{winner?.name} Venceu!</p>
          )}
          
          <div className="final-scores">
            <h3>Placar Final:</h3>
            {getScoreDisplay()}
          </div>
          
          <button className="leave-btn" onClick={leaveGame}>
            Sair do Jogo
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="game-board active-game">
      <div className="game-header">
        <div className="game-info">
          <h2>Rodada {game.round}</h2>
          <p className="turn-indicator">
            {isMyTurn ? '🎮 Sua vez!' : `⏳ Vez de ${turnPlayer?.name}`}
          </p>
        </div>
        
        <div className="scores-panel">
          <h3>Placar:</h3>
          {getScoreDisplay()}
        </div>
        
        <button className="leave-btn-small" onClick={leaveGame}>
          Sair
        </button>
      </div>
      
      <div className="board-container">
        {isShuffling && (
          <div className="shuffle-animation">
            <div className="shuffle-pieces">
              {[...Array(10)].map((_, i) => (
                <DominoPiece
                  key={i}
                  piece={[Math.floor(Math.random() * 7), Math.floor(Math.random() * 7)]}
                  className="animate-shuffle"
                />
              ))}
            </div>
            <p className="shuffle-text">Embaralhando peças...</p>
          </div>
        )}
        
        {!isShuffling && (
          <>
            {game.board.length === 0 ? (
              <div 
                className="empty-board"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, 'left')}
              >
                <p>Faça a primeira jogada!</p>
                <p className="drop-hint">Arraste uma peça ou dê duplo clique</p>
                {selectedPiece && isMyTurn && (
                  <button
                    className="play-first-btn"
                    onClick={() => handlePlayPiece('left')}
                  >
                    🎲 Jogar Peça
                  </button>
                )}
              </div>
            ) : (
              <>
                <button
                  className={`play-side-btn left ${selectedPiece || draggedPiece ? 'active' : ''}`}
                  onClick={() => handlePlayPiece('left')}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, 'left')}
                  disabled={!selectedPiece || !isMyTurn}
                >
                  ⬅ Jogar Esquerda
                </button>
                
                <div className="board">
                  {game.board.map((item, index) => (
                    <DominoPiece
                      key={index}
                      piece={item.piece}
                      orientation={item.orientation}
                    />
                  ))}
                </div>
                
                <button
                  className={`play-side-btn right ${selectedPiece || draggedPiece ? 'active' : ''}`}
                  onClick={() => handlePlayPiece('right')}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, 'right')}
                  disabled={!selectedPiece || !isMyTurn}
                >
                  Jogar Direita ➡
                </button>
              </>
            )}
          </>
        )}
      </div>
      
      {currentPlayer && (
        <div className="hand-container">
          <div className="hand-header">
            <h3>Sua Mão ({currentPlayer.hand.length} peças)</h3>
            {isMyTurn && canPass() && (
              <button className="pass-btn" onClick={passTurn}>
                Passar Vez
              </button>
            )}
          </div>
          
          <div className="hand">
            {currentPlayer.hand.map((piece, index) => (
              <div
                key={index}
                className={`hand-piece ${
                  selectedPiece === piece ? 'selected' : ''
                } ${isMyTurn && canPlayPiece(piece) ? 'playable' : ''}`}
                draggable={isMyTurn}
                onDragStart={(e) => handleDragStart(e, piece)}
                onClick={() => {
                  if (isMyTurn) {
                    setSelectedPiece(selectedPiece === piece ? null : piece);
                  }
                }}
                onDoubleClick={() => handleDoubleClick(piece)}
              >
                <DominoPiece piece={piece} />
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="other-players">
        {game.players
          .filter(p => p.id !== clientId)
          .map(player => (
            <div key={player.id} className="other-player">
              <span className="player-name">
                {player.isAI ? '🤖' : '👤'} {player.name}
              </span>
              <span className="player-hand-count">
                {player.hand.length} peças
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}

export default GameBoard;
