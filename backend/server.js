import express from 'express';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs/promises';
import GameManager from './src/game/GameManager.js';
import AIPlayer from './src/ai/AIPlayer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3001;
const DATA_DIR = join(__dirname, 'data');
const GAME_STATE_FILE = join(DATA_DIR, 'game-state.json');

app.use(cors());
app.use(express.json());

// Gerenciador de jogos
const gameManager = new GameManager();

// Criar diretório de dados se não existir
await fs.mkdir(DATA_DIR, { recursive: true });

// Carregar estado do jogo se existir
async function loadGameState() {
  try {
    const data = await fs.readFile(GAME_STATE_FILE, 'utf-8');
    const state = JSON.parse(data);
    gameManager.loadState(state);
    console.log('Estado do jogo carregado com sucesso');
  } catch (error) {
    console.log('Nenhum estado anterior encontrado, iniciando novo jogo');
  }
}

// Salvar estado do jogo
async function saveGameState() {
  try {
    const state = gameManager.getState();
    await fs.writeFile(GAME_STATE_FILE, JSON.stringify(state, null, 2));
  } catch (error) {
    console.error('Erro ao salvar estado do jogo:', error);
  }
}

// WebSocket - gerenciar conexões
const clients = new Map();

wss.on('connection', (ws) => {
  const clientId = uuidv4();
  clients.set(clientId, ws);
  
  console.log(`Cliente conectado: ${clientId}`);
  
  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message.toString());
      await handleMessage(clientId, data, ws);
    } catch (error) {
      console.error('Erro ao processar mensagem:', error);
      ws.send(JSON.stringify({ type: 'error', message: error.message }));
    }
  });
  
  ws.on('close', () => {
    console.log(`Cliente desconectado: ${clientId}`);
    gameManager.removePlayer(clientId);
    clients.delete(clientId);
    broadcastGameState();
  });
  
  // Enviar estado inicial
  ws.send(JSON.stringify({
    type: 'connected',
    clientId,
    gameState: gameManager.getState()
  }));
});

// Handler de mensagens WebSocket
async function handleMessage(clientId, data, ws) {
  const { type, payload } = data;
  
  switch (type) {
    case 'CREATE_GAME':
      const game = gameManager.createGame(payload);
      if (payload.mode === 'pvc') {
        gameManager.addPlayer(game.id, clientId, payload.playerName);
        gameManager.addAIPlayer(game.id);
      }
      await saveGameState();
      broadcast({ type: 'GAME_CREATED', game });
      break;
      
    case 'JOIN_GAME':
      gameManager.addPlayer(payload.gameId, clientId, payload.playerName, payload.team);
      await saveGameState();
      broadcastGameState();
      break;
      
    case 'START_GAME':
      gameManager.startGame(payload.gameId);
      await saveGameState();
      broadcastGameState();
      
      // Se a IA começa, fazer a primeira jogada
      const startedGame = gameManager.getGame(payload.gameId);
      const currentPlayer = startedGame.players[startedGame.currentPlayerIndex];
      if (currentPlayer.isAI) {
        setTimeout(async () => {
          await handleAITurn(startedGame);
        }, 1500);
      }
      break;
      
    case 'PLAY_PIECE':
      const result = gameManager.playPiece(
        payload.gameId,
        clientId,
        payload.piece,
        payload.side
      );
      
      // Se for contra IA e ainda não terminou, IA joga
      if (result.success && result.game.mode === 'pvc' && !result.game.finished) {
        setTimeout(async () => {
          await handleAITurn(result.game);
        }, 1500);
      }
      
      await saveGameState();
      broadcastGameState();
      break;
      
    case 'PASS_TURN':
      gameManager.passTurn(payload.gameId, clientId);
      
      const currentGame = gameManager.getGame(payload.gameId);
      if (currentGame.mode === 'pvc' && !currentGame.finished) {
        setTimeout(async () => {
          await handleAITurn(currentGame);
        }, 1500);
      }
      
      await saveGameState();
      broadcastGameState();
      break;
      
    case 'NEW_ROUND':
      gameManager.newRound(payload.gameId);
      await saveGameState();
      broadcastGameState();
      break;
      
    case 'GET_STATE':
      ws.send(JSON.stringify({
        type: 'GAME_STATE',
        state: gameManager.getState()
      }));
      break;
  }
}

// IA jogar
async function handleAITurn(game) {
  const aiPlayer = game.players.find(p => p.isAI);
  if (!aiPlayer) return;
  
  const currentPlayer = game.players[game.currentPlayerIndex];
  if (currentPlayer.id !== aiPlayer.id) return;
  
  try {
    const move = await AIPlayer.getMove(game, aiPlayer);
    
    if (move.action === 'play') {
      gameManager.playPiece(game.id, aiPlayer.id, move.piece, move.side);
    } else {
      gameManager.passTurn(game.id, aiPlayer.id);
    }
    
    await saveGameState();
    broadcastGameState();
    
    // Se o jogo ainda não terminou, verificar se precisa jogar novamente
    const updatedGame = gameManager.getGame(game.id);
    if (!updatedGame.finished && updatedGame.currentPlayerIndex === game.players.findIndex(p => p.isAI)) {
      setTimeout(() => handleAITurn(updatedGame), 1500);
    }
  } catch (error) {
    console.error('Erro na jogada da IA:', error);
  }
}

// Broadcast para todos os clientes
function broadcast(message) {
  const messageStr = JSON.stringify(message);
  clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(messageStr);
    }
  });
}

// Broadcast do estado atual do jogo
function broadcastGameState() {
  broadcast({
    type: 'GAME_STATE',
    state: gameManager.getState()
  });
}

// Rotas REST (opcional, para debug)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', games: gameManager.getState().games.length });
});

app.get('/api/games', (req, res) => {
  res.json(gameManager.getState());
});

// Iniciar servidor
await loadGameState();

server.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`WebSocket disponível em ws://localhost:${PORT}`);
});
