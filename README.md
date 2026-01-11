# 🎲 Jogo de Dominó - React + Node.js

Um jogo de dominó completo e interativo com suporte para jogar contra IA (TinyOllama) ou multiplayer com 2-4 jogadores.

## � Objetivo do Projeto

Este projeto tem como foco o desenvolvimento de uma aplicação fullstack utilizando as principais ferramentas e tecnologias modernas de programação (React, Node.js, WebSocket, IA), com integração de inteligência artificial (TinyOllama), simulando um ambiente de desenvolvimento real. O objetivo é demonstrar boas práticas de código, arquitetura de software, comunicação em tempo real e integração com modelos de IA locais.

## �🎮 Características

### Modos de Jogo
- **PvC (Player vs Computer)**: Jogue contra a IA TinyOllama
  - Melhor de 3 rodadas
  - IA inteligente com fallback para estratégia simples
  
- **PvP (Multiplayer)**: Jogue com amigos
  - 2, 3 ou 4 jogadores
  - Modo duplas (2v2) para 4 jogadores
  - Primeiro a ganhar 2 partidas vence
  - Duplas: primeiro time a 3 pontos vence

### Funcionalidades
- ✨ Interface amigável e moderna
- 🎨 Animações fluidas (embaralhamento, jogadas)
- 🔄 Embaralhamento automático das peças
- 💾 Armazenamento local do estado do jogo (JSON)
- 🌐 Multiplayer em tempo real via WebSocket
- 🤖 IA usando TinyOllama (com fallback)
- 📊 Sistema de pontuação e placar

## 🛠️ Tecnologias

### Backend
- Node.js
- Express
- WebSocket (ws)
- TinyOllama (opcional para IA)

### Frontend
- React 18
- Vite
- Framer Motion (animações)
- CSS moderno

## 📋 Pré-requisitos

### Opção 1: Com Docker (Recomendado)
- Docker 20.10+ instalado
- Docker Compose 2.0+
- (Opcional) Ollama com TinyLlama para IA avançada

### Opção 2: Desenvolvimento Local
- Node.js 18+ instalado
- npm ou yarn
- (Opcional) Ollama com TinyLlama para IA avançada

### Instalando Docker

```bash
# Linux
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Adicionar usuário ao grupo docker
sudo usermod -aG docker $USER
newgrp docker

# Verificar instalação
docker --version
docker compose version
```

### Instalando Ollama e TinyLlama (Opcional)

A IA funciona sem Ollama usando estratégia simples. Para IA avançada:

```bash
# Linux/macOS
curl -fsSL https://ollama.com/install.sh | sh

# Windows
# Baixe em: https://ollama.com/download

# Instalar TinyLlama (637MB)
ollama pull tinyllama

# Verificar instalação
ollama list
```

O script `start.sh` detecta e inicia o Ollama automaticamente!

## 🚀 Como Executar

### Opção 1: Docker (Recomendado) 🐳

```bash
# Inicia tudo com Docker (backend, frontend e IA)
./start.sh

# Ou manualmente:
docker compose up --build
```

O Docker automaticamente:
- ✅ Cria containers isolados para backend e frontend
- ✅ Instala todas as dependências
- ✅ Configura rede entre serviços
- ✅ Detecta e usa Ollama do host (se disponível)
- ✅ Hot-reload ativo (desenvolvimento)

**Acesse:** http://localhost:3000

### Opção 2: Comandos Docker Manuais

```bash
# Construir e iniciar
docker compose up --build -d

# Ver logs
docker compose logs -f

# Parar
docker compose down

# Reiniciar
docker compose restart
```

### Opção 3: Desenvolvimento Local (Sem Docker)

```bash
# Na raiz do projeto
npm run dev
```

### Opção 4: Manual

```bash
# Backend (terminal 1)
cd backend
npm install
npm start

# Frontend (terminal 2)
cd frontend
npm install
npm run dev
```

**Acesse:** http://localhost:3000

## 🎯 Como Jogar

### Iniciar um Jogo

1. **Digite seu nome**
2. **Escolha o modo**:
   - 🤖 Jogador vs IA (melhor de 3)
   - 👥 Multiplayer
3. **Configure as opções** (para multiplayer):
   - Número de jogadores (2, 3 ou 4)
   - Modo duplas (se 4 jogadores)
4. **Criar Jogo** ou **Entrar** em um jogo existente

### Regras do Jogo

- Cada jogador recebe 7 peças
- O jogador com a maior carroça (ou maior peça) começa
- Conecte peças com números correspondentes nas extremidades
- Se não puder jogar, passe a vez
- Vence quem colocar todas as peças primeiro (batida)
- Se o jogo travar, vence quem tem menos pontos nas peças restantes

### Controles

- **Selecionar peça**: Clique na peça na sua mão
- **Jogar**: Clique em "Jogar Esquerda" ou "Jogar Direita"
- **Passar vez**: Se não puder jogar, clique em "Passar Vez"

## 📁 Estrutura do Projeto

```
Dominó/
├── backend/
│   ├── server.js              # Servidor principal
│   ├── src/
│   │   ├── game/
│   │   │   ├── GameManager.js # Gerenciador de jogos
│   │   │   └── DominoLogic.js # Lógica do dominó
│   │   └── ai/
│   │       └── AIPlayer.js    # IA com TinyOllama
│   ├── data/
│   │   └── game-state.json    # Estado do jogo (gerado)
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── GameSetup.jsx   # Configuração do jogo
    │   │   ├── GameBoard.jsx   # Tabuleiro
    │   │   └── DominoPiece.jsx # Peça de dominó
    │   ├── hooks/
    │   │   └── useWebSocket.js # Hook WebSocket
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    └── package.json
```

## 🔧 Configuração

### Variáveis de Ambiente (Backend)

Crie um arquivo `.env` na pasta `backend` (opcional):

```env
PORT=3001
OLLAMA_URL=http://localhost:11434
```

## 🎲 Sistema de Pontuação

### PvC (vs IA)
- Melhor de 3 rodadas
- Vence quem ganhar 2 rodadas primeiro

### PvP Individual
- Vence quem ganhar 2 partidas primeiro

### PvP Duplas
- Primeira dupla a fazer 3 pontos vence

## 🐛 Troubleshooting e funcional)
- Para IA avançada, instale: `ollama pull tinyllama`
- Verifique: `ollama list`
- O script `start.sh` inicia o Ollama automaticamente

### Porta em uso
```bash
# Liberar porta 3001 (backend)
lsof -ti:3001 | xargs kill -9

# Liberar porta 3000 (frontend)  
lsof -ti:3000 | xargs kill -9
``
- Verifique se a porta 3001 está livre
- Certifique-se de que o Node.js está instalado

### Frontend não carrega
- Verifique se o backend está rodando
- Limpe o cache: `npm run dev -- --force`

### IA não funciona
- A IA funciona sem Ollama (usa estratégia simples)
- Para IA avançada, instale o Ollama e o modelo TinyLlama
- Verifique se o Ollama está rodando: `ollama list`

## 📡 API WebSocket

### Conexão
**URL**: `ws://localhost:3001`

### Principais Mensagens

**Cliente → Servidor:**
- `CREATE_GAME` - Criar novo jogo
- `JOIN_GAME` - Entrar em jogo existente
- `START_GAME` - Iniciar jogo
- `PLAY_PIECE` - Jogar uma peça
- `PASS_TURN` - Passar a vez
- `NEW_ROUND` - Iniciar nova rodada

**Servidor → Cliente:**
- `connected` - Conexão estabelecida
- `GAME_CREATED` - Jogo criado
- `GAME_STATE` - Estado atualizado (broadcast)

### Estrutura de Dados

```javascript
// Exemplo de jogo
{
  id: "uuid",
  mode: "pvc | pvp",
  playerCount: 2-4,
  teamMode: boolean,
  players: [{
    id: "uuid",
    name: "Nome",
    hand: [[0,0], [1,2]],
    team: "A | B | null",
    isAI: boolean
  }],
  board: [{
    piece: [3, 4],
    orientation: "normal | reversed",
    side: "left | right | initial"
  }],
  currentPlayerIndex: 0,
  started: boolean,
  finished: boolean,
  winner: "id | null",
  scores: {},
  matchScores: {}
}
```

## 🎯 Recursos Técnicos

### Backend
- **Express** + **WebSocket** para comunicação em tempo real
- Lógica de jogo modular e extensível
- **IA adaptativa** (TinyOllama + fallback automático)
- Persistência em JSON (sem banco de dados)
- Validação completa de jogadas
- Reconexão automática de clientes

### Frontend
- **React 18** com Hooks modernos
- WebSocket com reconexão automática
- **Animações** com CSS e Framer Motion
- Interface responsiva e amigável
- Estados gerenciados eficientemente
- Feedback visual completo

### Arquitetura
```
Cliente 1 ←→ WebSocket ←→ Servidor ←→ Game Manager
Cliente 2 ←→ WebSocket ←→ Servidor ←→ Domino Logic
Cliente N ←→ WebSocket ←→ Servidor ←→ AI Player
```� Dicas de Jogo

### Estratégias Básicas
1. **Jogue carroças cedo** - Peças duplas são difíceis de conectar
2. **Observe o tabuleiro** - Mantenha peças com números versáteis
3. **Conte as peças** - Há 28 peças (7 de cada número 0-6)
4. **Trave estrategicamente** - Se tiver menos pontos na mão

### Contra a IA
- **Sem Ollama**: IA usa estratégia simples (carroças e peças maiores)
- **Com Ollama**: IA analisa contexto e planeja jogadas

### Multiplayer
- **Duplas**: Coordene com seu parceiro
- **Individual**: Bloqueie adversários e controle as pontas

## 📝 Próximas Melhorias

- [ ] Sistema de chat em tempo real
- [ ] Histórico de partidas persistente
- [ ] Ranking de jogadores
- [ ] Sons e efeitos sonoros
- [ ] Temas personalizáveis
- [ ] Mobile responsivo aprimorado
- [ ] Torneios e campeonatos
- [ ] Replay de partidas
- [ ] Estatísticas detalhadas

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se livre para:
- 🐛 Reportar bugs
- 💡 Sugerir novas funcionalidades
- 📖 Melhorar a documentação
- ⚡ Otimizar o código

## 📄 Licença

Este projeto está sob a licença MIT - livre para uso educacional e pessoal.

## 👨‍💻 Autor

**Marcos Santos Martirio**  
Desenvolvedor Fullstack Júnior

Desenvolvido com ❤️ usando:
- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express
- **Comunicação**: WebSocket (ws)
- **IA**: TinyOllama (opcional)
- **Animações**: Framer Motion

---

## 🎉 Comece Agora!

```bash
npm run dev
```

**Acesse:** http://localhost:3000

**Divirta-se jogando dominó!** 🎲✨
- Sugerir novas funcionalidades
- Melhorar a documentação
- Otimizar o código

## 📄 Licença

Este projeto é livre para uso educacional e pessoal.

## 👨‍💻 Desenvolvimento

Desenvolvido com ❤️ usando:
- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express
- **Comunicação**: WebSocket
- **IA**: TinyOllama (opcional)

---

**🎉 Divirta-se jogando dominó!** 🎲

Para começar agora: `npm run dev` e acesse http://localhost:3000
