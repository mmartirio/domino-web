import axios from 'axios';
import DominoLogic from '../game/DominoLogic.js';

class AIPlayer {
  static OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
  
  // Obter jogada da IA
  static async getMove(game, aiPlayer) {
    const possibleMoves = DominoLogic.getPossibleMoves(game.board, aiPlayer.hand);
    
    if (possibleMoves.length === 0) {
      return { action: 'pass' };
    }
    
    // Tentar usar TinyOllama para decisão inteligente
    try {
      const move = await this.getOllamaMove(game, aiPlayer, possibleMoves);
      return move;
    } catch (error) {
      console.log('Ollama indisponível, usando estratégia simples:', error.message);
      // Fallback para estratégia simples
      return this.getSimpleMove(game, aiPlayer, possibleMoves);
    }
  }
  
  // Estratégia usando TinyOllama
  static async getOllamaMove(game, aiPlayer, possibleMoves) {
    const prompt = this.buildPrompt(game, aiPlayer, possibleMoves);
    
    try {
      const response = await axios.post(
        `${this.OLLAMA_URL}/api/generate`,
        {
          model: 'tinyllama',
          prompt: prompt,
          stream: false,
          options: {
            temperature: 0.7,
            num_predict: 50
          }
        },
        { timeout: 5000 }
      );
      
      const text = response.data.response.toLowerCase();
      
      // Analisar resposta para extrair decisão
      const decision = this.parseOllamaResponse(text, possibleMoves);
      return decision;
    } catch (error) {
      throw new Error('Ollama não disponível');
    }
  }
  
  // Construir prompt para o Ollama
  static buildPrompt(game, aiPlayer, possibleMoves) {
    const [left, right] = DominoLogic.getBoardEnds(game.board);
    
    let prompt = `You are playing domino. Current board ends: left=${left}, right=${right}.\n`;
    prompt += `Your hand: ${JSON.stringify(aiPlayer.hand)}\n`;
    prompt += `Possible moves:\n`;
    
    possibleMoves.forEach((move, i) => {
      prompt += `${i + 1}. Play [${move.piece[0]},${move.piece[1]}] on ${move.side}\n`;
    });
    
    prompt += `\nChoose the best move (respond with just the number 1-${possibleMoves.length}):`;
    
    return prompt;
  }
  
  // Analisar resposta do Ollama
  static parseOllamaResponse(text, possibleMoves) {
    // Procurar por número na resposta
    const match = text.match(/\d+/);
    
    if (match) {
      const index = parseInt(match[0]) - 1;
      if (index >= 0 && index < possibleMoves.length) {
        const move = possibleMoves[index];
        return {
          action: 'play',
          piece: move.piece,
          side: move.side
        };
      }
    }
    
    // Se não conseguir extrair, usar primeira jogada válida
    const move = possibleMoves[0];
    return {
      action: 'play',
      piece: move.piece,
      side: move.side
    };
  }
  
  // Estratégia simples (fallback)
  static getSimpleMove(game, aiPlayer, possibleMoves) {
    // Priorizar:
    // 1. Carroças (peças duplas)
    // 2. Peças com maior soma
    // 3. Lado que bloqueia mais o adversário
    
    const doubles = possibleMoves.filter(m => m.piece[0] === m.piece[1]);
    
    if (doubles.length > 0) {
      // Jogar a maior carroça
      const best = doubles.reduce((max, move) => 
        move.piece[0] > max.piece[0] ? move : max
      );
      return { action: 'play', piece: best.piece, side: best.side };
    }
    
    // Jogar a peça com maior soma
    const best = possibleMoves.reduce((max, move) => {
      const sum = move.piece[0] + move.piece[1];
      const maxSum = max.piece[0] + max.piece[1];
      return sum > maxSum ? move : max;
    });
    
    return { action: 'play', piece: best.piece, side: best.side };
  }
}

export default AIPlayer;
