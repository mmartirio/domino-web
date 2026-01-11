class DominoLogic {
  // Gerar todas as 28 peças de dominó (0-0 até 6-6)
  static generatePieces() {
    const pieces = [];
    for (let i = 0; i <= 6; i++) {
      for (let j = i; j <= 6; j++) {
        pieces.push([i, j]);
      }
    }
    return pieces;
  }

  // Embaralhar peças (Fisher-Yates shuffle)
  static shufflePieces(pieces) {
    const shuffled = [...pieces];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // Determinar quem começa (SEMPRE quem tem o 6|6)
  static determineFirstPlayer(players) {
    // Verificar quem tem o 6|6 - essa pessoa SEMPRE começa
    for (let index = 0; index < players.length; index++) {
      if (players[index].hand.some(piece => piece[0] === 6 && piece[1] === 6)) {
        return index;
      }
    }

    // Fallback: Se ninguém tem o 6|6, usar maior carroça ou maior peça
    let maxPiece = [-1, -1];
    let firstPlayerIndex = 0;

    players.forEach((player, index) => {
      player.hand.forEach(piece => {
        const isDouble = piece[0] === piece[1];
        const sum = piece[0] + piece[1];
        const maxSum = maxPiece[0] + maxPiece[1];
        
        // Prioridade: carroças primeiro, depois soma
        if (isDouble && maxPiece[0] !== maxPiece[1]) {
          maxPiece = piece;
          firstPlayerIndex = index;
        } else if (isDouble && maxPiece[0] === maxPiece[1] && sum > maxSum) {
          maxPiece = piece;
          firstPlayerIndex = index;
        } else if (!isDouble && maxPiece[0] !== maxPiece[1] && sum > maxSum) {
          maxPiece = piece;
          firstPlayerIndex = index;
        }
      });
    });

    return firstPlayerIndex;
  }

  // Verificar se uma jogada é válida
  static isValidMove(board, piece, side) {
    // Primeira jogada: apenas 6|6 pode ser jogada
    if (board.length === 0) {
      return piece[0] === 6 && piece[1] === 6;
    }
    
    const [left, right] = this.getBoardEnds(board);
    
    if (side === 'left') {
      return piece[0] === left || piece[1] === left;
    } else {
      return piece[0] === right || piece[1] === right;
    }
  }

  // Verificar se uma peça pode ser jogada em qualquer lado
  static canPlayPiece(board, piece) {
    if (board.length === 0) return true;
    
    const [left, right] = this.getBoardEnds(board);
    return piece[0] === left || piece[1] === left || 
           piece[0] === right || piece[1] === right;
  }

  // Obter as extremidades do tabuleiro
  static getBoardEnds(board) {
    if (board.length === 0) return [null, null];
    
    const left = board[0].orientation === 'normal' ? 
                 board[0].piece[0] : board[0].piece[1];
    const right = board[board.length - 1].orientation === 'normal' ? 
                  board[board.length - 1].piece[1] : board[board.length - 1].piece[0];
    
    return [left, right];
  }

  // Adicionar peça ao tabuleiro
  static addPieceToBoard(board, piece, side) {
    if (board.length === 0) {
      board.push({ piece, orientation: 'normal', side: 'initial' });
      return;
    }
    
    const [left, right] = this.getBoardEnds(board);
    let orientation = 'normal';
    
    if (side === 'left') {
      // Ajustar orientação para conectar corretamente
      if (piece[1] === left) {
        orientation = 'normal';
      } else {
        orientation = 'reversed';
      }
      board.unshift({ piece, orientation, side: 'left' });
    } else {
      // Ajustar orientação para conectar corretamente
      if (piece[0] === right) {
        orientation = 'normal';
      } else {
        orientation = 'reversed';
      }
      board.push({ piece, orientation, side: 'right' });
    }
  }

  // Calcular pontos no final da rodada
  static calculatePoints(players, winnerId, endType) {
    const points = {};
    
    if (endType === 'batida') {
      // Jogador que bateu ganha pontos das peças dos outros
      let totalPoints = 0;
      
      players.forEach(player => {
        if (player.id !== winnerId) {
          const playerPoints = player.hand.reduce((sum, piece) => 
            sum + piece[0] + piece[1], 0
          );
          totalPoints += playerPoints;
        }
      });
      
      players.forEach(player => {
        points[player.id] = player.id === winnerId ? 1 : 0;
      });
    } else {
      // Jogo travado - quem tem menos pontos na mão ganha
      const handPoints = {};
      
      players.forEach(player => {
        handPoints[player.id] = player.hand.reduce((sum, piece) => 
          sum + piece[0] + piece[1], 0
        );
      });
      
      const minPoints = Math.min(...Object.values(handPoints));
      const winner = Object.keys(handPoints).find(id => handPoints[id] === minPoints);
      
      players.forEach(player => {
        points[player.id] = player.id === winner ? 1 : 0;
      });
    }
    
    return points;
  }

  // Obter jogadas possíveis para uma mão
  static getPossibleMoves(board, hand) {
    if (board.length === 0) {
      // Primeira jogada: apenas 6|6 pode ser jogado
      const sixSix = hand.find(piece => piece[0] === 6 && piece[1] === 6);
      return sixSix ? [{ piece: sixSix, side: 'initial' }] : [];
    }
    
    const [left, right] = this.getBoardEnds(board);
    const moves = [];
    
    hand.forEach(piece => {
      if (piece[0] === left || piece[1] === left) {
        moves.push({ piece, side: 'left' });
      }
      if (piece[0] === right || piece[1] === right) {
        moves.push({ piece, side: 'right' });
      }
    });
    
    return moves;
  }
}

export default DominoLogic;
