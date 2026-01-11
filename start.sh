#!/bin/bash

echo "🎲 Iniciando Jogo de Dominó com Docker..."
echo ""

# Verificar se Docker está instalado
if ! command -v docker &> /dev/null; then
    echo "❌ Docker não está instalado!"
    echo "Instale: https://docs.docker.com/get-docker/"
    exit 1
fi

echo "✅ Docker detectado!"

# Verificar se Docker está rodando e tentar iniciar se não estiver
if ! sudo docker info &> /dev/null; then
    echo "⚠️  Docker não está rodando. Tentando iniciar..."
    sudo systemctl start docker
    sleep 2
    
    if ! sudo docker info &> /dev/null; then
        echo "❌ Falha ao iniciar Docker!"
        echo "Execute manualmente: sudo systemctl start docker"
        exit 1
    fi
    echo "✅ Docker iniciado com sucesso!"
fi

echo ""

# Parar containers existentes se houver
echo "🧹 Limpando containers antigos..."
sudo docker compose down 2>/dev/null

echo ""
echo "🐳 Construindo e iniciando containers..."
echo ""

# Iniciar com Docker Compose (build + up)
sudo docker compose up --build -d

# Aguardar containers iniciarem
echo ""
echo "⏳ Aguardando containers iniciarem..."
sleep 5

# Verificar se Ollama está disponível e baixar modelo
echo ""
echo "🤖 Verificando IA Ollama..."
if sudo docker ps | grep -q "domino-ollama"; then
    echo "✅ Container Ollama rodando!"
    echo "📥 Verificando modelo TinyLlama..."
    
    # Tentar baixar o modelo (se não existir)
    sudo docker exec domino-ollama ollama pull tinyllama 2>/dev/null &
    OLLAMA_PULL_PID=$!
    
    # Aguardar alguns segundos para ver se funciona
    sleep 3
    
    if kill -0 $OLLAMA_PULL_PID 2>/dev/null; then
        echo "⏳ Baixando TinyLlama em background (primeira vez pode demorar)..."
        echo "   O jogo funcionará normalmente com IA simples até download completar"
    else
        echo "✅ TinyLlama já instalado!"
    fi
else
    echo "⚠️  Container Ollama não iniciou (IA usará estratégia simples)"
fi

echo ""
echo "✅ Sistema iniciado com sucesso!"
echo ""
echo "📊 Status dos containers:"
sudo docker compose ps
echo ""
echo "🌐 Acesse o jogo em: http://localhost:3000"
echo "🔧 Backend API em: http://localhost:3001"
echo "🤖 Ollama API em: http://localhost:11434"
echo ""
echo "�� Comandos úteis:"
echo "   sudo docker compose logs -f      - Ver logs em tempo real"
echo "   sudo docker compose restart      - Reiniciar containers"
echo "   sudo docker compose down         - Parar e remover containers"
echo "   sudo docker compose up -d        - Iniciar sem rebuild"
echo ""
echo "💡 Dica: Faça logout/login para usar Docker sem sudo"
echo ""

# Função para limpar ao sair
cleanup() {
    echo ""
    echo "🛑 Parando containers..."
    sudo docker compose down
    exit 0
}

# Capturar Ctrl+C
trap cleanup INT TERM

# Mostrar logs em tempo real
echo "📋 Logs dos containers (Ctrl+C para parar tudo):"
echo ""
sudo docker compose logs -f
