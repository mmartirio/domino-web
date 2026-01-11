import { v4 as uuidv4 } from 'uuid';
import DominoLogic from './DominoLogic.js';

class GameManager {
  constructor() {
    this.games = [];
  }

  createGame(config) {
    const game = {
      id: uuidv4(),
      mode: config.mode, // 'pvc' ou 'pvp'
      playerCount: config.playerCount || 2,
      teamMode: config.teamMode || false,
      players: [],
      board: [],
      pieces: [],
      currentPlayerIndex: 0,
      started: false,
      finished: false,
      winner: null,
      round: 1,
      scores: {},
      matchScores: {}, // pontuação por partida
      bestOf: config.mode === 'pvc' ? 3 : 2,
      createdAt: new Date().toISOString()
    };
    
    this.games.push(game);
    return game;
  }

  getGame(gameId) {
    return this.games.find(g => g.id === gameId);
  }

  addPlayer(gameId, playerId, playerName, team = null) {
    const game = this.getGame(gameId);
    if (!game) throw new Error('Jogo não encontrado');
    
    if (game.started) throw new Error('Jogo já iniciado');
    
    // Verificar se já tem jogadores suficientes
    if (game.players.length >= game.playerCount) {
      throw new Error('Jogo está cheio');
    }
    
    // Validar times (se for modo time, não pode ter jogador sem time)
    if (game.teamMode && !team) {
      throw new Error('Modo de times ativo - especifique um time');
    }
    
    const player = {
      id: playerId,
      name: playerName,
      hand: [],
      team: team,
      isAI: false,
      passedTurn: false
    };
    
    game.players.push(player);
    game.scores[playerId] = 0;
    game.matchScores[playerId] = 0;
    
    return player;
  }

  addAIPlayer(gameId) {
    const game = this.getGame(gameId);
    if (!game) throw new Error('Jogo não encontrado');
    
    const aiPlayer = {
      id: 'ai-' + uuidv4(),
      name: 'TinyOllama',
      hand: [],
      team: null,
      isAI: true,
      passedTurn: false
    };
    
    game.players.push(aiPlayer);
    game.scores[aiPlayer.id] = 0;
    game.matchScores[aiPlayer.id] = 0;
    
    return aiPlayer;
  }

  startGame(gameId) {
    const game = this.getGame(gameId);
    if (!game) throw new Error('Jogo não encontrado');
    
    if (game.started) throw new Error('Jogo já iniciado');
    
    // Verificar se tem jogadores suficientes
    if (game.players.length !== game.playerCount) {
      throw new Error(`Esperando ${game.playerCount} jogadores`);
    }
    
    // Inicializar jogo
    game.pieces = DominoLogic.generatePieces();
    game.pieces = DominoLogic.shufflePieces(game.pieces);
    
    // Distribuir peças
    const piecesPerPlayer = game.playerCount === 2 ? 7 : 
                           game.playerCount === 3 ? 7 : 7;
    
    game.players.forEach(player => {
      player.hand = game.pieces.splice(0, piecesPerPlayer);
    });
    
    // Determinar quem começa (quem tem a maior carroça ou maior peça)
    game.currentPlayerIndex = DominoLogic.determineFirstPlayer(game.players);
    
    game.started = true;
    game.board = [];
    
    return game;
  }

  playPiece(gameId, playerId, piece, side) {
    const game = this.getGame(gameId);
    if (!game) throw new Error('Jogo não encontrado');
    
    if (!game.started || game.finished) {
      throw new Error('Jogo não está em andamento');
    }
    
    const currentPlayer = game.players[game.currentPlayerIndex];
    if (currentPlayer.id !== playerId) {
      throw new Error('Não é sua vez');
    }
    
    // Verificar se o jogador tem a peça
    const pieceIndex = currentPlayer.hand.findIndex(
      p => (p[0] === piece[0] && p[1] === piece[1]) || 
           (p[0] === piece[1] && p[1] === piece[0])
    );
    
    if (pieceIndex === -1) {
      throw new Error('Você não tem essa peça');
    }
    
    // Validar jogada
    if (!DominoLogic.isValidMove(game.board, piece, side)) {
      throw new Error('Jogada inválida');
    }
    
    // Remover peça da mão
    currentPlayer.hand.splice(pieceIndex, 1);
    
    // Adicionar ao tabuleiro
    DominoLogic.addPieceToBoard(game.board, piece, side);
    
    // Reset passed turn flag
    currentPlayer.passedTurn = false;
    
    // Verificar se jogador venceu (bateu)
    if (currentPlayer.hand.length === 0) {
      this.endRound(game, currentPlayer.id, 'batida');
      return { success: true, game, roundEnded: true };
    }
    
    // Próximo jogador
    this.nextPlayer(game);
    
    // Verificar se o jogo travou
    if (this.isGameBlocked(game)) {
      this.endRound(game, null, 'travada');
      return { success: true, game, roundEnded: true };
    }
    
    return { success: true, game, roundEnded: false };
  }

  passTurn(gameId, playerId) {
    const game = this.getGame(gameId);
    if (!game) throw new Error('Jogo não encontrado');
    
    const currentPlayer = game.players[game.currentPlayerIndex];
    if (currentPlayer.id !== playerId) {
      throw new Error('Não é sua vez');
    }
    
    // Verificar se realmente não pode jogar
    const canPlay = currentPlayer.hand.some(piece => 
      DominoLogic.canPlayPiece(game.board, piece)
    );
    
    if (canPlay) {
      throw new Error('Você ainda pode jogar');
    }
    
    currentPlayer.passedTurn = true;
    this.nextPlayer(game);
    
    // Verificar se todos passaram (jogo travou)
    if (this.isGameBlocked(game)) {
      this.endRound(game, null, 'travada');
    }
    
    return { success: true, game };
  }

  nextPlayer(game) {
    game.currentPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length;
  }

  isGameBlocked(game) {
    // Jogo está travado se todos os jogadores passaram a vez
    return game.players.every(p => p.passedTurn || p.hand.length === 0);
  }

  endRound(game, winnerId, endType) {
    // Calcular pontos
    const points = DominoLogic.calculatePoints(game.players, winnerId, endType);
    
    // Atualizar scores
    if (game.teamMode) {
      // Modo times - soma pontos por time
      Object.keys(points).forEach(playerId => {
        const player = game.players.find(p => p.id === playerId);
        if (player && player.team) {
          if (!game.scores[player.team]) game.scores[player.team] = 0;
          game.scores[player.team] += points[playerId];
        }
      });
      
      // Verificar vencedor (primeiro time a 3 pontos)
      Object.keys(game.scores).forEach(team => {
        if (game.scores[team] >= 3) {
          game.finished = true;
          game.winner = team;
        }
      });
    } else {
      // Modo individual
      Object.keys(points).forEach(playerId => {
        game.matchScores[playerId] = (game.matchScores[playerId] || 0) + points[playerId];
      });
      
      // Verificar vencedor (melhor de 3 para PvC, 2 vitórias para PvP)
      const maxScore = Math.max(...Object.values(game.matchScores));
      const threshold = game.mode === 'pvc' ? 2 : 2; // Melhor de 3 = 2 vitórias
      
      if (maxScore >= threshold) {
        game.finished = true;
        game.winner = Object.keys(game.matchScores).find(
          id => game.matchScores[id] === maxScore
        );
      }
    }
    
    game.round++;
  }

  newRound(gameId) {
    const game = this.getGame(gameId);
    if (!game) throw new Error('Jogo não encontrado');
    
    if (game.finished) {
      throw new Error('Jogo já terminou');
    }
    
    // Reset para nova rodada
    game.pieces = DominoLogic.generatePieces();
    game.pieces = DominoLogic.shufflePieces(game.pieces);
    game.board = [];
    
    const piecesPerPlayer = game.playerCount === 2 ? 7 : 
                           game.playerCount === 3 ? 7 : 7;
    
    game.players.forEach(player => {
      player.hand = game.pieces.splice(0, piecesPerPlayer);
      player.passedTurn = false;
    });
    
    game.currentPlayerIndex = DominoLogic.determineFirstPlayer(game.players);
    
    return game;
  }

  removePlayer(playerId) {
    this.games.forEach(game => {
      const index = game.players.findIndex(p => p.id === playerId);
      if (index !== -1 && !game.started) {
        game.players.splice(index, 1);
        delete game.scores[playerId];
        delete game.matchScores[playerId];
      }
    });
  }

  getState() {
    return {
      games: this.games
    };
  }

  loadState(state) {
    if (state && state.games) {
      this.games = state.games;
    }
  }
}

export default GameManager;
