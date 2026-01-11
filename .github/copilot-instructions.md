# Projeto Jogo de Dominó - ReactJS + NodeJS

## Status do Projeto
- [x] Estrutura inicial criada
- [x] Backend implementado
- [x] Frontend implementado  
- [x] Lógica do jogo completa
- [x] Dependências instaladas

## Descrição
Jogo de dominó completo com modos PvC (usando TinyOllama) e PvP (2-4 jogadores).

## Estrutura
- `/backend` - Servidor Node.js com Express e WebSocket
  - GameManager.js - Gerenciamento de jogos e jogadores
  - DominoLogic.js - Lógica das regras do dominó
  - AIPlayer.js - IA com TinyOllama + fallback
  - data/game-state.json - Armazenamento local
  
- `/frontend` - Aplicação React com Vite
  - GameSetup.jsx - Configuração e criação de jogos
  - GameBoard.jsx - Tabuleiro e interface principal
  - DominoPiece.jsx - Componente visual das peças
  - useWebSocket.js - Hook para comunicação WebSocket

## Como Executar

### 1. Backend
```bash
cd backend
npm start
```
Servidor: http://localhost:3001

### 2. Frontend
```bash
cd frontend
npm run dev
```
Aplicação: http://localhost:3000

## Funcionalidades
✅ PvC contra IA TinyOllama (melhor de 3)
✅ PvP com 2, 3 ou 4 jogadores
✅ Modo duplas (2v2) para 4 jogadores
✅ Embaralhamento automático com animação
✅ Sistema de pontuação completo
✅ Interface amigável e responsiva
✅ WebSocket para multiplayer em tempo real
✅ Armazenamento local do estado do jogo
