import { useEffect, useState, useRef } from "react";

export function useWebSocket(url: string) {
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Only connect on the client side
    if (typeof window === "undefined") return;

    const wsUrl = new URL(url, window.location.href);
    wsUrl.protocol = wsUrl.protocol.replace("http", "ws");
    
    const ws = new WebSocket(wsUrl.href);

    ws.onopen = () => {
      console.log("WebSocket connected to", wsUrl.href);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setMessages((prev) => [...prev, data]);
      } catch (e) {
        setMessages((prev) => [...prev, { type: "raw", data: event.data }]);
      }
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
    };

    socketRef.current = ws;
    setSocket(ws);

    return () => {
      ws.close();
    };
  }, [url]);

  const sendMessage = (message: any) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(message));
    } else {
      console.error("WebSocket is not connected");
    }
  };

  return { socket, messages, sendMessage, setMessages };
}
