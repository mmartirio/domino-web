import { useEffect, useRef, useCallback, useState } from 'react';

const WS_URL = 'ws://localhost:3001';

function useWebSocket(onMessage) {
  const ws = useRef(null);
  const [connected, setConnected] = useState(false);
  const reconnectTimeout = useRef(null);
  const onMessageRef = useRef(onMessage);
  
  // Atualizar referência do callback sem causar reconexão
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);
  
  const connect = useCallback(() => {
    // Limpar timeout anterior
    if (reconnectTimeout.current) {
      clearTimeout(reconnectTimeout.current);
      reconnectTimeout.current = null;
    }
    
    // Não reconectar se já existe uma conexão ativa
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      return;
    }
    
    try {
      ws.current = new WebSocket(WS_URL);
      
      ws.current.onopen = () => {
        console.log('WebSocket conectado');
        setConnected(true);
      };
      
      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessageRef.current(data);
        } catch (error) {
          console.error('Erro ao processar mensagem:', error);
        }
      };
      
      ws.current.onerror = (error) => {
        console.error('WebSocket erro:', error);
      };
      
      ws.current.onclose = () => {
        console.log('WebSocket desconectado');
        setConnected(false);
        
        // Tentar reconectar após 3 segundos apenas se não foi fechamento manual
        if (!reconnectTimeout.current) {
          reconnectTimeout.current = setTimeout(() => {
            console.log('Tentando reconectar...');
            connect();
          }, 3000);
        }
      };
    } catch (error) {
      console.error('Erro ao conectar WebSocket:', error);
    }
  }, []); // Sem dependências - connect não muda
  
  useEffect(() => {
    connect();
    
    return () => {
      // Limpar timeout
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
      // Fechar conexão
      if (ws.current) {
        ws.current.close();
        ws.current = null;
      }
      setConnected(false);
    };
  }, [connect]);
  
  const sendMessage = useCallback((message) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    } else {
      console.error('WebSocket não está conectado');
    }
  }, []);
  
  return {
    connected,
    sendMessage
  };
}

export default useWebSocket;
