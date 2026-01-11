import { useState, useEffect } from 'react';
import GameSetup from './components/GameSetup';
import GameBoard from './components/GameBoard';
import useWebSocket from './hooks/useWebSocket';
import './App.css';

function App() {
  const [gameState, setGameState] = useState(null);
  const [currentGame, setCurrentGame] = useState(null);
  const [clientId, setClientId] = useState(null);
  const [playerName, setPlayerName] = useState('');
  
  const { connected, sendMessage } = useWebSocket((message) => {
    handleWebSocketMessage(message);
  });
  
  const handleWebSocketMessage = (data) => {
    switch (data.type) {
      case 'connected':
        setClientId(data.clientId);
        setGameState(data.gameState);
        break;
        
      case 'GAME_CREATED':
        setCurrentGame(data.game);
        setGameState(prev => ({
          ...prev,
          games: [...(prev?.games || []), data.game]
        }));
        break;
        
      case 'GAME_STATE':
        setGameState(data.state);
        if (currentGame) {
          const updatedGame = data.state.games.find(g => g.id === currentGame.id);
          setCurrentGame(updatedGame);
        }
        break;
        
      default:
        console.log('Mensagem não tratada:', data.type);
    }
  };
  
  const createGame = (config) => {
    sendMessage({
      type: 'CREATE_GAME',
      payload: { ...config, playerName }
    });
  };
  
  const joinGame = (gameId, team = null) => {
    sendMessage({
      type: 'JOIN_GAME',
      payload: { gameId, playerName, team }
    });
    const game = gameState.games.find(g => g.id === gameId);
    setCurrentGame(game);
  };
  
  const startGame = () => {
    if (currentGame) {
      sendMessage({
        type: 'START_GAME',
        payload: { gameId: currentGame.id }
      });
    }
  };
  
  const playPiece = (piece, side) => {
    if (currentGame) {
      sendMessage({
        type: 'PLAY_PIECE',
        payload: { gameId: currentGame.id, piece, side }
      });
    }
  };
  
  const passTurn = () => {
    if (currentGame) {
      sendMessage({
        type: 'PASS_TURN',
        payload: { gameId: currentGame.id }
      });
    }
  };
  
  const newRound = () => {
    if (currentGame) {
      sendMessage({
        type: 'NEW_ROUND',
        payload: { gameId: currentGame.id }
      });
    }
  };
  
  const leaveGame = () => {
    setCurrentGame(null);
  };
  
  if (!connected) {
    return (
      <div className="app">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Conectando ao servidor...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="app">
      {!currentGame ? (
        <GameSetup
          playerName={playerName}
          setPlayerName={setPlayerName}
          createGame={createGame}
          joinGame={joinGame}
          availableGames={gameState?.games?.filter(g => !g.started) || []}
        />
      ) : (
        <GameBoard
          game={currentGame}
          clientId={clientId}
          startGame={startGame}
          playPiece={playPiece}
          passTurn={passTurn}
          newRound={newRound}
          leaveGame={leaveGame}
        />
      )}
    </div>
  );
}

export default App;
