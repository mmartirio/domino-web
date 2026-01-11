import { useState } from 'react';
import './GameSetup.css';

function GameSetup({ playerName, setPlayerName, createGame, joinGame, availableGames }) {
  const [mode, setMode] = useState(null);
  const [playerCount, setPlayerCount] = useState(2);
  const [teamMode, setTeamMode] = useState(false);
  
  const handleCreateGame = () => {
    if (!playerName.trim()) {
      alert('Por favor, insira seu nome');
      return;
    }
    
    if (!mode) {
      alert('Selecione um modo de jogo');
      return;
    }
    
    createGame({
      mode,
      playerCount: mode === 'pvp' ? playerCount : 2,
      teamMode: mode === 'pvp' && playerCount === 4 ? teamMode : false
    });
  };
  
  return (
    <div className="game-setup animate-slideIn">
      <div className="setup-card">
        <h1 className="title">🎲 Jogo de Dominó</h1>
        
        <div className="setup-section">
          <label>Seu Nome:</label>
          <input
            type="text"
            placeholder="Digite seu nome"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={20}
          />
        </div>
        
        <div className="setup-section">
          <label>Modo de Jogo:</label>
          <div className="mode-buttons">
            <button
              className={`mode-btn ${mode === 'pvc' ? 'active' : ''}`}
              onClick={() => setMode('pvc')}
            >
              🤖 Jogador vs IA
              <span className="mode-desc">Melhor de 3</span>
            </button>
            <button
              className={`mode-btn ${mode === 'pvp' ? 'active' : ''}`}
              onClick={() => setMode('pvp')}
            >
              👥 Multiplayer
              <span className="mode-desc">2 vitórias</span>
            </button>
          </div>
        </div>
        
        {mode === 'pvp' && (
          <>
            <div className="setup-section">
              <label>Número de Jogadores:</label>
              <div className="player-count-buttons">
                {[2, 3, 4].map(count => (
                  <button
                    key={count}
                    className={`count-btn ${playerCount === count ? 'active' : ''}`}
                    onClick={() => setPlayerCount(count)}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
            
            {playerCount === 4 && (
              <div className="setup-section">
                <label>
                  <input
                    type="checkbox"
                    checked={teamMode}
                    onChange={(e) => setTeamMode(e.target.checked)}
                  />
                  Modo Duplas (2v2)
                </label>
                {teamMode && (
                  <p className="info-text">
                    Dupla que fizer 3 pontos vence!
                  </p>
                )}
              </div>
            )}
          </>
        )}
        
        <button className="create-btn" onClick={handleCreateGame}>
          Criar Jogo
        </button>
        
        {availableGames.length > 0 && (
          <div className="available-games">
            <h3>Jogos Disponíveis:</h3>
            {availableGames.map(game => (
              <div key={game.id} className="game-item">
                <div className="game-info">
                  <span className="game-mode">
                    {game.mode === 'pvc' ? '🤖 vs IA' : '👥 Multiplayer'}
                  </span>
                  <span className="game-players">
                    {game.players.length}/{game.playerCount} jogadores
                  </span>
                </div>
                <button
                  className="join-btn"
                  onClick={() => joinGame(game.id)}
                  disabled={game.players.length >= game.playerCount}
                >
                  Entrar
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default GameSetup;
